import { Car, Clock, PackageCheck, ShoppingBasket } from "lucide-react";

export const SERVICES = [
  { id: "car-wash", label: "غسيل سيارة", desc: "تنظيف كامل أمام منزلك أو عملك", icon: Car },
  { id: "shopping", label: "تسوق وتبضع", desc: "شراء المستلزمات والاحتياجات اليومية", icon: ShoppingBasket },
  { id: "delivery", label: "مشوار خاص", desc: "تنقل ومشاوير خاصة داخل المدينة", icon: PackageCheck },
  { id: "queue", label: "حجز دور", desc: "نحجز دورك وننتظر بدلاً عنك", icon: Clock },
];

export const HOW_IT_WORKS = [
  { title: "حدد عنوان التنفيذ", desc: "اكتب تفاصيل المهمة وأرفق الصور عند الحاجة" },
  { title: "تابع حالة الطلب", desc: "تابع مراحل التنفيذ وتواصل عبر المحادثة النصية" },
  { title: "استلم الفاتورة وادفع بأمان", desc: "تأكيد صورة الفاتورة والدفع بعد الإنجاز" },
];

export const fmt = (n) => `${Number(n || 0).toLocaleString("en-US")} ل.س`;

export const fullName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ");
export const initialsOf = (u) => [u?.firstName, u?.lastName].filter(Boolean).map((x) => x[0]).join(" ");
