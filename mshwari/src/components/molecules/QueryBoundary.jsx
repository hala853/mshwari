import Button from "../atoms/Button";

// يعالج حالات useQuery (isPending / isError) ويمرّر data للـ children
export default function QueryBoundary({ query, children, height = 120 }) {
  if (query.isPending) return <div className="animate-pulse rounded-2xl bg-line" style={{ height }} />;
  if (query.isError)
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-pink-50 p-3.5 text-danger">
        <span>تعذّر تحميل البيانات: {query.error.message}</span>
        <Button variant="soft" onClick={() => query.refetch()}>إعادة المحاولة</Button>
      </div>
    );
  return children(query.data);
}
