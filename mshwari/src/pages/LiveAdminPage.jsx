import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import Button from "../components/atoms/Button";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { fullName } from "../constants";
import { errorText } from "../styles";

function Section({ title, query, row }) {
  return (
    <Card><Card.Title>{title}</Card.Title><Card.Body className="space-y-3">
      <QueryBoundary query={query} height={140}>
        {(list) => list.length ? list.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">{row(item)}</article>) : <p className="py-6 text-center text-sm text-muted">لا توجد بيانات.</p>}
      </QueryBoundary>
    </Card.Body></Card>
  );
}

export default function LiveAdminPage() {
  const qc = useQueryClient();
  const users = useQuery({ queryKey: ["admin", "users"], queryFn: api.getAdminUsers });
  const captains = useQuery({ queryKey: ["admin", "captains"], queryFn: api.getAdminCaptains });
  const complaints = useQuery({ queryKey: ["admin", "complaints"], queryFn: api.getAdminComplaints });
  const action = useMutation({ mutationFn: ({ run, id }) => run(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }) });
  const act = (run, id) => action.mutate({ run, id });
  return (
    <div className="space-y-5">
      {action.isError && <p className={errorText}>{action.error.message}</p>}
      <Section title="طلبات الكباتن" query={captains} row={(c) => <><span><b>{fullName(c.user) || `كابتن ${c.id}`}</b> <small>{c.status}</small></span><span className="flex gap-2"><Button variant="accent" onClick={() => act(api.approveCaptain, c.id)}>موافقة</Button><Button variant="soft" onClick={() => act(api.rejectCaptain, c.id)}>رفض</Button></span></>} />
      <Section title="المستخدمون" query={users} row={(u) => <><b>{fullName(u) || u.email}</b><small>{u.email}</small></>} />
      <Section title="الشكاوى" query={complaints} row={(c) => <><span className="min-w-0"><b className="block">{c.subject}</b><small>{c.details}</small></span><Button variant="soft" disabled={c.status === "resolved"} onClick={() => act(api.resolveComplaint, c.id)}>{c.status === "resolved" ? "تمت المعالجة" : "تأكيد المعالجة"}</Button></>} />
    </div>
  );
}
