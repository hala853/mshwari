import { useEffect, useState } from "react";
import { ImagePlus, X, ShoppingBag as ShoppingBagIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/atoms/Button";
import { Select, Textarea } from "../components/atoms/Input";
import FormField from "../components/molecules/FormField";
import ServicePicker from "../components/molecules/ServicePicker";
import Card from "../components/ui/Card";
import { useDraft } from "../hooks/useDraft";
import { useAuth } from "../context/AuthContext";
import { useServiceCatalog, useUserAddresses } from "../hooks/queries";
import { split, stack } from "../styles";
import { useAppearance } from "../context/AppearanceContext";

export const EMPTY_DRAFT = { type: "shopping", when: "now", details: "", attachments: [], addressId: "", newAddress: "", scheduledAt: "", paymentMethod: "CASH" };

export default function ServiceRequestPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { isArabic } = useAppearance();
  const [fileError, setFileError] = useState("");
  const [draft, setDraft] = useDraft(`mshwari:draft:${user?.id || "guest"}`, { ...EMPTY_DRAFT, type: location.state?.service || EMPTY_DRAFT.type });
  useEffect(() => {
    if (location.state?.service) setDraft((current) => ({ ...current, type: location.state.service }));
  }, [location.key]);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const catalog = useServiceCatalog();
  const addresses = useUserAddresses();
  // نوع الخدمة يجب أن يكون من قائمة الخدمات الفعلية (في الوضع الحقيقي معرّفاتها من الباك).
  useEffect(() => {
    const list = catalog.data;
    if (list?.length && !list.some((s) => String(s.id) === String(draft.type))) setDraft((d) => ({ ...d, type: list[0].id }));
  }, [catalog.data, draft.type]);
  const typeOk = !catalog.data || catalog.data.some((s) => String(s.id) === String(draft.type));
  const hasAddress = !!draft.addressId || !!draft.newAddress?.trim();
  const valid = draft.details.trim() && typeOk && hasAddress && (draft.when !== "scheduled" || !!draft.scheduledAt);
  const fieldClass = "w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm";

  const text = isArabic ? {title:"إنشاء طلب مشوار جديد",choose:"1. اختر نوع المشوار",time:"2. وقت التنفيذ",now:"فوري الآن",hour:"بعد ساعة",scheduled:"مجدول",details:"3. تفاصيل الطلب",placeholder:"اكتبي قائمة المشتريات أو تفاصيل الخدمة بالتفصيل...",images:"صور مرفقة بالطلب",imageLimit:"صور فقط، بحد أقصى 1MB للصورة",addImages:"إضافة صور",continue:"متابعة إلى مراجعة الطلب",ready:"طلبك صار جاهزاً!",readyText:"اختاري الخدمة واكتبي تفاصيلها، وسيتم إرسال الطلب للكباتن المتاحين.",pay:"اختاري طريقة الدفع في الخطوة التالية"} : {title:"Create a new trip request",choose:"1. Choose trip type",time:"2. Execution time",now:"Now",hour:"In one hour",scheduled:"Scheduled",details:"3. Request details",placeholder:"Write your shopping list or describe the service...",images:"Request photos",imageLimit:"Images only, maximum 1MB per image",addImages:"Add images",continue:"Continue to request review",ready:"Your request is ready!",readyText:"Choose the service and enter the details; it will be sent to available captains.",pay:"Choose your payment method in the next step"};

  return (
    <div className={split}>
      <Card>
        <Card.Title>{text.title}</Card.Title>
        <Card.Body className={stack}>
          <fieldset className="flex flex-col gap-1.5"><legend className="mb-1.5 text-sm font-bold">{text.choose}</legend><ServicePicker value={draft.type} onChange={(v) => set("type", v)} /></fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={text.time}>
              <Select value={draft.when} onChange={(e) => set("when", e.target.value)}>
                <option value="now">{text.now}</option>
                <option value="hour">{text.hour}</option>
                <option value="scheduled">{text.scheduled}</option>
              </Select>
            </FormField>
          </div>

          <FormField label={text.details}>
            <Textarea value={draft.details} onChange={(e) => set("details", e.target.value)} placeholder={text.placeholder} />
          </FormField>

          {draft.when === "scheduled" && <FormField label="موعد التنفيذ"><input type="datetime-local" value={draft.scheduledAt || ""} onChange={(e) => set("scheduledAt", e.target.value)} className={fieldClass} /></FormField>}
          <FormField label="عنوان التنفيذ">
            <div className="flex flex-col gap-2">
              {addresses.data?.length ? <Select value={draft.addressId || ""} onChange={(e) => set("addressId", e.target.value)}><option value="">اختر عنواناً محفوظاً</option>{addresses.data.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</Select> : null}
              {!draft.addressId && <input value={draft.newAddress || ""} onChange={(e) => set("newAddress", e.target.value)} placeholder="أو اكتب عنواناً جديداً" className={fieldClass} />}
            </div>
          </FormField>
          

          <Button variant="accent" block disabled={!valid} onClick={() => navigate("/client/payment")}>{text.continue}</Button>
        </Card.Body>
      </Card>

      <Card className="request-info-card">
        <Card.Body className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
          <div className="grid size-16 place-items-center rounded-2xl bg-[#eeeaff] text-[#6857f5] shadow-sm"><ShoppingBagIcon /></div>
          <b className="text-lg">طلبك صار جاهزاً!</b>
          <p className="max-w-xs text-sm leading-7 text-gray-500">اختاري الخدمة واكتبي تفاصيلها، وسيتم إرسال الطلب للكباتن المتاحين.</p>
          <div className="rounded-xl bg-[#f4fbdc] px-4 py-3 text-sm font-semibold text-[#566b20]">اختاري شام كاش أو الدفع النقدي في الخطوة التالية</div>
        </Card.Body>
      </Card>
    </div>
  );
}
