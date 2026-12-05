import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import Button from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { errorText, okText } from "../styles";

export default function LiveSupportPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ subject: "", details: "" });
  const complaints = useQuery({ queryKey: ["complaints"], queryFn: api.getComplaints });
  const send = useMutation({ mutationFn: api.createComplaint, onSuccess: () => { setForm({ subject: "", details: "" }); qc.invalidateQueries({ queryKey: ["complaints"] }); } });
  return (
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-2">
      <Card><Card.Title>الشكاوى والدعم</Card.Title><Card.Body>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send.mutate(form); }}>
          <input required className="auth-input" placeholder="عنوان الشكوى" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea required rows={5} className="auth-input" placeholder="التفاصيل" value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} />
          {send.isError && <p className={errorText}>{send.error.message}</p>}
          {send.isSuccess && <p className={okText}>تم إرسال الشكوى ✓</p>}
          <Button type="submit" block disabled={send.isPending}>إرسال الشكوى</Button>
        </form>
      </Card.Body></Card>
      <Card><Card.Title>شكاواي السابقة</Card.Title><Card.Body className="space-y-3">
        <QueryBoundary query={complaints} height={180}>
          {(list) => list.length ? list.map((c) => <article key={c.id} className="rounded-xl border border-line p-4"><b>{c.subject}</b><p className="mt-2 text-sm text-muted">{c.details}</p><small>{c.status}</small></article>) : <p className="py-8 text-center text-sm text-muted">لا توجد شكاوى.</p>}
        </QueryBoundary>
      </Card.Body></Card>
    </div>
  );
}
