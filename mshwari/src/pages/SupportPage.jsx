import { api } from "../api";
import Resource from "../components/organisms/Resource";

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Resource title="الشكاوى والدعم" name="complaints" load={api.getComplaints} view={(c) => `${c.subject} — ${c.status}`}
        create={(b) => api.createComplaint(b)} createFields={[["subject", "عنوان الشكوى"], ["details", "التفاصيل"]]} details={(c) => api.getComplaint(c.id)} />
    </div>
  );
}
