import { useState } from "react";
import Avatar from "../components/atoms/Avatar";
import Badge from "../components/atoms/Badge";
import Button from "../components/atoms/Button";
import { Select } from "../components/atoms/Input";
import FormField from "../components/molecules/FormField";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { fullName, initialsOf } from "../constants";
import { useCaptainProfile, useUpdateCaptainSettings, useServices } from "../hooks/queries";
import { cx, okText, splitSide, stack } from "../styles";

function Settings({ profile }) {
  const [services, setServices] = useState(profile.services);
  const [vehicleType, setVehicleType] = useState(profile.vehicleType || "سيارة");
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || "");
  const [plateNumber, setPlateNumber] = useState(profile.plateNumber || "");
  const save = useUpdateCaptainSettings();
  const catalog = useServices();
  const toggle = (id) => setServices((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <Card>
      <Card.Title>إعدادات الخدمات ووقت الوصول</Card.Title>
      <Card.Body className={stack}>
        <FormField label="الخدمات التي أجيدها وأستقبل طلباتها">
          <div className="flex flex-wrap gap-2">
            {(catalog.data || []).map((s) => {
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
        <FormField label="نوع المركبة"><Select value={vehicleType} onChange={e=>setVehicleType(e.target.value)}><option>سيارة</option><option>دراجة نارية</option><option>دراجة هوائية</option><option>مركبة نقل</option></Select></FormField>
        <FormField label="موديل المركبة"><input className="w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm" value={vehicleModel} onChange={e=>setVehicleModel(e.target.value)} placeholder="مثال: Kia Rio 2022"/></FormField>
        <FormField label="رقم اللوحة"><input className="w-full rounded-xl border border-line bg-mist px-3 py-2.5 text-sm" value={plateNumber} onChange={e=>setPlateNumber(e.target.value)} placeholder="رقم اللوحة"/></FormField>
        {save.isError && <p className="text-sm text-danger">{save.error.message}</p>}
        {save.isSuccess && <p className={okText}>تم حفظ التعديلات ✓</p>}
        <Button block disabled={save.isPending} onClick={() => save.mutate({ services, vehicleType, vehicleModel, plateNumber })}>
          {save.isPending ? "جارٍ الحفظ..." : "حفظ التعديلات"}
        </Button>
      </Card.Body>
    </Card>
  );
}

export default function CaptainProfilePage() {
  const query = useCaptainProfile();
  return (
    <QueryBoundary query={query} height={420}>
      {(p) => (
        <div className={splitSide}>
          <Card className="text-center">
            <Card.Body className={stack}>
              <div className="flex justify-center"><Avatar initials={initialsOf(p)} size={72} tone="primary" /></div>
              <h3 className="text-lg font-bold">{fullName(p)}</h3>
              {p.verified && <div className="flex justify-center"><Badge tone="accent">حساب موثّق</Badge></div>}
            </Card.Body>
          </Card>
          <Settings profile={p} />
        </div>
      )}
    </QueryBoundary>
  );
}
