// يختار تلقائياً: باك حقيقي إذا VITE_API_BASE_URL مضبوط، وإلا الوضع التجريبي.
import * as demo from "./services";
import * as live from "./live";
import { USE_MOCK } from "./config";
import { SERVICES } from "../constants";
import { SERVICE_PRICES } from "./mock";

const demoExtra = { getServices: async () => SERVICES.map((s) => ({ id: s.id, label: s.label, price: SERVICE_PRICES[s.id] })) };
export const api = USE_MOCK ? { ...demo, ...demoExtra } : { ...demo, ...live };
export { USE_MOCK };
