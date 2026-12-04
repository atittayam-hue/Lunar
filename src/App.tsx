import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import {
  OfferingCategoryId,
  OfferingOption,
  PersonaId,
  PlacedTableItem,
  DEFAULT_PLACED_ITEMS,
  calculateTableMetrics,
  getOfferingById,
} from "./data/offerings";
import { BanquetStage } from "./components/BanquetStage";
import { ImpactHUD } from "./components/ImpactHUD";
import { PersonaPanel, PersonaReaction } from "./components/PersonaPanel";
import { OfferingTray, TrayDragPayload } from "./components/OfferingTray";
import { OfferingSprite } from "./components/AltarSprites";
import { CulturalGuideModal } from "./components/CulturalGuideModal";
import { SummaryReport, CeremonyEvaluation } from "./components/SummaryReport";
import { LeaderboardPanel } from "./components/LeaderboardPanel";
import {
  getOrCreatePlayerClientId,
  subscribeLeaderboard,
  saveBanquetRecord,
  BanquetRecordDoc,
} from "./firebase";
import {
  Language,
  UI_TEXT,
  getLocalizedOffering,
} from "./i18n/translations";
import { generatePersonaReaction, generateCeremonyEvaluation } from "./utils/banquetJudge";
import { playSelectChime, playCeremonyBell } from "./utils/sound";
import {
  Sparkles,
  Users,
  BookOpen,
  Volume2,
  VolumeX,
  ArrowRight,
  AlertTriangle,
  Home,
  UserCheck,
  CheckCircle2,
  Timer,
  RotateCcw,
  Languages,
} from "lucide-react";

type GameState = "TITLE_MENU" | "PLAYING" | "ROUND_SUMMARY" | "LEADERBOARD";
const ROUND_DURATION_SEC = 45;

type ActiveDrag =
  | (TrayDragPayload & { startX: number; startY: number; x: number; y: number; active: boolean })
  | {
      kind: "table";
      uid: string;
      optionId: string;
      categoryId: OfferingCategoryId;
      name: string;
      shortLabel: string;
      isEcoChoice: boolean;
      startX: number;
      startY: number;
      x: number;
      y: number;
      active: boolean;
    };

const ECO_PRESET: PlacedTableItem[] = [
  { uid: "eco-fruit", optionId: "fruit-local-orange", categoryId: "fruit", xPercent: 18, yPercent: 34 },
  { uid: "eco-protein", optionId: "chicken-plant", categoryId: "protein", xPercent: 50, yPercent: 45 },
  { uid: "eco-sweets", optionId: "sweets-banana-leaf", categoryId: "sweets", xPercent: 82, yPercent: 35 },
  { uid: "eco-incense", optionId: "incense-led", categoryId: "incense", xPercent: 35, yPercent: 68 },
  { uid: "eco-paper", optionId: "paper-seed", categoryId: "jossPaper", xPercent: 68, yPercent: 67 },
];

const TRADITIONAL_PRESET: PlacedTableItem[] = [
  { uid: "trad-fruit", optionId: "fruit-imported", categoryId: "fruit", xPercent: 18, yPercent: 34 },
  { uid: "trad-protein", optionId: "chicken-traditional", categoryId: "protein", xPercent: 50, yPercent: 45 },
  { uid: "trad-sweets", optionId: "sweets-excess", categoryId: "sweets", xPercent: 82, yPercent: 35 },
  { uid: "trad-incense", optionId: "incense-traditional", categoryId: "incense", xPercent: 35, yPercent: 68 },
  { uid: "trad-paper", optionId: "paper-burn", categoryId: "jossPaper", xPercent: 68, yPercent: 67 },
];

const DEFAULT_CATEGORY_COORDS: Record<OfferingCategoryId, { x: number; y: number }> = {
  fruit: { x: 18, y: 34 },
  protein: { x: 50, y: 45 },
  sweets: { x: 82, y: 35 },
  incense: { x: 35, y: 68 },
  jossPaper: { x: 68, y: 67 },
};

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem("zerowaste_lang");
      return saved === "en" ? "en" : "th";
    } catch {
      return "th";
    }
  });
  const t = UI_TEXT[language];

  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const [persona, setPersona] = useState<PersonaId>("agong");
  const [householdSize, setHouseholdSize] = useState<number>(4);
  const [portionMultiplier, setPortionMultiplier] = useState<number>(1.0);
  const [placedItems, setPlacedItems] = useState<PlacedTableItem[]>([]);
  const [selectedInspectId, setSelectedInspectId] = useState<string | null>("chicken-plant");

  const [timeLeft, setTimeLeft] = useState<number>(ROUND_DURATION_SEC);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [autoSubmittedByTimer, setAutoSubmittedByTimer] = useState<boolean>(false);

  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const [reaction, setReaction] = useState<PersonaReaction | null>(null);
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [emptyTableWarning, setEmptyTableWarning] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<CeremonyEvaluation | null>(null);

  // Player Nickname & Persistent Leaderboard state (no Google sign-in required)
  const playerClientId = useMemo(() => getOrCreatePlayerClientId(), []);
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return window.localStorage.getItem("zerowaste_player_nickname") || "";
    } catch {
      return "";
    }
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const playerNameInputRef = useRef<HTMLInputElement | null>(null);
  const [leaderboardRecords, setLeaderboardRecords] = useState<BanquetRecordDoc[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [savingScore, setSavingScore] = useState<boolean>(false);
  const [savedScoreId, setSavedScoreId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const sliderDebounceRef = useRef<number | null>(null);
  const lastChangeRef = useRef<string>("เริ่มจัดโต๊ะไหว้");

  // Drag-and-Drop refs & state
  const tableSurfaceRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);
  const [dragState, setDragState] = useState<ActiveDrag | null>(null);
  const [isOverTable, setIsOverTable] = useState<boolean>(false);
  const [dropPreviewPos, setDropPreviewPos] = useState<{ xPercent: number; yPercent: number } | null>(null);

  const dragActiveRef = useRef<ActiveDrag | null>(null);
  dragActiveRef.current = dragState;
  const isDraggingSession = Boolean(dragState);

  const metrics = useMemo(
    () => calculateTableMetrics(placedItems, householdSize, portionMultiplier),
    [placedItems, householdSize, portionMultiplier]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem("zerowaste_lang", language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  const triggerPersonaReaction = useCallback(
    (
      targetPersona: PersonaId,
      targetItems: PlacedTableItem[],
      targetHousehold: number,
      targetPortion: number,
      latestChangeLabel?: string,
      userQuestion?: string,
      targetLang: Language = language
    ) => {
      const next = generatePersonaReaction({
        language: targetLang,
        persona: targetPersona,
        placedItems: targetItems,
        householdSize: targetHousehold,
        portionMultiplier: targetPortion,
        latestChangeLabel,
        userQuestion,
      });
      setReaction(next);
    },
    [language]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const nextLang: Language = prev === "th" ? "en" : "th";
      if (gameState === "PLAYING") {
        setReaction(
          generatePersonaReaction({
            language: nextLang,
            persona,
            placedItems,
            householdSize,
            portionMultiplier,
          })
        );
      }
      if (gameState === "ROUND_SUMMARY") {
        setEvaluation(
          generateCeremonyEvaluation({
            language: nextLang,
            persona,
            placedItems,
            householdSize,
            portionMultiplier,
          })
        );
      }
      return nextLang;
    });
  }, [gameState, householdSize, persona, placedItems, portionMultiplier]);

  useEffect(() => {
    const unsubLeaderboard = subscribeLeaderboard(
      (rows) => {
        setLeaderboardRecords(rows);
        setLeaderboardLoading(false);
        setLeaderboardError(null);
      },
      (errMsg) => {
        setLeaderboardError(errMsg);
        setLeaderboardLoading(false);
      }
    );

    return () => {
      unsubLeaderboard();
      if (sliderDebounceRef.current) window.clearTimeout(sliderDebounceRef.current);
    };
  }, []);

  const getTableCoords = useCallback((clientX: number, clientY: number) => {
    const el = tableSurfaceRef.current;
    if (!el) return { inside: false, xPercent: 50, yPercent: 50 };
    const rect = el.getBoundingClientRect();
    const margin = 14;
    const inside =
      clientX >= rect.left - margin &&
      clientX <= rect.right + margin &&
      clientY >= rect.top - margin &&
      clientY <= rect.bottom + margin;

    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const xPercent = Math.max(12, Math.min(88, Math.round(rawX)));
    const yPercent = Math.max(20, Math.min(73, Math.round(rawY)));

    return { inside, xPercent, yPercent };
  }, []);

  const placeItemOnTable = useCallback(
    (option: OfferingOption, xPercent: number, yPercent: number) => {
      setSelectedInspectId(option.id);
      setEmptyTableWarning(false);
      playSelectChime(option.isEcoChoice, muted);

      setPlacedItems((prev) => {
        const nextItems: PlacedTableItem[] = [
          ...prev.slice(-11), // cap at 12 items for tidy table
          {
            uid: `${option.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            optionId: option.id,
            categoryId: option.categoryId,
            xPercent,
            yPercent,
          },
        ];
        lastChangeRef.current = `วาง ${option.name} ลงบนโต๊ะ`;
        triggerPersonaReaction(
          persona,
          nextItems,
          householdSize,
          portionMultiplier,
          `เพิ่งลากวาง "${option.name}" ลงบนโต๊ะไหว้`
        );
        return nextItems;
      });
    },
    [householdSize, muted, persona, portionMultiplier, triggerPersonaReaction]
  );

  const handleQuickPlaceOption = useCallback(
    (option: OfferingOption) => {
      const base = DEFAULT_CATEGORY_COORDS[option.categoryId];
      // slight jitter so multiple clicks don't stack identically
      const jitterX = (Math.random() - 0.5) * 10;
      const jitterY = (Math.random() - 0.5) * 8;
      placeItemOnTable(
        option,
        Math.max(12, Math.min(88, Math.round(base.x + jitterX))),
        Math.max(20, Math.min(73, Math.round(base.y + jitterY)))
      );
    },
    [placeItemOnTable]
  );

  const handleRemovePlacedItem = useCallback(
    (uid: string) => {
      playSelectChime(false, muted);
      setPlacedItems((prev) => {
        const removed = prev.find((p) => p.uid === uid);
        const removedOpt = removed ? getOfferingById(removed.optionId) : null;
        const nextItems = prev.filter((p) => p.uid !== uid);
        if (removedOpt) {
          lastChangeRef.current = `นำ ${removedOpt.shortLabel} ออกจากโต๊ะ`;
          triggerPersonaReaction(
            persona,
            nextItems,
            householdSize,
            portionMultiplier,
            `เพิ่งนำ "${removedOpt.name}" ออกจากโต๊ะไหว้`
          );
        }
        return nextItems;
      });
    },
    [householdSize, muted, persona, portionMultiplier, triggerPersonaReaction]
  );

  const handleStartDragFromTray = useCallback((payload: TrayDragPayload) => {
    const initial: ActiveDrag = {
      ...payload,
      startX: payload.clientX,
      startY: payload.clientY,
      x: payload.clientX,
      y: payload.clientY,
      active: false,
    };
    dragActiveRef.current = initial;
    setDragState(initial);
  }, []);

  const handleStartMovePlacedItem = useCallback(
    (uid: string, clientX: number, clientY: number) => {
      const target = placedItems.find((p) => p.uid === uid);
      if (!target) return;
      const opt = getOfferingById(target.optionId);
      if (!opt) return;

      const initial: ActiveDrag = {
        kind: "table",
        uid,
        optionId: opt.id,
        categoryId: opt.categoryId,
        name: opt.name,
        shortLabel: opt.shortLabel,
        isEcoChoice: opt.isEcoChoice,
        startX: clientX,
        startY: clientY,
        x: clientX,
        y: clientY,
        active: false,
      };
      dragActiveRef.current = initial;
      setDragState(initial);
    },
    [placedItems]
  );

  useEffect(() => {
    if (!isDraggingSession) return;

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragActiveRef.current;
      if (!current) return;

      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.active || Math.hypot(dx, dy) >= 7;

      if (movedEnough) {
        const coords = getTableCoords(e.clientX, e.clientY);
        setIsOverTable(coords.inside);
        setDropPreviewPos(coords.inside ? { xPercent: coords.xPercent, yPercent: coords.yPercent } : null);
      }

      const next: ActiveDrag = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active: movedEnough,
      };
      dragActiveRef.current = next;
      setDragState(next);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragActiveRef.current;
      if (current?.active) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);

        const coords = getTableCoords(e.clientX, e.clientY);
        if (current.kind === "tray") {
          if (coords.inside) {
            const opt = getOfferingById(current.optionId);
            if (opt) {
              placeItemOnTable(opt, coords.xPercent, coords.yPercent);
            }
          }
        } else if (current.kind === "table") {
          if (coords.inside) {
            setPlacedItems((prev) =>
              prev.map((item) =>
                item.uid === current.uid
                  ? { ...item, xPercent: coords.xPercent, yPercent: coords.yPercent }
                  : item
              )
            );
            playSelectChime(current.isEcoChoice, muted);
          } else {
            // Dragged off table removes the item
            handleRemovePlacedItem(current.uid);
          }
        }
      }

      dragActiveRef.current = null;
      setDragState(null);
      setIsOverTable(false);
      setDropPreviewPos(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [getTableCoords, handleRemovePlacedItem, isDraggingSession, muted, placeItemOnTable]);

  const handleChangePlayerName = (val: string) => {
    setPlayerName(val);
    if (val.trim()) setNameError(null);
    try {
      window.localStorage.setItem("zerowaste_player_nickname", val);
    } catch {
      // ignore storage errors
    }
  };

  const handleStartGame = () => {
    if (!playerName.trim()) {
      setNameError(t.nicknameRequired);
      playerNameInputRef.current?.focus();
      return;
    }
    setNameError(null);
    playSelectChime(true, muted);
    setGameState("PLAYING");
    setTimeLeft(ROUND_DURATION_SEC);
    setTimedOut(false);
    setAutoSubmittedByTimer(false);
    setEvaluation(null);
    setSavedScoreId(null);
    setSaveError(null);
    // Start with empty table ready for dragging, or let user drag freely
    setPlacedItems([]);
    lastChangeRef.current =
      language === "en" ? "Ready to arrange the banquet table" : "เปิดโต๊ะไหว้เปล่าพร้อมจัดวาง";
    triggerPersonaReaction(
      persona,
      [],
      householdSize,
      portionMultiplier,
      language === "en"
        ? "Just set up the empty red altar cloth, waiting for offerings within 45 seconds"
        : "เพิ่งตั้งโต๊ะผ้าแดงเปล่าๆ รอให้หลานลากของไหว้มาวางภายใน 45 วินาที"
    );
  };

  const handleResetBanquet = () => {
    if (!playerName.trim() && gameState === "TITLE_MENU") {
      setNameError(t.nicknameRequired);
      playerNameInputRef.current?.focus();
      return;
    }
    setPlacedItems([]);
    setPortionMultiplier(1.0);
    setEvaluation(null);
    setSavedScoreId(null);
    setSaveError(null);
    setTimeLeft(ROUND_DURATION_SEC);
    setTimedOut(false);
    setAutoSubmittedByTimer(false);
    setGameState("PLAYING");
    playSelectChime(false, muted);
    lastChangeRef.current = language === "en" ? "Cleared table for new round" : "ล้างโต๊ะจัดใหม่";
    triggerPersonaReaction(
      persona,
      [],
      householdSize,
      1.0,
      language === "en"
        ? "Cleared the altar for a new 45-second round"
        : "เพิ่งเคลียร์โต๊ะเตรียมจัดสำรับใหม่ภายใน 45 วินาที"
    );
  };

  const handleRestartTimer = () => {
    setTimeLeft(ROUND_DURATION_SEC);
    setTimedOut(false);
    setAutoSubmittedByTimer(false);
    playSelectChime(true, muted);
  };

  const handleApplyPreset = (preset: "eco" | "traditional") => {
    const items = preset === "eco" ? ECO_PRESET : TRADITIONAL_PRESET;
    setPlacedItems(items);
    setEmptyTableWarning(false);
    playSelectChime(preset === "eco", muted);
    const label =
      preset === "eco"
        ? language === "en"
          ? "Applied complete 5-category Eco 4.0 banquet preset"
          : "ลองจัดชุดโต๊ะไหว้ 4.0 ไร้คาร์บอนครบ 5 หมวด"
        : language === "en"
          ? "Applied complete 5-category traditional banquet preset"
          : "ลองจัดชุดโต๊ะไหว้แบบดั้งเดิมครบ 5 หมวด";
    lastChangeRef.current = label;
    triggerPersonaReaction(persona, items, householdSize, portionMultiplier, label);
  };

  const handleClearTable = () => {
    setPlacedItems([]);
    playSelectChime(false, muted);
    lastChangeRef.current =
      language === "en" ? "Cleared all offerings from the table" : "เคลียร์ของออกจากโต๊ะทั้งหมด";
    triggerPersonaReaction(
      persona,
      [],
      householdSize,
      portionMultiplier,
      language === "en"
        ? "Cleared all offerings from the table"
        : "เก็บของออกจากโต๊ะหมดแล้ว เตรียมจัดใหม่"
    );
  };

  const handleChangePersona = (nextPersona: PersonaId) => {
    if (nextPersona === persona) return;
    setPersona(nextPersona);
    playSelectChime(true, muted);
    if (gameState === "PLAYING") {
      triggerPersonaReaction(
        nextPersona,
        placedItems,
        householdSize,
        portionMultiplier,
        language === "en"
          ? `Switched reviewer to ${nextPersona === "agong" ? "Grandpa Gong" : "Cai Shen"}`
          : `สลับผู้ตรวจโต๊ะเป็น ${nextPersona === "agong" ? "อากง" : "เทพเจ้าไฉ่ซิงเอี๊ย"}`
      );
    }
  };

  const handleChangeHouseholdSize = (size: number) => {
    setHouseholdSize(size);
    playSelectChime(true, muted);
    lastChangeRef.current =
      language === "en"
        ? `Updated family dining size to ${size} people`
        : `ปรับจำนวนคนร่วมทานเป็น ${size} คน`;
    triggerPersonaReaction(
      persona,
      placedItems,
      size,
      portionMultiplier,
      lastChangeRef.current
    );
  };

  const handleChangePortionMultiplier = (mult: number) => {
    setPortionMultiplier(mult);
    if (sliderDebounceRef.current) {
      window.clearTimeout(sliderDebounceRef.current);
    }
    sliderDebounceRef.current = window.setTimeout(() => {
      const pct = Math.round(mult * 100);
      const label =
        language === "en"
          ? `Adjusted portion size to ${pct}%`
          : `ปรับปริมาณอาหารบนโต๊ะเป็น ${pct}% ของความพอดีคน`;
      lastChangeRef.current = label;
      triggerPersonaReaction(persona, placedItems, householdSize, mult, label);
    }, 550);
  };

  const handleAskQuestion = (question: string) => {
    lastChangeRef.current = question;
    triggerPersonaReaction(
      persona,
      placedItems,
      householdSize,
      portionMultiplier,
      undefined,
      question
    );
  };

  const submitBanquetForItems = useCallback(
    async (itemsToSubmit: PlacedTableItem[], autoFromTimer = false) => {
      if (itemsToSubmit.length === 0) {
        setEmptyTableWarning(true);
        return;
      }
      const computedMetrics = calculateTableMetrics(itemsToSubmit, householdSize, portionMultiplier);
      setEmptyTableWarning(false);
      setEvaluating(true);
      setAutoSubmittedByTimer(autoFromTimer);

      const nextEvaluation = generateCeremonyEvaluation({
        language,
        persona,
        placedItems: itemsToSubmit,
        householdSize,
        portionMultiplier,
      });
      setEvaluation(nextEvaluation);
      setEvaluating(false);
      playCeremonyBell(muted);
      setSavedScoreId(null);
      setSaveError(null);
      setGameState("ROUND_SUMMARY");
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Automatically record player's nickname & banquet metrics to the end-of-game leaderboard
      setSavingScore(true);
      try {
        const recordId = await saveBanquetRecord({
          playerName: playerName.trim() || UI_TEXT[language].defaultPlayerName,
          persona,
          badgeTitle: nextEvaluation.badgeTitle,
          householdSize,
          itemCount: Math.max(1, computedMetrics.itemCount),
          categoriesCovered: computedMetrics.categoriesCovered,
          filialScore: nextEvaluation.filialScore,
          ecoScore: nextEvaluation.ecoScore,
          harmonyScore: nextEvaluation.harmonyScore,
          totalCarbonKg: computedMetrics.totalCarbonKg,
          carbonSavedPercent: computedMetrics.carbonSavedPercent,
          totalPm25Grams: computedMetrics.totalPm25Grams,
          pm25SavedPercent: computedMetrics.pm25SavedPercent,
          estimatedWasteKg: computedMetrics.estimatedWasteKg,
          wasteSavedPercent: computedMetrics.wasteSavedPercent,
        });
        setSavedScoreId(recordId);
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : UI_TEXT[language].errSave);
      } finally {
        setSavingScore(false);
      }
    },
    [householdSize, language, muted, persona, playerName, portionMultiplier]
  );

  const handleFinishBanquet = useCallback(() => {
    void submitBanquetForItems(placedItems, false);
  }, [placedItems, submitBanquetForItems]);

  const handleQuickEcoAndFinish = useCallback(() => {
    setPlacedItems(ECO_PRESET);
    setTimedOut(false);
    void submitBanquetForItems(ECO_PRESET, false);
  }, [submitBanquetForItems]);

  // Ref for safe auto-submit when 45s countdown reaches 0
  const autoSubmitRef = useRef<() => void>(() => {});
  autoSubmitRef.current = () => {
    void submitBanquetForItems(placedItems, true);
  };

  // 45-second countdown timer during PLAYING
  useEffect(() => {
    if (gameState !== "PLAYING" || guideOpen || evaluating || timedOut || timeLeft <= 0) {
      return;
    }
    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [evaluating, gameState, guideOpen, timeLeft, timedOut]);

  // Handle reaching 0 seconds
  useEffect(() => {
    if (gameState !== "PLAYING" || timeLeft > 0 || timedOut) return;
    setTimedOut(true);
    dragActiveRef.current = null;
    setDragState(null);
    setIsOverTable(false);
    setDropPreviewPos(null);

    if (placedItems.length > 0) {
      autoSubmitRef.current();
    }
  }, [gameState, placedItems.length, timeLeft, timedOut]);

  const handleSaveScore = async (submittedName: string) => {
    if (placedItems.length === 0) return;
    setSavingScore(true);
    setSaveError(null);

    const harmonyFallback = Math.round((metrics.filialBalance + metrics.ecoBalance) / 2);
    const cleanName = submittedName.trim() || playerName.trim() || t.defaultPlayerName;
    handleChangePlayerName(cleanName);

    try {
      const recordId = await saveBanquetRecord({
        playerName: cleanName,
        persona,
        badgeTitle:
          evaluation?.badgeTitle ||
          (metrics.carbonSavedPercent >= 65 ? t.badgeEco : t.badgeMod),
        householdSize,
        itemCount: Math.max(1, metrics.itemCount),
        categoriesCovered: metrics.categoriesCovered,
        filialScore: evaluation?.filialScore ?? metrics.filialBalance,
        ecoScore: evaluation?.ecoScore ?? metrics.ecoBalance,
        harmonyScore: evaluation?.harmonyScore ?? harmonyFallback,
        totalCarbonKg: metrics.totalCarbonKg,
        carbonSavedPercent: metrics.carbonSavedPercent,
        totalPm25Grams: metrics.totalPm25Grams,
        pm25SavedPercent: metrics.pm25SavedPercent,
        estimatedWasteKg: metrics.estimatedWasteKg,
        wasteSavedPercent: metrics.wasteSavedPercent,
      });
      setSavedScoreId(recordId);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.errSave);
    } finally {
      setSavingScore(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#2D0707] text-[#FEF3C7]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-amber-500/30 bg-[#3B0A0A]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setGameState("TITLE_MENU")}
            className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold tracking-tight text-amber-200 hover:text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Home className="w-5 h-5 text-amber-300" />
            <span>{t.brand}</span>
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-amber-200/85">
            <button
              type="button"
              onClick={() => setGameState("TITLE_MENU")}
              className={`hover:text-amber-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                gameState === "TITLE_MENU" ? "text-amber-100 underline" : ""
              }`}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => {
                if (gameState === "TITLE_MENU") {
                  handleStartGame();
                } else {
                  setGameState("PLAYING");
                }
              }}
              className={`hover:text-amber-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                gameState === "PLAYING" ? "text-amber-100 underline" : ""
              }`}
            >
              {t.navPlay}
            </button>
            <button
              type="button"
              onClick={() => setGameState("LEADERBOARD")}
              className={`hover:text-amber-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                gameState === "LEADERBOARD" ? "text-amber-100 underline" : ""
              }`}
            >
              {t.navStats}
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-amber-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navGuide}
            </button>
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              className="hover:text-amber-100 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? t.soundOn : t.soundOff}
            </button>
          </nav>

          {/* Zone 3: TH/EN Switcher + Player nickname badge + Primary Action */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/40 bg-[#230606] hover:bg-[#4A1212] text-xs font-mono-num font-bold text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-amber-300" />
              <span className={language === "th" ? "text-amber-300" : "text-amber-100/60"}>TH</span>
              <span className="text-amber-500/50">/</span>
              <span className={language === "en" ? "text-amber-300" : "text-amber-100/60"}>EN</span>
            </button>

            {playerName.trim() && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-amber-200/90 max-w-[140px]">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{playerName.trim()}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleResetBanquet}
              className="px-3.5 sm:px-4 py-2 rounded-lg bg-[#D97706] hover:bg-[#F59E0B] text-xs font-bold text-[#230606] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              {t.resetBtn}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5">
        {gameState === "TITLE_MENU" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border-2 border-amber-500/45 bg-[#340A0A] min-h-[340px] flex flex-col justify-end shadow-2xl">
              <img
                src="/src/assets/images/title_banquet_hero_1796180029261.jpg"
                alt={t.heroTitle}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E0404] via-[#1E0404]/70 to-transparent" />
              <div className="relative p-6 sm:p-8 space-y-3">
                <p className="text-xs font-medium text-amber-300">{t.heroTag}</p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-amber-50 leading-tight">
                  {t.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-amber-100/85 max-w-2xl leading-relaxed">
                  {t.heroDescBefore}
                  <span className="text-amber-300 font-semibold">{t.heroFilial}</span>
                  {t.heroAnd}
                  <span className="text-emerald-300 font-semibold">{t.heroEco}</span>
                  {t.heroDescAfter}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-[#FFF6E8] border-2 border-[#D97706] p-6 text-[#451A03] flex flex-col justify-between gap-5 shadow-2xl">
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#991B1B]">
                    {t.setupTitle}
                  </h2>
                  <p className="text-xs text-[#7C2D12]/80 mt-1">{t.setupSubtitle}</p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="start-player-nickname"
                    className="block text-xs font-bold text-[#7C2D12]"
                  >
                    {t.step1Label}
                  </label>
                  <div className="space-y-1.5">
                    <input
                      ref={playerNameInputRef}
                      id="start-player-nickname"
                      type="text"
                      maxLength={40}
                      value={playerName}
                      onChange={(e) => handleChangePlayerName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleStartGame();
                        }
                      }}
                      placeholder={t.nicknamePlaceholder}
                      className={`w-full rounded-xl bg-white border-2 px-3.5 py-2.5 text-sm text-[#451A03] placeholder:text-[#7C2D12]/45 focus:outline-none focus:ring-2 focus:ring-[#B91C1C] ${
                        nameError ? "border-[#B91C1C]" : "border-[#E7C697] focus:border-[#B91C1C]"
                      }`}
                    />
                    {nameError ? (
                      <p className="text-[11px] font-medium text-[#B91C1C] flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{nameError}</span>
                      </p>
                    ) : playerName.trim() ? (
                      <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {t.nicknameReadyPrefix}
                          {playerName.trim()}
                          {t.nicknameReadySuffix}
                        </span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-[#7C2D12]/75">{t.nicknameHint}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#7C2D12]">{t.step2Label}</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPersona("agong")}
                      className={`rounded-xl p-3 border-2 text-left transition-all cursor-pointer ${
                        persona === "agong"
                          ? "bg-white border-[#B91C1C] shadow-md"
                          : "bg-[#FFFBF2] border-[#E7C697] hover:border-[#D97706]"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#D97706]/50 mb-2">
                        <img
                          src="/src/assets/images/persona_agong_1796180027852.jpg"
                          alt={t.agongName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm font-bold text-[#7F1D1D]">{t.agongName}</p>
                      <p className="text-[11px] text-[#7C2D12]/80 mt-0.5">{t.agongDesc}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPersona("caishen")}
                      className={`rounded-xl p-3 border-2 text-left transition-all cursor-pointer ${
                        persona === "caishen"
                          ? "bg-white border-[#B91C1C] shadow-md"
                          : "bg-[#FFFBF2] border-[#E7C697] hover:border-[#D97706]"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#D97706]/50 mb-2">
                        <img
                          src="/src/assets/images/persona_caishen_1796180028428.jpg"
                          alt={t.caishenName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-sm font-bold text-[#7F1D1D]">{t.caishenName}</p>
                      <p className="text-[11px] text-[#7C2D12]/80 mt-0.5">{t.caishenDesc}</p>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#7C2D12]">
                    <Users className="w-3.5 h-3.5 text-[#B91C1C]" />
                    <span>{t.step3Label}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[2, 4, 8, 12].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setHouseholdSize(size)}
                        className={`py-2.5 rounded-lg border text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                          householdSize === size
                            ? "bg-[#B91C1C] border-[#7F1D1D] text-white"
                            : "bg-white border-[#E7C697] text-[#7C2D12] hover:border-[#D97706]"
                        }`}
                      >
                        {size} {t.personUnit}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="w-full py-3.5 px-5 rounded-full bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#F59E0B] border-2 border-white text-[#451A03] font-display font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{t.startBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="py-2.5 px-3 rounded-xl border border-[#D97706]/40 bg-white/80 hover:bg-white text-xs font-semibold text-[#7C2D12] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#B91C1C]" />
                    <span>{t.guideBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameState("LEADERBOARD")}
                    className="py-2.5 px-3 rounded-xl border border-[#D97706]/40 bg-white/80 hover:bg-white text-xs font-semibold text-[#7C2D12] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {t.leaderboardBtn} ({leaderboardRecords.length})
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {gameState === "PLAYING" && (
          <div className="space-y-4">
            {/* Festive Cream & Gold Title Plaque + 45s Countdown Timer */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="w-full md:w-auto rounded-2xl bg-[#FFF6E8] border-2 border-[#D97706] px-6 py-2.5 shadow-md text-center md:text-left">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#991B1B]">
                  {t.playTitle}
                </h1>
                <p className="text-xs text-[#7C2D12] mt-0.5">
                  {t.playSubtitlePrefix}
                  <span className="font-mono-num font-bold text-[#B91C1C]">
                    {metrics.categoriesCovered}/5
                  </span>
                  {t.playSubtitleSuffix}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full md:w-auto">
                {/* 45-Second Countdown Timer Widget */}
                <div
                  className={`flex items-center gap-3 rounded-2xl px-4 py-2 border-2 shadow-md transition-colors ${
                    timeLeft <= 10
                      ? "bg-red-950/95 border-red-400 text-red-100 animate-pulse"
                      : timeLeft <= 15
                        ? "bg-amber-950/95 border-orange-400 text-amber-100"
                        : "bg-[#380A0A] border-amber-400/60 text-amber-100"
                  }`}
                >
                  <Timer
                    className={`w-5 h-5 shrink-0 ${
                      timeLeft <= 10
                        ? "text-red-300"
                        : timeLeft <= 15
                          ? "text-orange-300"
                          : "text-amber-300"
                    }`}
                  />
                  <div className="min-w-[110px]">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium opacity-85">{t.timerLabel}</span>
                      <span className="font-mono-num text-base font-bold">
                        00:{String(timeLeft).padStart(2, "0")} {t.timerSecondsUnit}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-black/45 overflow-hidden mt-1">
                      <div
                        className={`h-full transition-all duration-300 ${
                          timeLeft <= 10
                            ? "bg-red-400"
                            : timeLeft <= 15
                              ? "bg-orange-400"
                              : "bg-emerald-400"
                        }`}
                        style={{ width: `${(timeLeft / ROUND_DURATION_SEC) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={timedOut}
                  onClick={() => setPlacedItems(DEFAULT_PLACED_ITEMS)}
                  className="px-3 py-1.5 rounded-lg bg-[#450A0A] hover:bg-[#5C1010] disabled:opacity-50 border border-amber-500/35 text-xs text-amber-200 cursor-pointer"
                >
                  {t.sample3Btn}
                </button>
                <button
                  type="button"
                  onClick={() => setGameState("LEADERBOARD")}
                  className="md:hidden px-3 py-1.5 rounded-lg bg-[#450A0A] border border-amber-500/35 text-xs text-amber-200 cursor-pointer"
                >
                  {t.mobileStats}
                </button>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="md:hidden px-3 py-1.5 rounded-lg bg-[#450A0A] border border-amber-500/35 text-xs text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {t.mobileGuide}
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((prev) => !prev)}
                  className="md:hidden px-3 py-1.5 rounded-lg bg-[#450A0A] border border-amber-500/35 text-xs text-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Empty-Table Timeout Recovery Banner */}
            {timedOut && placedItems.length === 0 && (
              <div className="rounded-2xl bg-[#FFF6E8] border-2 border-[#B91C1C] p-4 text-[#451A03] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Timer className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-base font-bold text-[#991B1B]">
                      {t.timerEmptyTitle}
                    </h2>
                    <p className="text-xs text-[#7C2D12] mt-0.5">{t.timerEmptyDesc}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleQuickEcoAndFinish}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.timerQuickEcoBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartTimer}
                    className="px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#F59E0B] text-xs font-bold text-[#230606] flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.timerRetryBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Real-Time Impact Telemetry HUD */}
            <ImpactHUD language={language} metrics={metrics} />

            {/* Main Play Area: Left Shrine Red Table + Persona | Right Cream Sticker Tray */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-4">
                <BanquetStage
                  language={language}
                  placedItems={placedItems}
                  tableSurfaceRef={tableSurfaceRef}
                  isDraggingFromTray={Boolean(dragState?.active && dragState.kind === "tray")}
                  isOverTable={isOverTable}
                  dropPreviewPos={dropPreviewPos}
                  draggingPlacedUid={
                    dragState?.active && dragState.kind === "table" ? dragState.uid : null
                  }
                  onStartMovePlacedItem={(uid, x, y) => {
                    if (timedOut) return;
                    handleStartMovePlacedItem(uid, x, y);
                  }}
                  onRemovePlacedItem={(uid) => {
                    if (timedOut) return;
                    handleRemovePlacedItem(uid);
                  }}
                  onSelectPlacedItem={(id) => setSelectedInspectId(id)}
                  selectedInspectId={selectedInspectId}
                  pm25Grams={metrics.totalPm25Grams}
                  householdSize={householdSize}
                  portionMultiplier={portionMultiplier}
                />

                <PersonaPanel
                  language={language}
                  persona={persona}
                  onChangePersona={handleChangePersona}
                  reaction={reaction}
                  onAskQuestion={handleAskQuestion}
                />
              </div>

              <div className="lg:col-span-5">
                <OfferingTray
                  language={language}
                  onStartDragFromTray={(payload) => {
                    if (timedOut) return;
                    handleStartDragFromTray(payload);
                  }}
                  onQuickPlaceOption={(opt) => {
                    if (timedOut) return;
                    handleQuickPlaceOption(opt);
                  }}
                  draggingOptionId={
                    dragState?.active && dragState.kind === "tray" ? dragState.optionId : null
                  }
                  shouldSuppressClick={() => suppressNextClickRef.current}
                  selectedInspectId={selectedInspectId}
                  onInspectOption={(id) => setSelectedInspectId(id)}
                  householdSize={householdSize}
                  onChangeHouseholdSize={handleChangeHouseholdSize}
                  portionMultiplier={portionMultiplier}
                  onChangePortionMultiplier={handleChangePortionMultiplier}
                  metrics={metrics}
                  onFinishBanquet={handleFinishBanquet}
                  evaluating={evaluating}
                  emptyTableWarning={emptyTableWarning}
                  timedOut={timedOut}
                  onApplyPreset={handleApplyPreset}
                  onClearTable={handleClearTable}
                />
              </div>
            </div>
          </div>
        )}

        {gameState === "ROUND_SUMMARY" && (
          <SummaryReport
            language={language}
            timedOutAutoSubmitted={autoSubmittedByTimer}
            persona={persona}
            evaluation={
              evaluation ??
              generateCeremonyEvaluation({
                language,
                persona,
                placedItems,
                householdSize,
                portionMultiplier,
              })
            }
            metrics={metrics}
            placedItems={placedItems}
            householdSize={householdSize}
            portionMultiplier={portionMultiplier}
            onPlayAgain={handleResetBanquet}
            onBackToEdit={() => {
              setTimeLeft(ROUND_DURATION_SEC);
              setTimedOut(false);
              setAutoSubmittedByTimer(false);
              setGameState("PLAYING");
            }}
            currentClientId={playerClientId}
            defaultPlayerName={playerName}
            onSaveScore={handleSaveScore}
            savingScore={savingScore}
            savedScoreId={savedScoreId}
            saveError={saveError}
            leaderboardRecords={leaderboardRecords}
            leaderboardLoading={leaderboardLoading}
            leaderboardError={leaderboardError}
          />
        )}

        {gameState === "LEADERBOARD" && (
          <div className="max-w-5xl mx-auto space-y-5">
            <LeaderboardPanel
              language={language}
              records={leaderboardRecords}
              loading={leaderboardLoading}
              error={leaderboardError}
              currentClientId={playerClientId}
            />
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  if (placedItems.length > 0) {
                    setGameState("PLAYING");
                  } else {
                    handleStartGame();
                  }
                }}
                className="px-6 py-2.5 rounded-full bg-gradient-to-b from-[#FBBF24] to-[#F59E0B] border-2 border-white text-[#451A03] font-display font-bold text-sm shadow-lg cursor-pointer"
              >
                {t.backToPlay}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Floating Sticker Ghost following cursor/finger during drag */}
      {dragState?.active && (
        <div
          className="fixed top-0 left-0 z-50 pointer-events-none"
          style={{
            transform: `translate3d(${dragState.x - 52}px, ${dragState.y - 52}px, 0)`,
          }}
        >
          <div className="flex flex-col items-center">
            <OfferingSprite
              optionId={dragState.optionId}
              className={`w-24 h-20 transition-transform ${
                isOverTable ? "scale-110" : "scale-100"
              }`}
            />
            <span
              className={`-mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold shadow-lg whitespace-nowrap ${
                isOverTable
                  ? "bg-emerald-600 text-white"
                  : "bg-[#991B1B] text-amber-100"
              }`}
            >
              {(() => {
                const raw = getOfferingById(dragState.optionId);
                return raw ? getLocalizedOffering(raw, language).shortLabel : dragState.shortLabel;
              })()}
            </span>
          </div>
        </div>
      )}

      <CulturalGuideModal
        language={language}
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}
