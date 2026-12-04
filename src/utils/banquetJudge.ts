import {
  PersonaId,
  PlacedTableItem,
  calculateTableMetrics,
  getOfferingById,
} from "../data/offerings";
import { Language, getLocalizedOffering } from "../i18n/translations";
import type { PersonaReaction } from "../components/PersonaPanel";
import type { CeremonyEvaluation } from "../components/SummaryReport";

interface ReactionParams {
  language: Language;
  persona: PersonaId;
  placedItems: PlacedTableItem[];
  householdSize: number;
  portionMultiplier: number;
  latestChangeLabel?: string;
  userQuestion?: string;
}

interface EvaluationParams {
  language: Language;
  persona: PersonaId;
  placedItems: PlacedTableItem[];
  householdSize: number;
  portionMultiplier: number;
}

export function generatePersonaReaction({
  language,
  persona,
  placedItems,
  householdSize,
  portionMultiplier,
  userQuestion,
}: ReactionParams): PersonaReaction {
  const m = calculateTableMetrics(placedItems, householdSize, portionMultiplier);
  const isAgong = persona === "agong";
  const portionPct = Math.round(portionMultiplier * 100);

  const lastPlaced = placedItems.length > 0 ? placedItems[placedItems.length - 1] : null;
  const lastRawOpt = lastPlaced ? getOfferingById(lastPlaced.optionId) : null;
  const lastOpt = lastRawOpt ? getLocalizedOffering(lastRawOpt, language) : null;

  const defaultHighlight = lastOpt
    ? `${lastOpt.name}: ${lastOpt.ecoNote}`
    : language === "en"
      ? "Balanced portions and low-smoke rituals keep both ancestors and the Earth smiling."
      : "ความกตัญญูอยู่ที่ใจและการไม่สร้างขยะหรือควันพิษให้ลูกหลานในบ้าน";

  if (userQuestion && userQuestion.trim()) {
    const q = userQuestion.toLowerCase();
    if (language === "en") {
      if (q.includes("chicken") || q.includes("meat") || q.includes("plant") || q.includes("vegan")) {
        return {
          mood: "delighted",
          comment: isAgong
            ? "Of course plant-based San Sheng is wonderful, kiddo! Grandpa cares about your kindness and health—less livestock carbon means a happier planet for the whole family."
            : "Plant-based San Sheng preserves every ounce of prosperity symbolism while cutting emissions by over 80%. Compassionate merit multiplies lasting wealth!",
          highlightMeaning:
            "Vegetarian San Sheng (Su San Sheng) honors traditional form while slashing food carbon.",
        };
      }
      if (q.includes("paper") || q.includes("burn") || q.includes("incense") || q.includes("smoke") || q.includes("led")) {
        return {
          mood: "delighted",
          comment: isAgong
            ? "Skipping heavy smoke is Grandpa's favorite choice! Fresh indoor air keeps the kids and elders healthy—LED light or seed paper sends your wishes straight up cleanly."
            : "Fortune flows cleanly without ash or PM 2.5. Seed paper grows living greenery, and digital red packets turn budgets into thriving trees!",
          highlightMeaning:
            "Zero-smoke candles and seed paper eliminate PM 2.5 while keeping ancestral remembrance bright.",
        };
      }
      if (q.includes("portion") || q.includes("food") || q.includes("waste") || q.includes("much")) {
        return {
          mood: "impressed",
          comment: isAgong
            ? `Cooking for ${householdSize} diners at around 90%–100% portion is just right—everyone eats happily together with zero leftovers in the bin.`
            : `Matching portions to ${householdSize} diners prevents wealth from leaking away as food waste. Prosperity loves wise stewardship!`,
          highlightMeaning:
            "Right-sized portions ensure every auspicious dish is shared warmly with zero waste.",
        };
      }
      return {
        mood: "impressed",
        comment: isAgong
          ? "Great question, kiddo! As long as your heart is sincere, the dishes are balanced, and the air stays clean for the family, Grandpa is already beaming."
          : "Sincere devotion paired with zero-waste choices creates the strongest harmony—bring all 5 categories onto the cloth for full auspicious balance!",
        highlightMeaning: defaultHighlight,
      };
    }

    if (q.includes("ไก่") || q.includes("พืช") || q.includes("หมู") || q.includes("เจ") || q.includes("เนื้อ")) {
      return {
        mood: "delighted",
        comment: isAgong
          ? "ไหว้ไก่พืชหรือปลาท้องถิ่นแทนได้สบายเลยหลานเอ๊ย! อากงชอบความตั้งใจและสุขภาพของลูกหลาน ลดคาร์บอนได้ตั้งเยอะแถมอิ่มอร่อยไม่เหลือทิ้งด้วย"
          : "ซาแซเจหรือโปรตีนพืชยังคงความหมายมงคลเรื่องความก้าวหน้าครบถ้วน แถมลดก๊าซเรือนกระจกได้กว่า 80% บุญสีเขียวแบบนี้รับทรัพย์เฮงๆ แน่นอน!",
        highlightMeaning: "ซาแซเจ (素三牲) มีมาแต่โบราณ ช่วยรักษาความหมายมงคลพร้อมลดคาร์บอนจากปศุสัตว์",
      };
    }
    if (q.includes("กระดาษ") || q.includes("เผา") || q.includes("ธูป") || q.includes("ควัน") || q.includes("led")) {
      return {
        mood: "delighted",
        comment: isAgong
          ? "ไม่เผาก็ได้รับพรเต็มร้อยนะลูกนะ! อากงบนสวรรค์ไม่ชอบฝุ่น PM 2.5 เหมือนกัน ใช้ธูปเทียน LED หรือกระดาษเมล็ดพันธุ์ก็ส่งใจถึงอากงได้ชัดเจน แถมบ้านอากาศสดชื่น"
          : "โชคลาภอยู่ที่ปัญญาและความสะอาดบริสุทธิ์! เปลี่ยนจากเผากระดาษเป็นกระดาษเมล็ดพันธุ์หรืออั่งเปาดิจิทัลปลูกป่า ช่วยลดฝุ่นพิษและต่อยอดความอุดมสมบูรณ์ยั่งยืน",
        highlightMeaning: "ลดควันธูปและงดเผากระดาษช่วยตัดฝุ่น PM 2.5 ในบ้านลงได้สูงสุด 100%",
      };
    }
    if (q.includes("ปริมาณ") || q.includes("เหลือ") || q.includes("กิน") || q.includes("พอดี")) {
      return {
        mood: "impressed",
        comment: isAgong
          ? `จัดพอดีสมาชิก ${householdSize} คน ช่วง 90%–100% กำลังน่ารักเลยหลาน กินอิ่มพร้อมหน้าพร้อมตา ไม่ต้องฝืนกินของค้างหรือเททิ้งให้เสียดายของ`
          : `การกะปริมาณอาหารให้พอดี ${householdSize} คน คือการบริหารทรัพย์ไม่ให้รั่วไหลเป็นขยะอาหาร ยิ่งไม่เหลือทิ้ง ยิ่งอุดมสมบูรณ์!`,
        highlightMeaning: "ปรับปริมาณอาหารให้พอดีจำนวนคนทาน ช่วยลด Food Waste ได้อย่างเห็นผล",
      };
    }
    return {
      mood: "impressed",
      comment: isAgong
        ? "ถามได้ดีมากหลานเอ๊ย! ขอแค่ตั้งใจไหว้ด้วยความกตัญญู วางให้ครบหมวด คุมปริมาณพอดีคน และลดควันพิษในบ้าน อากงก็ปลื้มใจสุดๆ แล้ว"
        : "หัวใจของพิธีคือความตั้งใจและสมดุลที่ดี ลองวางของไหว้แนว 4.0 ให้ครบ 5 หมวด รับรองทั้งกตัญญูและรักษ์โลกครบเครื่อง!",
      highlightMeaning: defaultHighlight,
    };
  }

  if (placedItems.length === 0) {
    return language === "en"
      ? {
          mood: "impressed",
          comment: isAgong
            ? `The red cloth is ready for ${householdSize} diners! Drag your favorite offerings onto the table before the 45-second timer runs out, kiddo.`
            : `The altar awaits! Arrange auspicious eco-friendly offerings for ${householdSize} diners to attract green prosperity within 45 seconds.`,
          highlightMeaning:
            "Tip: Try mixing 5 categories—Mains, Fruits, Sweets & Tea, Incense, and Blessings.",
        }
      : {
          mood: "impressed",
          comment: isAgong
            ? `ตั้งโต๊ะผ้าแดงสำหรับ ${householdSize} คนเรียบร้อยแล้ว! รีบลากของไหว้จากถาดด้านขวามาวางก่อนหมดเวลา 45 วินาทีนะหลานเอ๊ย`
            : `โต๊ะมงคลพร้อมรับทรัพย์แล้ว! ลองเลือกของไหว้สาย 4.0 สำหรับ ${householdSize} คนมาจัดวางให้ครบหมวดภายใน 45 วินาที`,
          highlightMeaning:
            "เคล็ดลับ: ลองวางให้ครบ 5 หมวด ได้แก่ ของคาว ผลไม้ ขนม-ชา ธูปเทียน และกระดาษมงคล",
        };
  }

  if (m.totalPm25Grams >= 5.0) {
    return language === "en"
      ? {
          mood: "concerned",
          comment: isAgong
            ? `Cough, cough! ${m.totalPm25Grams.toFixed(1)} g of PM 2.5 smoke is making Grandpa's eyes water—try swapping to LED incense or seed paper for cleaner air!`
            : `Whoa, indoor PM 2.5 hit ${m.totalPm25Grams.toFixed(1)} g! Heavy smoke clouds the blessings—switch to smokeless LED or seed paper to protect the household.`,
          highlightMeaning: defaultHighlight,
        }
      : {
          mood: "concerned",
          comment: isAgong
            ? `แค่กๆ! ฝุ่นควัน PM 2.5 ขึ้นไป ${m.totalPm25Grams.toFixed(1)} g แล้วนะหลาน อากงเริ่มสำลักควันแล้ว ลองเปลี่ยนเป็นธูปเทียน LED หรือกระดาษเมล็ดพันธุ์ดูสิ อากาศโล่งกว่าเยอะ`
            : `โอ้โห ควัน PM 2.5 สูงถึง ${m.totalPm25Grams.toFixed(1)} g! การเผาทำให้ควันฟุ้งในบ้าน ลองเปลี่ยนเป็นธูปไร้ควันหรืออั่งเปาปลูกป่า รับรองโชคลาภใสปิ๊ง`,
          highlightMeaning: defaultHighlight,
        };
  }

  if (portionPct > 130) {
    return language === "en"
      ? {
          mood: "teasing",
          comment: isAgong
            ? `Whoa, ${portionPct}% portion for ${householdSize} diners? Haha! Even Grandpa can't finish all that—slide the portion closer to 100% so nothing goes to waste.`
            : `${portionPct}% portion creates ${m.estimatedWasteKg.toFixed(2)} kg of leftover waste. Dial it back near 100% so prosperity stays on the plate, not in the trash!`,
          highlightMeaning: defaultHighlight,
        }
      : {
          mood: "teasing",
          comment: isAgong
            ? `จัดอาหารตั้ง ${portionPct}% สำหรับ ${householdSize} คนเลยเหรอหลาน ฮ่าๆ กินไม่หมดเดี๋ยวเหลือทิ้งเป็นขยะนะ ปรับแถบปริมาณลงมาแถว 100% กำลังอิ่มพอดีเลย`
            : `ปริมาณ ${portionPct}% อาจทำให้เกิดขยะอาหาร ${m.estimatedWasteKg.toFixed(2)} kg เชียวนะ! ปรับให้พอดี 100% ทรัพย์และอาหารจะได้ไม่รั่วไหล`,
          highlightMeaning: defaultHighlight,
        };
  }

  if (portionPct < 80) {
    return language === "en"
      ? {
          mood: "teasing",
          comment: isAgong
            ? `Hehe, ${portionPct}% is a bit tiny for ${householdSize} diners—Grandpa's tummy is still rumbling! Bump it up toward 90%–100% so everyone eats well.`
            : `${portionPct}% saves waste, though ${householdSize} diners might still feel hungry—aim near 95%–100% for ideal abundance!`,
          highlightMeaning: defaultHighlight,
        }
      : {
          mood: "teasing",
          comment: isAgong
            ? `ฮ่าๆ จัดแค่ ${portionPct}% สำหรับ ${householdSize} คน อากงเกรงว่าลูกหลานจะยังไม่อิ่มนะลูก ขยับขึ้นมาสัก 90%–100% กำลังอบอุ่นเลย`
            : `ประหยัดดีมาก แต่ ${portionPct}% อาจน้อยไปนิดสำหรับ ${householdSize} คน ลองขยับแถว 95%–100% จะอุดมสมบูรณ์พอดีเป๊ะ!`,
          highlightMeaning: defaultHighlight,
        };
  }

  if (m.ecoBalance >= 80 && m.categoriesCovered >= 4 && m.totalPm25Grams === 0) {
    return language === "en"
      ? {
          mood: "delighted",
          comment: isAgong
            ? `Bravo, kiddo! ${m.categoriesCovered}/5 categories placed, 0 g PM 2.5, and ${m.carbonSavedPercent}% less carbon—this is a true 4.0 feast that warms Grandpa's heart!`
            : `Magnificent balance! Zero smoke, ${m.carbonSavedPercent}% lower carbon, and full ceremonial meaning—lasting green fortune is smiling on your family!`,
          highlightMeaning: defaultHighlight,
        }
      : {
          mood: "delighted",
          comment: isAgong
            ? `สุดยอดไปเลยหลานเอ๊ย! วางครบ ${m.categoriesCovered}/5 หมวด แถมไร้ฝุ่น PM 2.5 (0 g) และลดคาร์บอนได้ถึง ${m.carbonSavedPercent}% แบบนี้อากงยิ้มแก้มปริเลย!`
            : `งดงามลงตัวที่สุด! ไร้ควันพิษ ลดคาร์บอนได้ ${m.carbonSavedPercent}% และความหมายมงคลครบถ้วน โชคลาภสีเขียวหลั่งไหลเข้าบ้านแน่นอน!`,
          highlightMeaning: defaultHighlight,
        };
  }

  return language === "en"
    ? {
        mood: "impressed",
        comment: isAgong
          ? `${lastOpt ? `Nice choice adding ${lastOpt.shortLabel}! ` : ""}You've covered ${m.categoriesCovered}/5 categories and cut carbon by ${m.carbonSavedPercent}%—keep going!`
          : `${lastOpt ? `${lastOpt.shortLabel} adds great energy! ` : ""}Currently ${m.categoriesCovered}/5 categories placed with ${m.carbonSavedPercent}% carbon reduction.`,
        highlightMeaning: defaultHighlight,
      }
    : {
        mood: "impressed",
        comment: isAgong
          ? `${lastOpt ? `วาง "${lastOpt.shortLabel}" ได้สวยเลยหลาน! ` : ""}ตอนนี้จัดไปแล้ว ${m.categoriesCovered}/5 หมวด ช่วยลดคาร์บอนได้ ${m.carbonSavedPercent}% ลองจัดให้ครบทุกหมวดดูนะ`
          : `${lastOpt ? `เลือก "${lastOpt.shortLabel}" ได้ยอดเยี่ยม! ` : ""}ตอนนี้จัดไปแล้ว ${m.categoriesCovered}/5 หมวด ลดคาร์บอนได้ ${m.carbonSavedPercent}% รักษาสมดุลนี้ไว้เลย`,
        highlightMeaning: defaultHighlight,
      };
}

export function generateCeremonyEvaluation({
  language,
  persona,
  placedItems,
  householdSize,
  portionMultiplier,
}: EvaluationParams): CeremonyEvaluation {
  const m = calculateTableMetrics(placedItems, householdSize, portionMultiplier);
  const isAgong = persona === "agong";
  const portionPct = Math.round(portionMultiplier * 100);

  const filialScore = m.filialBalance;
  const ecoScore = m.ecoBalance;
  const harmonyScore = Math.max(0, Math.min(100, Math.round(filialScore * 0.45 + ecoScore * 0.55)));

  const hasHighSmoke = m.totalPm25Grams > 3.0;
  const hasExcessWaste = portionMultiplier > 1.25;
  const isEcoChampion = ecoScore >= 80 && m.categoriesCovered >= 4 && m.totalPm25Grams <= 1.0;

  if (language === "en") {
    const blessingTitle = isEcoChampion
      ? isAgong
        ? "Grandpa's Gold-Star Zero-Waste Altar!"
        : "Supreme Green Prosperity Banquet 4.0!"
      : harmonyScore >= 65
        ? isAgong
          ? "Warm & Heartfelt Modern Family Altar"
          : "Harmonious & Auspicious Lunar Banquet"
        : isAgong
          ? "Classic Spirit—With Room to Go Greener!"
          : "Traditional Table Ready for a 4.0 Upgrade";

    const badgeTitle = isEcoChampion
      ? "Zero-Waste Lunar Champion 4.0"
      : m.totalPm25Grams === 0
        ? "Clean-Air Devotee"
        : m.carbonSavedPercent >= 50
          ? "Eco-Minded Banquet Host"
          : "Classic Tradition Keeper";

    const openingSpeech = isEcoChampion
      ? isAgong
        ? `Haha, look at this table for ${householdSize} diners! ${m.categoriesCovered}/5 auspicious categories, ${m.carbonSavedPercent}% lower carbon, and clean air—Grandpa is prouder than ever, kiddo!`
        : `Splendid! Your banquet honors ancestors across ${m.categoriesCovered}/5 categories while slashing carbon by ${m.carbonSavedPercent}%. Prosperity flows cleanly into your home!`
      : hasHighSmoke
        ? isAgong
          ? `Thank you for setting this up for ${householdSize} diners, kiddo! Your devotion is warm, though ${m.totalPm25Grams.toFixed(1)} g of PM 2.5 smoke is a bit heavy—next round, try LED incense or seed paper!`
          : `Your respect shines bright, yet ${m.totalPm25Grams.toFixed(1)} g of smoke clouds the house. Swap burning paper for seed paper or digital angpao to boost your fortune score!`
        : isAgong
          ? `Lovely effort for ${householdSize} diners at ${portionPct}% portion! You already saved ${m.carbonSavedPercent}% carbon—add any missing categories or eco swaps to hit 100/100!`
          : `Good balance for ${householdSize} diners with ${m.carbonSavedPercent}% carbon saved. Completing all 5 categories with low-smoke choices will unlock peak harmony!`;

    const filialAnalysis =
      m.categoriesCovered >= 4
        ? `You covered ${m.categoriesCovered}/5 core ceremonial categories, preserving meaningful Lunar New Year symbolism for ${householdSize} family members.`
        : `You placed ${m.itemCount} offering(s) across ${m.categoriesCovered}/5 categories. Adding the remaining categories makes the ancestral table feel even more complete.`;

    const ecoAnalysis = `This arrangement produces ${m.totalCarbonKg.toFixed(2)} kg CO₂e (${m.carbonSavedPercent}% lower than a traditional banquet), ${m.totalPm25Grams.toFixed(1)} g PM 2.5, and ${m.estimatedWasteKg.toFixed(2)} kg estimated food waste.`;

    const nextYearAdvice = hasHighSmoke
      ? "Switch heavy incense and foil joss paper to warm LED incense and plantable seed paper to eliminate indoor PM 2.5 completely."
      : hasExcessWaste
        ? `Adjust portions from ${portionPct}% closer to 95%–100% for ${householdSize} diners so every dish is enjoyed fresh with zero leftovers.`
        : "Keep pairing local seasonal produce, plant-based mains, and smokeless rituals so every generation celebrates in health and comfort.";

    const luckyBlessing = isAgong
      ? "Wishing your family radiant health, endless laughter at the dinner table, and clean air all year long!"
      : "May green fortune, smooth career success, and sustainable abundance fill your home throughout the Lunar New Year!";

    return {
      blessingTitle,
      badgeTitle,
      filialScore,
      ecoScore,
      harmonyScore,
      openingSpeech,
      filialAnalysis,
      ecoAnalysis,
      nextYearAdvice,
      luckyBlessing,
    };
  }

  const blessingTitle = isEcoChampion
    ? isAgong
      ? "อากงยกนิ้วให้! โต๊ะไหว้ 4.0 ไร้คาร์บอนสุดประทับใจ"
      : "มหาโชคมงคลยั่งยืน! โต๊ะไหว้สายเขียว 4.0 สมบูรณ์แบบ"
    : harmonyScore >= 65
      ? isAgong
        ? "โต๊ะไหว้อบอุ่นทันสมัย อากงยิ้มรับพร"
        : "สำรับมงคลสมดุล รักษ์โลกและกตัญญู"
      : isAgong
        ? "ตั้งใจไหว้ดีแล้วหลาน ปรับลดควันอีกนิดจะปังมาก!"
        : "คงกลิ่นอายดั้งเดิม พร้อมต่อยอดสู่ยุค 4.0";

  const badgeTitle = isEcoChampion
    ? "สายรักษ์โลกตรุษจีน 4.0"
    : m.totalPm25Grams === 0
      ? "บ้านอากาศบริสุทธิ์ไร้ควัน"
      : m.carbonSavedPercent >= 50
        ? "นักจัดโต๊ะตรุษจีนร่วมสมัย"
        : "ผู้สืบสานสำรับดั้งเดิม";

  const openingSpeech = isEcoChampion
    ? isAgong
      ? `ฮ่าๆ เก่งมากหลานเอ๊ย! จัดโต๊ะสำหรับ ${householdSize} คนได้ครบ ${m.categoriesCovered}/5 หมวด แถมลดคาร์บอนได้ถึง ${m.carbonSavedPercent}% และไม่มีควันแสบตา อากงปลื้มใจที่สุดเลย!`
      : `ยอดเยี่ยมไร้ที่ติ! สำรับนี้ครบทั้งความกตัญญู ${m.categoriesCovered}/5 หมวด และลดคาร์บอนได้ถึง ${m.carbonSavedPercent}% โชคลาภสีเขียวและความมั่งคั่งกำลังเดินทางเข้าบ้านแล้ว!`
    : hasHighSmoke
      ? isAgong
        ? `ขอบใจหลานที่ตั้งใจจัดโต๊ะสำหรับ ${householdSize} คนนะลูก แต่ฝุ่น PM 2.5 ยังสูง ${m.totalPm25Grams.toFixed(1)} g อยู่เลย รอบหน้าลองใช้ธูปเทียน LED กับกระดาษเมล็ดพันธุ์ อากงจะได้หายใจโล่งๆ นะ`
        : `ความตั้งใจน่ายกย่อง แต่ควัน PM 2.5 สูงถึง ${m.totalPm25Grams.toFixed(1)} g ลองเปลี่ยนจากเผากระดาษเป็นกระดาษเมล็ดพันธุ์หรืออั่งเปาดิจิทัล รับรองรับทรัพย์ปังกว่าเดิม!`
      : isAgong
        ? `จัดโต๊ะสำหรับ ${householdSize} คน (สัดส่วน ${portionPct}%) ได้น่ารักมากหลาน ช่วยลดคาร์บอนได้แล้ว ${m.carbonSavedPercent}% ถ้าเติมหมวดที่ขาดให้ครบ 5 หมวดจะยิ่งสมบูรณ์แบบเลย!`
        : `เริ่มต้นได้ดีทีเดียว ลดคาร์บอนได้ ${m.carbonSavedPercent}% สำหรับ ${householdSize} คน ลองจัดให้ครบทั้ง 5 หมวดด้วยของไหว้ 4.0 เพื่อปลดล็อกคะแนนสมดุลเต็มร้อย!`;

  const filialAnalysis =
    m.categoriesCovered >= 4
      ? `คุณวางของไหว้ได้ถึง ${m.categoriesCovered}/5 หมวดหลัก รักษาความหมายมงคลด้านความอุดมสมบูรณ์ ความสามัคคี และความกตัญญูสำหรับสมาชิก ${householdSize} คนได้อย่างครบถ้วน`
      : `คุณจัดวางของไหว้ไปแล้ว ${m.itemCount} รายการ (${m.categoriesCovered}/5 หมวด) หากเติมหมวดที่ยังขาดให้ครบทั้ง 5 หมวด จะยิ่งสะท้อนความเคารพและความสมบูรณ์ของโต๊ะไหว้มากขึ้น`;

  const ecoAnalysis = `สำรับนี้มีคาร์บอนรวม ${m.totalCarbonKg.toFixed(2)} kg CO₂e (ลดลง ${m.carbonSavedPercent}% จากแบบเดิม), เกิดฝุ่น PM 2.5 เพียง ${m.totalPm25Grams.toFixed(1)} g และมีขยะอาหารคาดการณ์ ${m.estimatedWasteKg.toFixed(2)} kg`;

  const nextYearAdvice = hasHighSmoke
    ? "ลองเปลี่ยนธูปดอกยาวและกระดาษเผาเป็นธูปเทียน LED และกระดาษเมล็ดพันธุ์ เพื่อลดฝุ่น PM 2.5 ในบ้านให้เป็น 0 g"
    : hasExcessWaste
      ? `ปรับปริมาณอาหารจาก ${portionPct}% ลงมาใกล้ 95%–100% ให้พอดีสมาชิก ${householdSize} คน เพื่อลดอาหารเหลือทิ้งให้เหลือน้อยที่สุด`
      : "รักษาแนวทางผลไม้ท้องถิ่น โปรตีนทางเลือก และพิธีกรรมไร้ควันต่อไป เพื่อให้ทุกคนในครอบครัวฉลองตรุษจีนได้อย่างสุขภาพดี";

  const luckyBlessing = isAgong
    ? "ขอให้ลูกหลานทุกคนสุขภาพแข็งแรง กินอิ่มนอนหลับ อากาศสดใสไร้มลพิษ เฮงๆ รวยๆ ตลอดปีนะลูกนะ!"
    : "ขออวยพรให้กิจการรุ่งเรือง ทรัพย์สินงอกเงยไม่รั่วไหล มีความสุขความเจริญยั่งยืนตลอดปีใหม่จีนนี้!";

  return {
    blessingTitle,
    badgeTitle,
    filialScore,
    ecoScore,
    harmonyScore,
    openingSpeech,
    filialAnalysis,
    ecoAnalysis,
    nextYearAdvice,
    luckyBlessing,
  };
}
