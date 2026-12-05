import { useNavigate } from "react-router-dom";
import { api } from "../api";
import Button from "../components/atoms/Button";
import Resource from "../components/organisms/Resource";
import { toAddress, toAddressBody } from "../api/adapters";
import { fullName } from "../constants";

const addressFields = [["label", "اسم العنوان"], ["note", "العنوان بالتفصيل"]];

export default function ClientProfilePage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate("/client/request")}>اطلب خدمة جديدة</Button>
        <Button variant="soft" onClick={() => navigate("/captain/apply")}>انضمام ككابتن</Button>
      </div>
      <Resource title="ملفي الشخصي" name="me" load={async () => [await api.getCurrentUser()]} view={(u) => `${fullName(u)} — ${u.email ?? ""} — ${u.phone ?? ""}`}
        update={(u, b) => api.updateUser({ id: u.id, ...b })} editFields={[["firstName", "الاسم"], ["lastName", "الكنية"], ["phone", "الهاتف"]]} />
      <Resource title="عناويني" name="user-addresses" load={api.getUserAddresses} view={(a) => `${a.label} — ${a.note}`}
        create={api.createUserAddress} createFields={addressFields} details={async (a) => toAddress(await api.getAddress(a.id))}
        update={(a, b) => api.updateUserAddress(a.id, { ...a, ...b })} editFields={addressFields} remove={(a) => api.deleteUserAddress(a.id)} />
    </div>
  );
}
