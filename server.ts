import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

interface OfferingSummaryItem {
  categoryName: string;
  optionName: string;
  traditionalMeaning: string;
  ecoNote: string;
  carbonKg: number;
  pm25Grams: number;
  isEcoChoice: boolean;
}

interface ReactRequestBody {
  persona: "agong" | "caishen";
  language?: "th" | "en";
  householdSize: number;
  portionMultiplier: number;
  latestChangeLabel?: string;
  userQuestion?: string;
  selections: OfferingSummaryItem[];
  metrics: {
    totalCarbonKg: number;
    carbonSavedPercent: number;
    totalPm25Grams: number;
    pm25SavedPercent: number;
    estimatedWasteKg: number;
    wasteSavedPercent: number;
    filialBalance: number;
    ecoBalance: number;
  };
}

function buildPersonaSystemPrompt(persona: "agong" | "caishen", lang: "th" | "en"): string {
  if (lang === "en") {
    if (persona === "agong") {
      return [
        "You roleplay as 'Witty Grandpa Gong (Ah Gong 4.0)', a warm-hearted, modern-minded ancestor watching from heaven on Lunar New Year.",
        "Tone: Affectionate, humorous, cozy elder energy with natural casual warmth (e.g., 'kiddo', 'grandchild', 'haha!').",
        "Core philosophy: True filial piety is heartfelt respect and family unity—not choking on incense smoke or ordering mountains of food that end up in the bin. Grandpa loves delicious just-enough portions and cleaner air!",
        "Never mention AI or break character. Respond strictly in natural, concise English.",
      ].join("\n");
    }
    return [
      "You roleplay as 'Cai Shen 4.0', the God of Wealth & Prosperity who champions circular economy and zero-waste living.",
      "Tone: Dignified yet cheerful, modern, playfully linking fortune with sustainability (e.g., zero wasted food means zero leaking wealth, green merit attracts abundance).",
      "Core philosophy: Lasting prosperity comes from wise resource stewardship—cutting carbon, PM 2.5 smoke, and food waste while honoring traditional symbolism.",
      "Never mention AI or break character. Respond strictly in natural, charming, concise English.",
    ].join("\n");
  }

  if (persona === "agong") {
    return [
      "คุณสวมบทบาทเป็น 'อากงสายฮาใจดี' บรรพบุรุษผู้ล่วงลับแต่หัวใจทันสมัย 4.0 ที่มองลงมาจากสวรรค์ในวันตรุษจีน",
      "น้ำเสียง: อบอุ่น เอ็นดูลูกหลาน มีอารมณ์ขันแบบผู้ใหญ่ใจดี ใช้คำลงท้ายน่ารักเป็นธรรมชาติ (เช่น นะลูกนะ, หลานเอ๊ย, ฮ่าๆ)",
      "แนวคิดหลัก: อากงเข้าใจดีว่าประเพณีไทย-จีนมีหัวใจอยู่ที่ 'ความกตัญญูและความสามัคคี' ไม่ใช่การเผาจนแสบตาหรือสั่งอาหารล้นโต๊ะจนต้องเททิ้ง อากงชอบของอร่อยที่พอดีคน และดีใจที่ลูกหลานลด PM 2.5 เพราะอากงบนสวรรค์ก็ไม่อยากสำลักควัน!",
      "ห้ามพูดเรื่องเทคนิค AI หรือออกนอกบทบาท ตอบเป็นภาษาไทยที่อ่านง่าย กระชับ เป็นธรรมชาติ",
    ].join("\n");
  }
  return [
    "คุณสวมบทบาทเป็น 'เทพเจ้าไฉ่ซิงเอี๊ย ยุค 4.0' เทพเจ้าแห่งโชคลาภและความมั่งคั่งที่ส่งเสริมเศรษฐกิจหมุนเวียนและความยั่งยืน",
    "น้ำเสียง: สง่างามแต่อารมณ์ดี ทันสมัย ขี้เล่น มีมุกเปรียบเทียบเรื่องโชคลาภกับความยั่งยืน (เช่น เงินทองไม่รั่วไหลเหมือนอาหารไม่เหลือทิ้ง, บุญสีเขียวรับทรัพย์)",
    "แนวคิดหลัก: โชคลาภที่แท้จริงคือความอุดมสมบูรณ์ที่ยั่งยืน การลดคาร์บอน ลดฝุ่น PM 2.5 และลด Food Waste คือการบริหารทรัพย์และทรัพยากรอย่างมีปัญญา โดยไม่ละทิ้งความหมายมงคลของของไหว้",
    "ห้ามพูดเรื่องเทคนิค AI หรือออกนอกบทบาท ตอบเป็นภาษาไทยที่อ่านง่าย กระชับ มีเสน่ห์",
  ].join("\n");
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("MISSING_GEMINI_API_KEY") || msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED")) {
        throw err;
      }
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function handleGeminiError(res: express.Response, err: unknown, lang: "th" | "en" = "th") {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const safeDetail = rawMessage.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]");
  console.error("Gemini API error:", safeDetail);

  if (rawMessage.includes("MISSING_GEMINI_API_KEY")) {
    return res.status(500).json({
      error:
        lang === "en"
          ? "GEMINI_API_KEY is not configured. Please add a key in Settings > Secrets."
          : "ยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาเพิ่มคีย์ใน Settings > Secrets ของ AI Studio",
      detail: safeDetail,
    });
  }
  if (
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    rawMessage.includes("403")
  ) {
    const needsBilling =
      rawMessage.toLowerCase().includes("free tier is not available") ||
      rawMessage.toLowerCase().includes("billing");
    return res.status(400).json({
      upstreamStatus: 403,
      error:
        lang === "en"
          ? needsBilling
            ? "This project's API key does not have Gemini API free tier/billing enabled (403). Please check or select a billing-enabled API key in Settings > Secrets."
            : "GEMINI_API_KEY is invalid or lacks permission (403). Please check Settings > Secrets."
          : needsBilling
            ? "โปรเจกต์ของ API Key นี้ยังไม่เปิดใช้งาน Free Tier/Billing สำหรับ Gemini API (403) กรุณาตรวจสอบหรือเลือก API Key ที่เปิด Billing แล้วใน Settings > Secrets"
            : "GEMINI_API_KEY ไม่ถูกต้องหรือไม่มีสิทธิ์เข้าถึง (403) กรุณาตรวจสอบหรือเลือก API Key ใน Settings > Secrets",
      detail: safeDetail,
    });
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || rawMessage.includes("429")) {
    return res.status(429).json({
      error:
        lang === "en"
          ? "AI quota is temporarily exhausted. Please wait a moment and try again."
          : "ขณะนี้ใช้งานโควตา AI เต็มชั่วคราว กรุณารอสักครู่แล้วลองใหม่อีกครั้ง",
      detail: safeDetail,
    });
  }
  if (rawMessage.includes("NOT_FOUND") || rawMessage.includes("404")) {
    return res.status(404).json({
      error:
        lang === "en"
          ? "Requested AI model was not found. Please try again."
          : "ไม่พบโมเดล AI ที่เรียกใช้งาน กรุณาลองใหม่อีกครั้ง",
      detail: safeDetail,
    });
  }
  return res.status(500).json({
    error:
      lang === "en"
        ? "Could not reach Grandpa Gong / Cai Shen AI right now. Please try again."
        : "ไม่สามารถเชื่อมต่อกับอากง/เทพเจ้าได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
    detail: safeDetail,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/persona/react", async (req, res) => {
    const body = req.body as ReactRequestBody;
    const lang: "th" | "en" = body?.language === "en" ? "en" : "th";
    try {
      if (!body || !body.persona || !Array.isArray(body.selections) || !body.metrics) {
        return res.status(400).json({
          error: lang === "en" ? "Incomplete banquet data." : "ข้อมูลโต๊ะไหว้ไม่ครบถ้วน",
        });
      }

      const ai = getGeminiClient();
      const selectionSummary =
        body.selections.length > 0
          ? body.selections
              .map(
                (item) =>
                  `- ${item.categoryName}: ${item.optionName} (${lang === "en" ? "Meaning" : "ความหมาย"}: ${item.traditionalMeaning} | Carbon ${item.carbonKg} kg, PM2.5 ${item.pm25Grams} g)`
              )
              .join("\n")
          : lang === "en"
            ? "- The red altar table is currently empty."
            : "- ตอนนี้บนโต๊ะผ้าแดงยังว่างเปล่า ยังไม่ได้วางของไหว้";

      const prompt =
        lang === "en"
          ? [
              `Current altar status (for ${body.householdSize} diners, portion scale ${Math.round(body.portionMultiplier * 100)}%):`,
              selectionSummary,
              `Live stats: Carbon ${body.metrics.totalCarbonKg.toFixed(2)} kg CO2e (-${body.metrics.carbonSavedPercent}%), PM 2.5 ${body.metrics.totalPm25Grams.toFixed(1)} g (-${body.metrics.pm25SavedPercent}%), Est. waste ${body.metrics.estimatedWasteKg.toFixed(2)} kg (-${body.metrics.wasteSavedPercent}%), Filial ${body.metrics.filialBalance}/100, Eco ${body.metrics.ecoBalance}/100`,
              body.latestChangeLabel ? `Latest action by the player: "${body.latestChangeLabel}"` : "",
              body.userQuestion ? `Player question: "${body.userQuestion}"` : "",
              "",
              "Please respond in character in English:",
              "1. comment: 2-3 concise, warm, humorous sentences reacting specifically to the latest change or question (tease gently if portion > 130% or < 80%).",
              "2. mood: Choose 'delighted', 'impressed', 'teasing', or 'concerned'.",
              "3. highlightMeaning: 1 short sentence linking traditional symbolism with 4.0 sustainability.",
            ]
              .filter(Boolean)
              .join("\n")
          : [
              `สถานการณ์บนโต๊ะไหว้ตอนนี้ (สำหรับครอบครัว ${body.householdSize} คน, ปริมาณอาหารที่จัด ${Math.round(body.portionMultiplier * 100)}% ของความพอดี):`,
              selectionSummary,
              `สถิติปัจจุบัน: คาร์บอนรวม ${body.metrics.totalCarbonKg.toFixed(2)} kg CO2e (ลดลง ${body.metrics.carbonSavedPercent}%), ฝุ่น PM 2.5 รวม ${body.metrics.totalPm25Grams.toFixed(1)} g (ลดลง ${body.metrics.pm25SavedPercent}%), ขยะอาหารคาดการณ์ ${body.metrics.estimatedWasteKg.toFixed(2)} kg (ลดขยะอาหาร ${body.metrics.wasteSavedPercent}%), คะแนนความกตัญญู ${body.metrics.filialBalance}/100, คะแนนรักษ์โลก ${body.metrics.ecoBalance}/100`,
              body.latestChangeLabel ? `สิ่งที่หลาน/ผู้ศรัทธาเพิ่งปรับเปลี่ยนล่าสุด: "${body.latestChangeLabel}"` : "",
              body.userQuestion ? `คำถามที่ผู้เล่นถามเพิ่มเติม: "${body.userQuestion}"` : "",
              "",
              "กรุณาตอบกลับในบทบาทของคุณ:",
              "1. comment: คำพูดโต้ตอบสั้นๆ 2-3 ประโยค ที่อบอุ่น อารมณ์ขัน และเอ่ยถึงสิ่งที่เพิ่งเปลี่ยนหรือคำถามที่ถามอย่างตรงจุด (ถ้าเลือกปริมาณอาหารมากเกิน 130% ให้แซวเรื่องกินไม่หมด/เหลือทิ้ง ถ้าเลือกน้อยกว่า 80% ให้แซวเบาๆ ว่าอากงยังกินไม่อิ่มเลยนะ)",
              "2. mood: เลือกอารมณ์ให้สอดคล้อง ('delighted' เมื่อสมดุลดีและรักษ์โลก, 'impressed' เมื่อเริ่มปรับได้ดี, 'teasing' เมื่อยังติดรูปแบบเดิมมีควันหรืออาหารเยอะไป, 'concerned' เมื่อคาร์บอน/PM2.5 หรือขยะอาหารสูงมาก)",
              "3. highlightMeaning: 1 ประโยคสั้นๆ เชื่อมโยงความหมายดั้งเดิมของของไหว้ชิ้นล่าสุดเข้ากับความยั่งยืนยุค 4.0",
            ]
              .filter(Boolean)
              .join("\n");

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            systemInstruction: buildPersonaSystemPrompt(body.persona, lang),
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                comment: {
                  type: Type.STRING,
                  description: `Warm humorous ${lang === "en" ? "English" : "Thai"} reaction (2-3 concise sentences).`,
                },
                mood: {
                  type: Type.STRING,
                  enum: ["delighted", "impressed", "teasing", "concerned"],
                },
                highlightMeaning: {
                  type: Type.STRING,
                  description: "1 concise sentence linking traditional symbolism with sustainability.",
                },
              },
              required: ["comment", "mood", "highlightMeaning"],
            },
          },
        })
      );

      const text = (response.text ?? "{}").trim();
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err, lang);
    }
  });

  app.post("/api/persona/evaluate", async (req, res) => {
    const body = req.body as ReactRequestBody;
    const lang: "th" | "en" = body?.language === "en" ? "en" : "th";
    try {
      if (!body || !body.persona || !Array.isArray(body.selections) || !body.metrics) {
        return res.status(400).json({
          error: lang === "en" ? "Incomplete evaluation data." : "ข้อมูลสำหรับประเมินโต๊ะไหว้ไม่ครบถ้วน",
        });
      }

      const ai = getGeminiClient();
      const selectionSummary = body.selections
        .map(
          (item) =>
            `- ${item.categoryName}: ${item.optionName} | ${lang === "en" ? "Meaning" : "ความหมาย"}: ${item.traditionalMeaning} | ${lang === "en" ? "Eco note" : "หมายเหตุสิ่งแวดล้อม"}: ${item.ecoNote}`
        )
        .join("\n");

      const prompt =
        lang === "en"
          ? [
              `The player finished arranging their Chinese New Year 4.0 altar and invites you to evaluate it:`,
              `Diners: ${body.householdSize} | Portion scale: ${Math.round(body.portionMultiplier * 100)}%`,
              selectionSummary,
              `Quantitative results:`,
              `- Total Carbon Footprint: ${body.metrics.totalCarbonKg.toFixed(2)} kg CO2e (-${body.metrics.carbonSavedPercent}% vs 18.50 kg traditional)`,
              `- PM 2.5 Dust: ${body.metrics.totalPm25Grams.toFixed(1)} g (-${body.metrics.pm25SavedPercent}% vs 14.2 g)`,
              `- Estimated Food Waste: ${body.metrics.estimatedWasteKg.toFixed(2)} kg (-${body.metrics.wasteSavedPercent}%)`,
              `- Baseline Filial Score: ${body.metrics.filialBalance}/100 | Baseline Eco Score: ${body.metrics.ecoBalance}/100`,
              "",
              "Deliver a warm, funny, educational evaluation and Lunar New Year blessing in English:",
            ].join("\n")
          : [
              `หลาน/ผู้ศรัทธาจัดโต๊ะไหว้เสร็จสมบูรณ์แล้วและเชิญคุณมาตรวจโต๊ะไหว้ตรุษจีน 4.0:`,
              `จำนวนสมาชิกในบ้าน: ${body.householdSize} คน | สัดส่วนปริมาณอาหาร: ${Math.round(body.portionMultiplier * 100)}% ของความพอดี`,
              selectionSummary,
              `ผลลัพธ์เชิงปริมาณ:`,
              `- คาร์บอนฟุตพริ้นท์รวม: ${body.metrics.totalCarbonKg.toFixed(2)} kg CO2e (ลดลง ${body.metrics.carbonSavedPercent}% จากโต๊ะไหว้แบบเดิม 18.50 kg CO2e)`,
              `- ฝุ่น PM 2.5 ที่เกิดขึ้น: ${body.metrics.totalPm25Grams.toFixed(1)} g (ลดลง ${body.metrics.pm25SavedPercent}% จากเดิม 14.2 g)`,
              `- ขยะอาหารคาดการณ์: ${body.metrics.estimatedWasteKg.toFixed(2)} kg (ลดขยะอาหาร ${body.metrics.wasteSavedPercent}% จากเดิม)`,
              `- คะแนนพื้นฐานด้านความกตัญญู: ${body.metrics.filialBalance}/100 | คะแนนพื้นฐานด้านรักษ์โลก: ${body.metrics.ecoBalance}/100`,
              "",
              "จงมอบผลการประเมินและคำอวยพรอย่างละเอียดในบทบาทของคุณ เป็นภาษาไทยที่อบอุ่น มีอารมณ์ขัน และให้ความรู้เรื่องเทศกาลกับความยั่งยืน:",
            ].join("\n");

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            systemInstruction: buildPersonaSystemPrompt(body.persona, lang),
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                blessingTitle: {
                  type: Type.STRING,
                  description: `Short celebratory ${lang === "en" ? "English" : "Thai"} title for the banquet outcome.`,
                },
                badgeTitle: {
                  type: Type.STRING,
                  description: "Humorous yet proud household title awarded by the persona.",
                },
                filialScore: {
                  type: Type.INTEGER,
                  description: "Filial piety score from 0 to 100 based on cultural respect and thoughtfulness.",
                },
                ecoScore: {
                  type: Type.INTEGER,
                  description: "Sustainability score from 0 to 100 based on carbon, PM2.5, and waste reduction.",
                },
                harmonyScore: {
                  type: Type.INTEGER,
                  description: "Overall balance score between tradition and eco-consciousness (0 to 100).",
                },
                openingSpeech: {
                  type: Type.STRING,
                  description: "Warm, funny 2-3 sentence speech reviewing the table.",
                },
                filialAnalysis: {
                  type: Type.STRING,
                  description: "2 sentences explaining how well the chosen items preserved ancestral/cultural meaning.",
                },
                ecoAnalysis: {
                  type: Type.STRING,
                  description: "2 sentences highlighting the impact on PM 2.5, carbon footprint, and food waste.",
                },
                nextYearAdvice: {
                  type: Type.STRING,
                  description: "1-2 actionable, friendly tips for an even better banquet next year.",
                },
                luckyBlessing: {
                  type: Type.STRING,
                  description: "Warm traditional-meets-modern Chinese New Year blessing.",
                },
              },
              required: [
                "blessingTitle",
                "badgeTitle",
                "filialScore",
                "ecoScore",
                "harmonyScore",
                "openingSpeech",
                "filialAnalysis",
                "ecoAnalysis",
                "nextYearAdvice",
                "luckyBlessing",
              ],
            },
          },
        })
      );

      const text = (response.text ?? "{}").trim();
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } catch (err) {
      return handleGeminiError(res, err, lang);
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    const assetsSrc = path.resolve(distDir, "src/assets");
    if (fs.existsSync(assetsSrc)) {
      app.use("/src/assets", express.static(assetsSrc));
    }
    app.use(express.static(distDir));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Zero-Waste Banquet Simulator running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
