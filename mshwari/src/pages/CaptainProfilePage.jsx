import { useState } from "react";
import Avatar from "../components/atoms/Avatar";
import Badge from "../components/atoms/Badge";
import Button from "../components/atoms/Button";
import { Select } from "../components/atoms/Input";
import FormField from "../components/molecules/FormField";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { SERVICES, fullName, initialsOf } from "../constants";
import { useCaptainProfile, useUpdateCaptainSettings, useOrderHistory, useServiceCatalog } from "../hooks/queries";
import { cx, listItem, okText, splitSide, stack, sub } from "../styles";

function Settings({ profile }) {
  const { data: catalog = SERVICES } = useServiceCatalog();
  const [services, setServices] = useState(profile.services);
  const [avgArrival, setAvgArrival] = useState(profile.avgArrival);
  const [vehicleType, setVehicleType] = useState(profile.vehicleType || "سيارة");
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || "");
  const [plateNumber, setPlateNumber] = useState(profile.plateNumber || "");
  const [available, setAvailable] = useState(profile.available ?? true);
  const [shamCashAccount, setShamCashAccount] = useState(profile.shamCashAccount || "");
  const [identityDocumentUrl, setIdentityDocumentUrl] = useState(/^data:/.test(profile.identityDocumentUrl || "") ? "" : (profile.identityDocumentUrl || ""));
  const [identityImage, setIdentityImage] = useState(profile.docs?.find(d=>d.id==="identity")?.image || "");
  const [licenseImage, setLicenseImage] = useState(profile.docs?.find(d=>d.id==="license")?.image || "");
  const [docError, setDocError] = useState("");
  // تصغير الصورة قبل حفظها (أقصى 1000px، JPEG) حتى لا تتجاوز مساحة التخزين.
  const readImage = (file, setter) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 8*1024*1024) { setDocError("اختاري صورة فقط وبحجم لا يتجاوز 8MB."); return; }
    setDocError("");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        setter(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => setDocError("تعذر قراءة الصورة.");
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };
  const save = useUpdateCaptainSettings();
  const toggle = (id) => setServices((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <Card>
      <Card.Title>إعدادات الخدمات ووقت الوصول</Card.Title>
      <Card.Body className={stack}>
        <FormField label="الخدمات التي أجيدها وأستقبل طلباتها">
          <div className="flex flex-wrap gap-2">
            {catalog.map((s) => {
              const on = services.includes(s.id);
              return (
                <button key={s.id} type="button" onClick={() => toggle(s.id)}
                  className={cx("rounded-full border-[1.5px] px-3.5 py-1.5 text-[13px] font-bold", on ? "border-primary bg-primary text-white" : "border-line bg-mist")}>
                  {on && "✓ "}{s.label}
                </button>
              );
            })}
          </div>
        </FormField>
        <FormField label="متوسط وقت الوصول للعميل داخل المدينة">
          <Select value={avgArrival} onChange={(e) => setAvgArrival(e.target.value)}>
            <option value="5-10">خلال 5 - 10 دقائق من قبول الطلب</option>
            <option value="10-15">خلال 10 - 15 دقيقة من قبول الطلب</option>
            <option value="15-25">خلال 15 - 25 دقيقة من قبول الطلب</option>
          </Select>
        </FormField>
        <FormField label="نوع المركبة"><Select value={vehicleType} onChange={e=>setVehicleType(e.target.value)}><option>سيارة</option><option>دراجة نارية</option></Select></FormField>
        <FormField label="موديل المركبة"><input className="w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm" value={vehicleModel} onChange={e=>setVehicleModel(e.target.value)} placeholder="مثال: Kia Rio 2022"/></FormField>
        <FormField label="رقم اللوحة"><input className="w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm" value={plateNumber} onChange={e=>setPlateNumber(e.target.value)} placeholder="رقم اللوحة"/></FormField>
        <FormField label="حساب شام كاش لاستلام المدفوعات"><input className="w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm" value={shamCashAccount} onChange={e=>setShamCashAccount(e.target.value)} placeholder="رقم أو معرّف حساب شام كاش"/></FormField>
        <div className="grid gap-3 sm:grid-cols-2"><label className="cursor-pointer rounded-xl border border-dashed border-primary bg-soft p-3 text-sm font-bold">صورة الهوية الشخصية{identityImage && <img src={identityImage} alt="الهوية" className="mt-2 h-24 w-full rounded-lg object-cover"/>}<input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={e=>readImage(e.target.files?.[0],setIdentityImage)}/></label><label className="cursor-pointer rounded-xl border border-dashed border-primary bg-soft p-3 text-sm font-bold">صورة رخصة القيادة{licenseImage && <img src={licenseImage} alt="الرخصة" className="mt-2 h-24 w-full rounded-lg object-cover"/>}<input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={e=>readImage(e.target.files?.[0],setLicenseImage)}/></label></div>{docError && <p className="text-xs text-danger">{docError}</p>}
        <label className="flex items-center justify-between rounded-xl bg-mist p-3 text-sm font-bold"><span>متاح لاستقبال الطلبات</span><input type="checkbox" checked={available} onChange={e=>setAvailable(e.target.checked)} className="size-5 accent-primary"/></label>
        {save.isSuccess && <p className={okText}>تم حفظ التعديلات ✓</p>}
        <Button block disabled={save.isPending} onClick={() => save.mutate({ services, avgArrival, vehicleType, vehicleModel, plateNumber, available, identityImage, licenseImage, shamCashAccount, identityDocumentUrl })}>
          {save.isPending ? "جارٍ الحفظ..." : "حفظ التعديلات وتفعيل استقبال الطلبات"}
        </Button>
      </Card.Body>
    </Card>
  );
}

export default function CaptainProfilePage() {
  const query = useCaptainProfile();
  const history = useOrderHistory();
  return (
    <QueryBoundary query={query} height={420}>
      {(p) => (
        <div className={splitSide}>
          <div className={stack}>
            <Card className="text-center">
              <Card.Body className={stack}>
                <div className="flex justify-center"><Avatar initials={initialsOf(p)} size={72} tone="primary" /></div>
                <h3 className="text-lg font-bold">{fullName(p)}</h3>
                {p.verified && <div className="flex justify-center"><Badge tone="accent">هوية موثّقة بالكامل</Badge></div>}
              </Card.Body>
            </Card>
            <Card>
              <Card.Title>وثائق التحقق والأمان</Card.Title>
              <Card.Body className="flex flex-col gap-2.5">
                {p.docs.map((d) => <div key={d.id} className={listItem}><b className="block text-[14.5px]">{d.title}</b><small className="block text-[12.5px] text-green-700">{d.status}{d.image && <img src={d.image} alt={d.title} className="mt-2 h-20 w-28 rounded-lg object-cover"/>}</small></div>)}
                <div className={listItem}><b className="block text-[14.5px]">تقييم العملاء: ★ {p.rating} / 5.0</b><small className={sub}>إجمالي المهام المكتملة: {p.trips} مشوار</small></div>
              </Card.Body>
            </Card>
          </div>
          <div className={stack}>
            <Settings profile={p} />
            <Card>
              <Card.Title>سجل الرحلات السابقة</Card.Title>
              <Card.Body className="flex flex-col gap-2.5">
                <QueryBoundary query={history} height={100}>
                  {(list) => list.length ? list.map((trip) => <div key={trip.id} className={listItem}><b className="block text-sm">{trip.title}</b><small className={sub}>{trip.meta}</small></div>) : <p className={`${sub} py-5 text-center`}>لا توجد رحلات سابقة.</p>}
                </QueryBoundary>
              </Card.Body>
            </Card>
          </div>
        </div>
      )}
    </QueryBoundary>
  );
}
