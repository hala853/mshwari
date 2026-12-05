import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Button from "../atoms/Button";
import QueryBoundary from "../molecules/QueryBoundary";
import Card from "../ui/Card";
import { errorText } from "../../styles";

function Form({ fields, initial = {}, label, onSubmit }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(([k]) => [k, initial[k] ?? ""])));
  const submit = (e) => {
    e.preventDefault();
    const body = {};
    fields.forEach(([k, , type]) => { if (values[k] !== "") body[k] = type === "number" ? Number(values[k]) : values[k]; });
    onSubmit(body);
  };
  return (
    <form onSubmit={submit} className="grid gap-2 rounded-xl bg-mist p-3 sm:grid-cols-2">
      {fields.map(([k, title, type = "text"]) => <input key={k} className="auth-input" type={type} placeholder={title} value={values[k]} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />)}
      <Button type="submit">{label}</Button>
    </form>
  );
}

// قسم عام: عرض قائمة مع إضافة وتعديل وحذف وتفاصيل، كلها من الباك
export default function Resource({ title, name, load, view, create, createFields, update, editFields, remove, removeLabel = "حذف", details, actions = [], idOf = (x) => x.id }) {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: [name], queryFn: load });
  const [open, setOpen] = useState(null);
  const action = useMutation({ mutationFn: (run) => run(), onSuccess: () => qc.invalidateQueries() });
  const [info, setInfo] = useState(null);
  const [infoError, setInfoError] = useState("");
  const show = async (item) => {
    setInfoError("");
    try { setInfo({ id: idOf(item), data: await details(item) }); } catch (e) { setInfoError(e.message); }
  };
  return (
    <Card>
      <Card.Title>{title}</Card.Title>
      <Card.Body className="space-y-3">
        {create && <Form fields={createFields} label="إضافة" onSubmit={(body) => action.mutate(() => create(body))} />}
        {action.isError && <p className={errorText}>{action.error.message}</p>}
        {infoError && <p className={errorText}>{infoError}</p>}
        <QueryBoundary query={query} height={120}>
          {(data) => data.length ? data.map((item) => (
            <article key={idOf(item)} className="space-y-2 rounded-xl border border-line p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 break-words text-sm font-bold">{view(item)}</span>
                <span className="flex flex-wrap gap-2">
                  {details && <Button variant="soft" onClick={() => (info?.id === idOf(item) ? setInfo(null) : show(item))}>تفاصيل</Button>}
                  {update && <Button variant="soft" onClick={() => setOpen(open === idOf(item) ? null : idOf(item))}>تعديل</Button>}
                  {actions.map(([label, run]) => <Button key={label} variant="accent" disabled={action.isPending} onClick={() => action.mutate(() => run(item))}>{label}</Button>)}
                  {remove && <Button variant="soft" disabled={action.isPending} onClick={() => window.confirm("متأكدة؟") && action.mutate(() => remove(item))}>{removeLabel}</Button>}
                </span>
              </div>
              {open === idOf(item) && <Form fields={editFields} initial={item} label="حفظ" onSubmit={(body) => action.mutate(async () => { await update(item, body); setOpen(null); })} />}
              {info?.id === idOf(item) && <pre dir="ltr" className="max-h-60 overflow-auto rounded-lg bg-mist p-3 text-xs">{JSON.stringify(info.data, null, 2)}</pre>}
            </article>
          )) : <p className="py-5 text-center text-sm text-muted">لا توجد بيانات.</p>}
        </QueryBoundary>
      </Card.Body>
    </Card>
  );
}
