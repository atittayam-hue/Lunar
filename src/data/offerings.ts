export type OfferingCategoryId =
  | "protein"
  | "fruit"
  | "sweets"
  | "incense"
  | "jossPaper";

export type PersonaId = "agong" | "caishen";

export interface OfferingOption {
  id: string;
  categoryId: OfferingCategoryId;
  name: string;
  shortLabel: string;
  chineseTerm: string;
  traditionalMeaning: string;
  modernBridge: string;
  ecoNote: string;
  carbonKg: number;
  pm25Grams: number;
  wasteFactor: number;
  baseFoodWeightKg: number;
  filialPoints: number;
  ecoPoints: number;
  isEcoChoice: boolean;
  scalesWithPortion: boolean;
}

export interface OfferingCategory {
  id: OfferingCategoryId;
  title: string;
  subtitle: string;
  slotPositionLabel: string;
  options: OfferingOption[];
}

export interface PlacedTableItem {
  uid: string;
  optionId: string;
  categoryId: OfferingCategoryId;
  xPercent: number;
  yPercent: number;
}

export const TRADITIONAL_BASELINE = {
  carbonKg: 18.5,
  pm25Grams: 14.2,
  foodWasteKg: 3.2,
  description:
    "โต๊ะไหว้แบบดั้งเดิมครบชุดใหญ่สำหรับบ้าน 4-8 คน (เนื้อสัตว์เต็มชุด เผากระดาษและจุดธูปกำใหญ่ และอาหารเผื่อเหลือ 1.8 เท่า)",
};

export const OFFERING_CATEGORIES: OfferingCategory[] = [
  {
    id: "protein",
    title: "ของคาวมงคล",
    subtitle: "ความอุดมสมบูรณ์และความก้าวหน้า",
    slotPositionLabel: "จานเอกกลางโต๊ะ",
    options: [
      {
        id: "chicken-traditional",
        categoryId: "protein",
        name: "ไก่ต้มและหมูสามชั้นแบบดั้งเดิม",
        shortLabel: "ไก่ต้ม-หมูกรอบ",
        chineseTerm: "ซาแซดั้งเดิม (三牲)",
        traditionalMeaning:
          "ไก่ หมายถึงความขยันหมั่นเพียรและความก้าวหน้าในหน้าที่การงาน หมู หมายถึงความกินดีอยู่ดีมั่งคั่ง",
        modernBridge:
          "ครบเครื่องตามสูตรดั้งเดิม แต่การผลิตเนื้อสัตว์มีคาร์บอนฟุตพริ้นท์สูงและมักเหลือค้างตู้เย็น",
        ecoNote: "ปล่อยคาร์บอนสูงจากปศุสัตว์และมักทานไม่หมดในมื้อเดียว",
        carbonKg: 6.8,
        pm25Grams: 0,
        wasteFactor: 0.45,
        baseFoodWeightKg: 2.2,
        filialPoints: 20,
        ecoPoints: 4,
        isEcoChoice: false,
        scalesWithPortion: true,
      },
      {
        id: "chicken-plant",
        categoryId: "protein",
        name: "ไก่ต้มโปรตีนจากพืชและหมูกรอบวีแกน",
        shortLabel: "ซาแซโปรตีนพืช",
        chineseTerm: "เจซาแซ (素三牲)",
        traditionalMeaning:
          "คงรูปทรงและสัญลักษณ์ความก้าวหน้าของ 'ไก่' และความอุดมสมบูรณ์ไว้อย่างครบถ้วน พร้อมเสริมเมตตาธรรม",
        modernBridge:
          "ศาสตร์การไหว้เจแบบจีนโบราณก็มี 'ซาแซเจ' มานานแล้ว ยุค 4.0 จึงต่อยอดด้วยโปรตีนพืชที่ลดคาร์บอนได้กว่า 80%",
        ecoNote: "ลดก๊าซเรือนกระจกได้ถึง 83% เมื่อเทียบกับเนื้อสัตว์",
        carbonKg: 1.15,
        pm25Grams: 0,
        wasteFactor: 0.15,
        baseFoodWeightKg: 1.4,
        filialPoints: 18,
        ecoPoints: 19,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
      {
        id: "fish-local",
        categoryId: "protein",
        name: "ปลากะพงนึ่งซีอิ๊วท้องถิ่นและเต้าหู้พะโล้",
        shortLabel: "ปลาท้องถิ่น-เต้าหู้",
        chineseTerm: "เหนียนเหนียนโหย่วอวี๋ (年年有餘)",
        traditionalMeaning:
          "คำว่า 'ปลา (อวี๋)' พ้องเสียงกับ 'ความอุดมสมบูรณ์ เหลือกินเหลือใช้' ส่วนเต้าหู้คือความสุขสมบูรณ์",
        modernBridge:
          "เลือกปลาจากประมงพื้นบ้านใกล้บ้าน ลดการขนส่งข้ามทวีป และย่อยง่าย ทานหมดทั้งครอบครัว",
        ecoNote: "คาร์บอนต่ำกว่าเนื้อสัตว์ใหญ่ 70% และสนับสนุนชุมชนท้องถิ่น",
        carbonKg: 1.9,
        pm25Grams: 0,
        wasteFactor: 0.2,
        baseFoodWeightKg: 1.5,
        filialPoints: 19,
        ecoPoints: 16,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
    ],
  },
  {
    id: "fruit",
    title: "ผลไม้มงคล",
    subtitle: "โชคลาภและความโชคดี",
    slotPositionLabel: "พานผลไม้",
    options: [
      {
        id: "fruit-imported",
        categoryId: "fruit",
        name: "ส้มและแอปเปิลนำเข้าห่อโฟม",
        shortLabel: "ผลไม้นำเข้า",
        chineseTerm: "ไต้กิกนำเข้า (大吉)",
        traditionalMeaning:
          "ส้มสีทองอร่ามสื่อถึงความโชคดีและเงินทอง แอปเปิลสื่อถึงความสงบสุขตลอดปี",
        modernBridge:
          "ความหมายเป็นมงคลมาก แต่การขนส่งทางอากาศ/เรือห้องเย็นและตาข่ายโฟมสร้างคาร์บอนและขยะบรรจุภัณฑ์สูง",
        ecoNote: "มี Food Miles สูงและขยะตาข่ายโฟมย่อยสลายยาก",
        carbonKg: 2.4,
        pm25Grams: 0,
        wasteFactor: 0.35,
        baseFoodWeightKg: 1.8,
        filialPoints: 19,
        ecoPoints: 5,
        isEcoChoice: false,
        scalesWithPortion: true,
      },
      {
        id: "fruit-local-orange",
        categoryId: "fruit",
        name: "ส้มเขียวหวานและกล้วยหอมสวนไทย",
        shortLabel: "ส้ม-กล้วยสวนไทย",
        chineseTerm: "ไต้กิก-เฮงเจีย (大吉香蕉)",
        traditionalMeaning:
          "ส้ม = ความโชคดีมหาศาล, กล้วยหอม = กวักโชคลาภและมีลูกหลานสืบสกุลเต็มบ้าน",
        modernBridge:
          "ใช้ผลไม้ฤดูกาลในประเทศที่สดใหม่กว่าเดิม แถมใส่ตะกร้าสานใช้ซ้ำ ไร้โฟมและถุงพลาสติก",
        ecoNote: "ลดคาร์บอนจากการขนส่งได้กว่า 80% ไร้ขยะพลาสติก",
        carbonKg: 0.45,
        pm25Grams: 0,
        wasteFactor: 0.1,
        baseFoodWeightKg: 1.4,
        filialPoints: 19,
        ecoPoints: 19,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
      {
        id: "fruit-ugly-produce",
        categoryId: "fruit",
        name: "ผลไม้มงคลคัดเกรดชุมชน (ลดขยะสวน)",
        shortLabel: "ผลไม้ช่วยเกษตรกร",
        chineseTerm: "ผลไม้อุดมทรัพย์ (惜福果)",
        traditionalMeaning:
          "ความกตัญญูต่อบรรพบุรุษคู่กับความกตัญญูต่อผืนดินและเกษตรกรผู้ปลูก",
        modernBridge:
          "เลือกผลไม้ที่ผิวมีตำหนิเล็กน้อยแต่รสชาติหวานอร่อย ช่วยลด Food Waste ที่ถูกคัดทิ้งจากสวนได้โดยตรง",
        ecoNote: "ลดขยะอาหารตั้งแต่ต้นทางและช่วยเกษตรกรไทย",
        carbonKg: 0.3,
        pm25Grams: 0,
        wasteFactor: 0.05,
        baseFoodWeightKg: 1.3,
        filialPoints: 17,
        ecoPoints: 20,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
    ],
  },
  {
    id: "sweets",
    title: "ขนมมงคลและชา",
    subtitle: "ความราบรื่นและกลมเกลียว",
    slotPositionLabel: "ชุดน้ำชา-ของหวาน",
    options: [
      {
        id: "sweets-excess",
        categoryId: "sweets",
        name: "ขนมเข่งห่อพลาสติกและน้ำอัดลมขวด",
        shortLabel: "ขนมชุดพลาสติก",
        chineseTerm: "เหนียนเกา (年糕)",
        traditionalMeaning:
          "ขนมเข่ง (เหนียนเกา) หมายถึงความเจริญก้าวหน้าสูงขึ้นทุกปีและชีวิตที่ราบรื่นหวานชื่น",
        modernBridge:
          "สะดวกซื้อแต่ห่อพลาสติกหลายชั้น และน้ำอัดลมขวดพลาสติกมักเปิดไหว้แล้วดื่มไม่หมด กลายเป็นขยะเหลือทิ้ง",
        ecoNote: "เกิดขยะพลาสติกใช้ครั้งเดียวทิ้งและน้ำตาลส่วนเกินเหลือทิ้ง",
        carbonKg: 1.8,
        pm25Grams: 0,
        wasteFactor: 0.5,
        baseFoodWeightKg: 1.5,
        filialPoints: 18,
        ecoPoints: 5,
        isEcoChoice: false,
        scalesWithPortion: true,
      },
      {
        id: "sweets-banana-leaf",
        categoryId: "sweets",
        name: "ขนมเข่งห่อใบตองทำเองและชาอู่หลงชงกา",
        shortLabel: "ขนมใบตอง-ชงกา",
        chineseTerm: "ชาอู่หลงและเหนียนเกาใบตอง",
        traditionalMeaning:
          "การทำขนมและชงชาด้วยมือสะท้อนความตั้งใจจริงและความสามัคคีในครอบครัว",
        modernBridge:
          "ใบตองย่อยสลายเป็นปุ๋ยหมักได้ 100% และการชงชาในกาช่วยตัดขยะขวดพลาสติกและกระป๋องได้อย่างสิ้นเชิง",
        ecoNote: "ย่อยสลายธรรมชาติ 100% ไร้ขยะบรรจุภัณฑ์",
        carbonKg: 0.4,
        pm25Grams: 0,
        wasteFactor: 0.1,
        baseFoodWeightKg: 1.0,
        filialPoints: 20,
        ecoPoints: 19,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
      {
        id: "sweets-oat-dumpling",
        categoryId: "sweets",
        name: "บัวลอยธัญพืชโฮมเมดและชาเก๊กฮวย",
        shortLabel: "บัวลอย-ชาเก๊กฮวย",
        chineseTerm: "ทังหยวน (湯圓)",
        traditionalMeaning:
          "เม็ดบัวลอยทรงกลมหมายถึงครอบครัวที่อยู่กันพร้อมหน้า กลมเกลียว และสุขภาพแข็งแรง",
        modernBridge:
          "ใช้วัตถุดิบธัญพืชพื้นบ้าน หวานน้อย ดีต่อสุขภาพผู้สูงอายุที่ยังอยู่ร่วมโต๊ะ และอร่อยจนไม่เหลือทิ้ง",
        ecoNote: "วัตถุดิบท้องถิ่นคาร์บอนต่ำและทานหมดเกลี้ยงชาม",
        carbonKg: 0.35,
        pm25Grams: 0,
        wasteFactor: 0.05,
        baseFoodWeightKg: 0.9,
        filialPoints: 18,
        ecoPoints: 20,
        isEcoChoice: true,
        scalesWithPortion: true,
      },
    ],
  },
  {
    id: "incense",
    title: "ธูปและเทียน",
    subtitle: "สื่อสารและแสงสว่างนำทาง",
    slotPositionLabel: "กระถางธูปหน้าโต๊ะ",
    options: [
      {
        id: "incense-traditional",
        categoryId: "incense",
        name: "ธูปก้านยาว 9 ดอก + เทียนพาราฟิน",
        shortLabel: "ธูปใหญ่-เทียนไข",
        chineseTerm: "เซียงจู๋ (香燭)",
        traditionalMeaning:
          "ควันธูปเป็นสะพานเชื่อมจิตใจถึงบรรพบุรุษ ส่วนแสงเทียนคือปัญญาที่ส่องสว่าง",
        modernBridge:
          "ธูปกำใหญ่และเทียนพาราฟินจากปิโตรเคมีปล่อยฝุ่น PM 2.5 และสารระเหยที่เป็นอันตรายต่อทางเดินหายใจ",
        ecoNote: "ก่อฝุ่น PM 2.5 สูงถึง 5.8 กรัมต่อพิธีในพื้นที่ปิด",
        carbonKg: 1.2,
        pm25Grams: 5.8,
        wasteFactor: 0.3,
        baseFoodWeightKg: 0,
        filialPoints: 20,
        ecoPoints: 3,
        isEcoChoice: false,
        scalesWithPortion: false,
      },
      {
        id: "incense-short",
        categoryId: "incense",
        name: "ธูปสั้นไร้ควันสมุนไพร + เทียนถั่วเหลือง",
        shortLabel: "ธูปสั้นไร้ควัน",
        chineseTerm: "ธูปหอมสะอาด (清香)",
        traditionalMeaning:
          "ใช้ธูป 3 ดอกแทนความนอบน้อมต่อ ฟ้า ดิน และบรรพบุรุษ กลิ่นสมุนไพรบริสุทธิ์",
        modernBridge:
          "ลดระยะเวลาการเผาไหม้และลดควันได้กว่า 85% ด้วยเทียนไขถั่วเหลืองธรรมชาติ รักษาทั้งพิธีกรรมและปอดของทุกคน",
        ecoNote: "ลดฝุ่น PM 2.5 ลง 84% และปราศจากควันพาราฟิน",
        carbonKg: 0.35,
        pm25Grams: 0.9,
        wasteFactor: 0.08,
        baseFoodWeightKg: 0,
        filialPoints: 19,
        ecoPoints: 16,
        isEcoChoice: true,
        scalesWithPortion: false,
      },
      {
        id: "incense-led",
        categoryId: "incense",
        name: "ธูปเทียนไฟฟ้าแสงอบอุ่น 4.0",
        shortLabel: "ธูปเทียนไฟฟ้า",
        chineseTerm: "แสงสว่างไร้ควัน (無煙光明)",
        traditionalMeaning:
          "ความตั้งใจอันบริสุทธิ์และการระลึกถึงบรรพบุรุษด้วยแสงสว่างที่ยั่งยืน ปลอดภัยไร้ไฟไหม้",
        modernBridge:
          "เหมาะกับบ้านยุค 4.0 และคอนโดมิเนียม ลดฝุ่น PM 2.5 เป็นศูนย์อย่างแท้จริง ใช้วนซ้ำได้หลายสิบปี",
        ecoNote: "PM 2.5 = 0 กรัม ปลอดภัยต่อเด็กและผู้สูงอายุ 100%",
        carbonKg: 0.05,
        pm25Grams: 0,
        wasteFactor: 0,
        baseFoodWeightKg: 0,
        filialPoints: 17,
        ecoPoints: 20,
        isEcoChoice: true,
        scalesWithPortion: false,
      },
    ],
  },
  {
    id: "jossPaper",
    title: "กระดาษเงินกระดาษทอง",
    subtitle: "ส่งต่อความมั่งคั่งและบุญกุศล",
    slotPositionLabel: "พานกระดาษมงคล",
    options: [
      {
        id: "paper-burn",
        categoryId: "jossPaper",
        name: "เผากระดาษเงินกระดาษทองชุดใหญ่",
        shortLabel: "เผากระดาษชุดใหญ่",
        chineseTerm: "จินจื่อ (金紙)",
        traditionalMeaning:
          "ความเชื่อในการส่งเสบียง ทรัพย์สิน และเครื่องใช้ให้บรรพบุรุษในอีกภพภูมิ",
        modernBridge:
          "การเผากระดาษเคลือบฟอยล์และหมึกพิมพ์จำนวนมากสร้างฝุ่น PM 2.5 มหาศาล โลหะหนัก และเพิ่มความร้อนให้เมือง",
        ecoNote: "ตัวการหลักของฝุ่น PM 2.5 (8.4 กรัม) และคาร์บอนสูง",
        carbonKg: 5.9,
        pm25Grams: 8.4,
        wasteFactor: 0.8,
        baseFoodWeightKg: 0,
        filialPoints: 20,
        ecoPoints: 2,
        isEcoChoice: false,
        scalesWithPortion: false,
      },
      {
        id: "paper-seed",
        categoryId: "jossPaper",
        name: "กระดาษมงคลฝังเมล็ดพันธุ์ (นำไปปลูกต่อ)",
        shortLabel: "กระดาษปลูกต้นไม้",
        chineseTerm: "กระดาษงอกงาม (生機金紙)",
        traditionalMeaning:
          "ยังคงรูปทรงตั๋วเงินทองและคำอวยพรบนโต๊ะไหว้ แต่เปลี่ยนจากการเผาเป็นการ 'ปลูกชีวิตใหม่' ให้เติบโต",
        modernBridge:
          "หลังจบพิธีนำกระดาษลงกระถางรดน้ำ งอกเป็นต้นไม้หรือสมุนไพรในบ้าน สร้างความร่มเย็นแทนฝุ่นควัน",
        ecoNote: "PM 2.5 = 0 กรัม และเกิดพื้นที่สีเขียวเพิ่มในบ้าน",
        carbonKg: 0.25,
        pm25Grams: 0,
        wasteFactor: 0,
        baseFoodWeightKg: 0,
        filialPoints: 18,
        ecoPoints: 19,
        isEcoChoice: true,
        scalesWithPortion: false,
      },
      {
        id: "paper-digital",
        categoryId: "jossPaper",
        name: "อั่งเปาดิจิทัล & กองทุนปลูกป่า",
        shortLabel: "อั่งเปาดิจิทัล",
        chineseTerm: "บุญสีเขียว 4.0 (綠福紅包)",
        traditionalMeaning:
          "เปลี่ยนงบซื้อกระดาษเผาเป็นมหากุศลช่วยโลกและมอบอั่งเปาดิจิทัลให้ลูกหลานในนามบรรพบุรุษ",
        modernBridge:
          "ไร้ฝุ่นควัน 100% แถมต้นไม้ที่ปลูกช่วยดูดซับคาร์บอนกลับคืนให้โลกในระยะยาว (Carbon Negative)",
        ecoNote: "PM 2.5 = 0 กรัม และช่วยดูดซับคาร์บอนสุทธิ -0.50 kg",
        carbonKg: -0.5,
        pm25Grams: 0,
        wasteFactor: 0,
        baseFoodWeightKg: 0,
        filialPoints: 18,
        ecoPoints: 20,
        isEcoChoice: true,
        scalesWithPortion: false,
      },
    ],
  },
];

export const ALL_OFFERINGS: OfferingOption[] = OFFERING_CATEGORIES.flatMap((c) => c.options);

export function getOfferingById(optionId: string): OfferingOption | undefined {
  return ALL_OFFERINGS.find((o) => o.id === optionId);
}

export const DEFAULT_PLACED_ITEMS: PlacedTableItem[] = [
  { uid: "init-fruit", optionId: "fruit-local-orange", categoryId: "fruit", xPercent: 20, yPercent: 34 },
  { uid: "init-protein", optionId: "chicken-plant", categoryId: "protein", xPercent: 50, yPercent: 48 },
  { uid: "init-sweets", optionId: "sweets-banana-leaf", categoryId: "sweets", xPercent: 80, yPercent: 36 },
];

export interface BanquetMetrics {
  totalCarbonKg: number;
  carbonSavedKg: number;
  carbonSavedPercent: number;
  totalPm25Grams: number;
  pm25SavedGrams: number;
  pm25SavedPercent: number;
  totalFoodWeightKg: number;
  idealFoodWeightKg: number;
  estimatedWasteKg: number;
  wasteSavedKg: number;
  wasteSavedPercent: number;
  filialBalance: number;
  ecoBalance: number;
  overallHarmony: number;
  treesEquivalent: number;
  drivingKmAvoided: number;
  categoriesCovered: number;
  itemCount: number;
}

export function calculateTableMetrics(
  placedItems: PlacedTableItem[],
  householdSize: number,
  portionMultiplier: number
): BanquetMetrics {
  const householdFactor = householdSize / 4;
  const baselineCarbon = TRADITIONAL_BASELINE.carbonKg * (0.65 + 0.35 * householdFactor);
  const baselinePm25 = TRADITIONAL_BASELINE.pm25Grams;
  const baselineWaste = TRADITIONAL_BASELINE.foodWasteKg * householdFactor;
  const idealFoodWeightKg = Number((4.5 * householdFactor).toFixed(2));

  if (placedItems.length === 0) {
    return {
      totalCarbonKg: 0,
      carbonSavedKg: Number(baselineCarbon.toFixed(2)),
      carbonSavedPercent: 100,
      totalPm25Grams: 0,
      pm25SavedGrams: baselinePm25,
      pm25SavedPercent: 100,
      totalFoodWeightKg: 0,
      idealFoodWeightKg,
      estimatedWasteKg: 0,
      wasteSavedKg: Number(baselineWaste.toFixed(2)),
      wasteSavedPercent: 100,
      filialBalance: 0,
      ecoBalance: 100,
      overallHarmony: 45,
      treesEquivalent: Number((baselineCarbon / 9.5).toFixed(1)),
      drivingKmAvoided: Math.round(baselineCarbon * 4.5),
      categoriesCovered: 0,
      itemCount: 0,
    };
  }

  let totalCarbonKg = 0;
  let totalPm25Grams = 0;
  let totalFoodWeightKg = 0;
  let estimatedWasteKg = 0;

  // Track best filial & average eco across covered categories
  const coveredCats = new Set<OfferingCategoryId>();
  let filialSum = 0;
  let ecoSum = 0;

  for (const placed of placedItems) {
    const item = getOfferingById(placed.optionId);
    if (!item) continue;
    coveredCats.add(item.categoryId);

    if (item.scalesWithPortion) {
      const scale = householdFactor * portionMultiplier;
      totalCarbonKg += item.carbonKg * scale;
      const itemWeight = item.baseFoodWeightKg * scale;
      totalFoodWeightKg += itemWeight;

      const excessRatio = Math.max(0, portionMultiplier - 1.0);
      const itemWaste = itemWeight * (item.wasteFactor * 0.35 + excessRatio * 0.72);
      estimatedWasteKg += itemWaste;
    } else {
      totalCarbonKg += item.carbonKg;
      totalPm25Grams += item.pm25Grams;
    }

    filialSum += item.filialPoints;
    ecoSum += item.ecoPoints;
  }

  // Extra food dishes beyond 4 food items adds over-ordering food waste risk
  const foodItemCount = placedItems.filter((p) => getOfferingById(p.optionId)?.scalesWithPortion).length;
  if (foodItemCount > 3) {
    estimatedWasteKg += (foodItemCount - 3) * 0.45 * householdFactor;
  }

  const categoriesCovered = coveredCats.size;
  const avgFilialPerItem = filialSum / placedItems.length; // up to 20
  const avgEcoPerItem = ecoSum / placedItems.length; // up to 20

  // Filial score rewards having all 5 traditional categories represented + good portion
  const coveragePoints = categoriesCovered * 14; // up to 70
  const itemRespectPoints = Math.round((avgFilialPerItem / 20) * 30); // up to 30
  let portionFilialPenalty = 0;
  if (portionMultiplier < 0.85) {
    portionFilialPenalty = Math.round((0.85 - portionMultiplier) * 50);
  }
  const filialBalance = Math.max(
    0,
    Math.min(100, coveragePoints + itemRespectPoints - portionFilialPenalty)
  );

  let portionEcoAdjust = 0;
  if (portionMultiplier >= 0.85 && portionMultiplier <= 1.1) {
    portionEcoAdjust = 8;
  } else if (portionMultiplier > 1.2) {
    portionEcoAdjust = -Math.round((portionMultiplier - 1.2) * 32);
  }
  if (foodItemCount > 4) {
    portionEcoAdjust -= (foodItemCount - 4) * 8;
  }

  const ecoBalance = Math.max(
    0,
    Math.min(100, Math.round((avgEcoPerItem / 20) * 92) + portionEcoAdjust)
  );

  const overallHarmony = Math.round(filialBalance * 0.48 + ecoBalance * 0.52);

  const clampedCarbon = Math.max(-1.0, Number(totalCarbonKg.toFixed(2)));
  const carbonSavedKg = Math.max(0, Number((baselineCarbon - clampedCarbon).toFixed(2)));
  const carbonSavedPercent = Math.max(
    0,
    Math.min(105, Math.round((carbonSavedKg / baselineCarbon) * 100))
  );

  const clampedPm25 = Math.max(0, Number(totalPm25Grams.toFixed(1)));
  const pm25SavedGrams = Math.max(0, Number((baselinePm25 - clampedPm25).toFixed(1)));
  const pm25SavedPercent = Math.max(
    0,
    Math.min(100, Math.round((pm25SavedGrams / baselinePm25) * 100))
  );

  const clampedWaste = Math.max(0, Number(estimatedWasteKg.toFixed(2)));
  const wasteSavedKg = Math.max(0, Number((baselineWaste - clampedWaste).toFixed(2)));
  const wasteSavedPercent = Math.max(
    0,
    Math.min(100, Math.round((wasteSavedKg / baselineWaste) * 100))
  );

  const treesEquivalent = Number((carbonSavedKg / 9.5).toFixed(1));
  const drivingKmAvoided = Math.round(carbonSavedKg * 4.5);

  return {
    totalCarbonKg: clampedCarbon,
    carbonSavedKg,
    carbonSavedPercent,
    totalPm25Grams: clampedPm25,
    pm25SavedGrams,
    pm25SavedPercent,
    totalFoodWeightKg: Number(totalFoodWeightKg.toFixed(2)),
    idealFoodWeightKg,
    estimatedWasteKg: clampedWaste,
    wasteSavedKg,
    wasteSavedPercent,
    filialBalance,
    ecoBalance,
    overallHarmony,
    treesEquivalent,
    drivingKmAvoided,
    categoriesCovered,
    itemCount: placedItems.length,
  };
}
