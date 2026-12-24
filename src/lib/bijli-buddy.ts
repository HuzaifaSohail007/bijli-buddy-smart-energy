export type AppLanguage = "en" | "ur";
export type AppMode = "household" | "business";

export interface Appliance {
  id: string;
  name: string;
  category: string;
  wattage: number;
  quantity: number;
  dailyHours: number;
  monthlyDays: number;
}

export interface OutageSchedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  note: string;
}

export interface DemoData {
  appliances: Appliance[];
  tariff: number;
  mode: AppMode;
  language: AppLanguage;
  city: string;
  area: string;
  provider: string;
  schedules: OutageSchedule[];
  notifications: {
    billReminder: boolean;
    highUsage: boolean;
    outageReminder: boolean;
    recommendations: boolean;
  };
}

export const initialDemoData: DemoData = {
  appliances: [
    { id: "ac-1", name: "Inverter air conditioner", category: "Cooling", wattage: 1500, quantity: 1, dailyHours: 8, monthlyDays: 30 },
    { id: "fridge-1", name: "Refrigerator", category: "Kitchen", wattage: 180, quantity: 1, dailyHours: 12, monthlyDays: 30 },
    { id: "fans-1", name: "Ceiling fans", category: "Cooling", wattage: 75, quantity: 3, dailyHours: 10, monthlyDays: 30 },
    { id: "wash-1", name: "Washing machine", category: "Laundry", wattage: 500, quantity: 1, dailyHours: 0.8, monthlyDays: 8 },
    { id: "tv-1", name: "LED television", category: "Entertainment", wattage: 100, quantity: 1, dailyHours: 5, monthlyDays: 30 },
    { id: "pump-1", name: "Water pump", category: "Utilities", wattage: 750, quantity: 1, dailyHours: 0.5, monthlyDays: 20 },
    { id: "lights-1", name: "LED lights", category: "Lighting", wattage: 12, quantity: 8, dailyHours: 6, monthlyDays: 30 },
    { id: "pc-1", name: "Desktop computer", category: "Office", wattage: 180, quantity: 1, dailyHours: 6, monthlyDays: 26 },
  ],
  tariff: 65,
  mode: "household",
  language: "en",
  city: "Karachi",
  area: "Gulshan-e-Iqbal",
  provider: "K-Electric",
  schedules: [],
  notifications: { billReminder: true, highUsage: true, outageReminder: true, recommendations: true },
};

export function getMonthlyUnits(appliance: Pick<Appliance, "wattage" | "quantity" | "dailyHours" | "monthlyDays">): number {
  return (appliance.wattage * appliance.quantity * appliance.dailyHours * appliance.monthlyDays) / 1000;
}

export function getDailyUnits(appliance: Pick<Appliance, "wattage" | "quantity" | "dailyHours">): number {
  return (appliance.wattage * appliance.quantity * appliance.dailyHours) / 1000;
}

export function getApplianceCost(appliance: Pick<Appliance, "wattage" | "quantity" | "dailyHours" | "monthlyDays">, tariff: number): number {
  return getMonthlyUnits(appliance) * tariff;
}

export function getTotalUnits(appliances: Appliance[]): number {
  return appliances.reduce((total, appliance) => total + getMonthlyUnits(appliance), 0);
}

export function formatPKR(value: number, compact = false): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatUnits(value: number): string {
  return `${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 1 }).format(value)} kWh`;
}

export function parseDemoData(value: unknown): DemoData | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Partial<DemoData>;
  const appliances = Array.isArray(source.appliances)
    ? source.appliances.filter((item): item is Appliance => {
        if (!item || typeof item !== "object") return false;
        const appliance = item as Appliance;
        return typeof appliance.id === "string" && typeof appliance.name === "string" &&
          typeof appliance.category === "string" && [appliance.wattage, appliance.quantity, appliance.dailyHours, appliance.monthlyDays].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
      })
    : initialDemoData.appliances;
  const schedules = Array.isArray(source.schedules)
    ? source.schedules.filter((item): item is OutageSchedule => Boolean(item && typeof item === "object" && typeof (item as OutageSchedule).id === "string" && typeof (item as OutageSchedule).day === "string" && typeof (item as OutageSchedule).startTime === "string" && typeof (item as OutageSchedule).endTime === "string" && typeof (item as OutageSchedule).note === "string"))
    : [];
  const notificationSource = source.notifications;
  return {
    ...initialDemoData,
    appliances,
    schedules,
    tariff: typeof source.tariff === "number" && Number.isFinite(source.tariff) && source.tariff > 0 ? source.tariff : initialDemoData.tariff,
    mode: source.mode === "business" ? "business" : "household",
    language: source.language === "ur" ? "ur" : "en",
    city: typeof source.city === "string" ? source.city : initialDemoData.city,
    area: typeof source.area === "string" ? source.area : initialDemoData.area,
    provider: typeof source.provider === "string" ? source.provider : initialDemoData.provider,
    notifications: {
      billReminder: notificationSource?.billReminder ?? true,
      highUsage: notificationSource?.highUsage ?? true,
      outageReminder: notificationSource?.outageReminder ?? true,
      recommendations: notificationSource?.recommendations ?? true,
    },
  };
}

export const monthlyHistory = [
  { month: "Jan", units: 492, previous: 525, bill: 31980 },
  { month: "Feb", units: 438, previous: 470, bill: 28470 },
  { month: "Mar", units: 476, previous: 488, bill: 30940 },
  { month: "Apr", units: 528, previous: 556, bill: 34320 },
  { month: "May", units: 612, previous: 640, bill: 39780 },
  { month: "Jun", units: 586, previous: 624, bill: 38090 },
];

const translations: Record<string, { en: string; ur: string }> = {
  dashboard: { en: "Dashboard", ur: "ڈیش بورڈ" },
  business: { en: "Business mode", ur: "کاروباری موڈ" },
  calculator: { en: "Bill calculator", ur: "بل کیلکولیٹر" },
  appliances: { en: "Appliance tracker", ur: "آلات کا ریکارڈ" },
  loadShedding: { en: "Load-shedding", ur: "لوڈشیڈنگ" },
  billReader: { en: "Bill reader", ur: "بل ریڈر" },
  assistant: { en: "AI assistant", ur: "اے آئی اسسٹنٹ" },
  reports: { en: "Reports & analytics", ur: "رپورٹس اور تجزیہ" },
  notifications: { en: "Notifications", ur: "اطلاعات" },
  settings: { en: "Settings", ur: "ترتیبات" },
  overview: { en: "Overview", ur: "جائزہ" },
  manage: { en: "Manage energy", ur: "توانائی کا انتظام" },
  insights: { en: "Insights", ur: "تجزیات" },
  hello: { en: "Good morning", ur: "صبح بخیر" },
  dashboardTitle: { en: "Your energy at a glance", ur: "آپ کی توانائی کا ایک نظر میں جائزہ" },
  dashboardSubtitle: { en: "A clearer picture of your electricity, spending, and savings this month.", ur: "اس مہینے کی بجلی، اخراجات اور بچت کی واضح تصویر۔" },
  monthlyBill: { en: "Estimated monthly bill", ur: "ماہانہ تخمینی بل" },
  unitsThisMonth: { en: "Units this month", ur: "اس ماہ کے یونٹس" },
  dailyAverage: { en: "Daily average", ur: "روزانہ اوسط" },
  activeAppliances: { en: "Tracked appliances", ur: "درج آلات" },
  energyTrend: { en: "Energy consumption", ur: "توانائی کا استعمال" },
  energyTrendSub: { en: "Monthly usage compared with last month", ur: "گزشتہ ماہ کے مقابلے میں ماہانہ استعمال" },
  applianceBreakdown: { en: "Appliance breakdown", ur: "آلات کے لحاظ سے استعمال" },
  recommendations: { en: "Energy-saving tip", ur: "توانائی بچانے کا مشورہ" },
  recentActivity: { en: "Recent activity", ur: "حالیہ سرگرمی" },
  viewReport: { en: "View report", ur: "رپورٹ دیکھیں" },
  addAppliance: { en: "Add appliance", ur: "آلہ شامل کریں" },
  household: { en: "Household", ur: "گھر" },
  businessMode: { en: "Business", ur: "کاروبار" },
  demoOnly: { en: "Demo only — sample data, no live utility or AI connection.", ur: "صرف ڈیمو — نمونہ ڈیٹا، بجلی کمپنی یا اے آئی سے براہ راست رابطہ نہیں۔" },
};

export function t(key: string, language: AppLanguage): string {
  const entry = translations[key];
  return entry ? entry[language] : key;
}