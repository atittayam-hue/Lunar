import React, { useState } from "react";
import { PersonaId } from "../data/offerings";
import { Language, UI_TEXT } from "../i18n/translations";
import { MessageCircle, Smile, Sparkles, AlertTriangle, Send } from "lucide-react";

export interface PersonaReaction {
  comment: string;
  mood: "delighted" | "impressed" | "teasing" | "concerned";
  highlightMeaning: string;
}

interface PersonaPanelProps {
  language: Language;
  persona: PersonaId;
  onChangePersona: (p: PersonaId) => void;
  reaction: PersonaReaction | null;
  onAskQuestion: (question: string) => void;
}

const MOOD_META: Record<
  PersonaReaction["mood"],
  { colorClass: string; Icon: React.FC<{ className?: string }> }
> = {
  delighted: {
    colorClass: "text-emerald-300",
    Icon: Sparkles,
  },
  impressed: {
    colorClass: "text-amber-300",
    Icon: Smile,
  },
  teasing: {
    colorClass: "text-orange-300",
    Icon: MessageCircle,
  },
  concerned: {
    colorClass: "text-red-300",
    Icon: AlertTriangle,
  },
};

export const PersonaPanel: React.FC<PersonaPanelProps> = ({
  language,
  persona,
  onChangePersona,
  reaction,
  onAskQuestion,
}) => {
  const [question, setQuestion] = useState("");
  const t = UI_TEXT[language];

  const isAgong = persona === "agong";
  const portraitSrc = isAgong
    ? "/src/assets/images/persona_agong_1796180027852.jpg"
    : "/src/assets/images/persona_caishen_1796180028428.jpg";
  const personaName = isAgong ? t.agongName : t.caishenName;
  const personaRole = isAgong ? t.agongRole : t.caishenRole;

  const moodMeta = reaction ? MOOD_META[reaction.mood] : null;
  const moodLabel = reaction ? t.moods[reaction.mood] : "";
  const MoodIcon = moodMeta?.Icon;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    onAskQuestion(trimmed);
    setQuestion("");
  };

  return (
    <div className="rounded-xl bg-[#380A0A] border border-amber-500/30 p-4 shadow-lg">
      {/* Header row with Persona Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-500/20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-amber-400/50 bg-[#230606] shrink-0">
            <img
              src={portraitSrc}
              alt={personaName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold text-amber-100 truncate">
              {personaName}
            </h2>
            <p className="text-xs text-amber-200/75 truncate">{personaRole}</p>
          </div>
        </div>

        {/* Functional Persona Switcher Segmented Control */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#230606] border border-amber-500/20">
          <button
            type="button"
            onClick={() => onChangePersona("agong")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isAgong
                ? "bg-red-800 text-amber-100 shadow-sm"
                : "text-amber-200/70 hover:text-amber-100"
            }`}
          >
            {t.agongSwitch}
          </button>
          <button
            type="button"
            onClick={() => onChangePersona("caishen")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !isAgong
                ? "bg-red-800 text-amber-100 shadow-sm"
                : "text-amber-200/70 hover:text-amber-100"
            }`}
          >
            {t.caishenSwitch}
          </button>
        </div>
      </div>

      {/* Live Dialogue Content */}
      <div className="mt-3 min-h-[84px]">
        {reaction ? (
          <div className="space-y-2">
            {moodMeta && MoodIcon && (
              <div className={`flex items-center gap-1.5 text-xs font-medium ${moodMeta.colorClass}`}>
                <MoodIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t.moodLabel} {moodLabel}
                </span>
              </div>
            )}
            <p className="text-sm sm:text-[15px] leading-relaxed text-amber-50">
              “{reaction.comment}”
            </p>
            {reaction.highlightMeaning && (
              <p className="text-xs text-amber-200/80 pt-1 border-t border-amber-500/15">
                {t.highlightLabel} {reaction.highlightMeaning}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-amber-200/80 py-3">{t.personaPlaceholder}</p>
        )}
      </div>

      {/* Quick Ask Form */}
      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-amber-500/15 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={isAgong ? t.askPlaceholderAgong : t.askPlaceholderCaishen}
          className="flex-1 min-w-0 rounded-lg bg-[#230606] border border-amber-500/30 px-3 py-2 text-xs sm:text-sm text-amber-50 placeholder:text-amber-200/45 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <button
          type="submit"
          disabled={!question.trim()}
          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-45 disabled:cursor-not-allowed text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          {t.askBtn}
        </button>
      </form>
    </div>
  );
};
