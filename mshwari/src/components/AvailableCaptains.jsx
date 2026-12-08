import { useEffect, useState } from "react";

/**
 * Customer captain picker.
 * apiGet(path) and apiPost(path, body) should be the authenticated API helpers already used by the app.
 * taskId is the task created by POST /orders; serviceId filters eligible captains.
 */
export default function AvailableCaptains({ taskId, serviceId, apiGet, apiPost, onSelected, isArabic = true }) {
  const [captains, setCaptains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    apiGet(`/assintant/available${serviceId ? `?serviceId=${serviceId}` : ""}`)
      .then((data) => { if (active) setCaptains(Array.isArray(data) ? data : []); })
      .catch((e) => { if (active) setError(e?.message || "Could not load captains"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [serviceId, apiGet]);
  const choose = async (captain) => {
    setBusyId(captain.id); setError("");
    try {
      const assignment = await apiPost("/assignment/select", { taskId, assistantId: captain.id });
      onSelected?.({ captain: assignment?.captain || captain, assignment, shamCashAccount: assignment?.captain?.shamCashAccount || captain.shamCashAccount });
    } catch (e) { setError(e?.message || (isArabic ? "تعذر اختيار الكابتن" : "Could not select captain")); }
    finally { setBusyId(null); }
  };
  if (loading) return <p>{isArabic ? "جارٍ تحميل الكباتن..." : "Loading captains..."}</p>;
  return <section className="available-captains">
    <h3>{isArabic ? "اختاري الكابتن المناسب" : "Choose your captain"}</h3>
    {error && <p role="alert">{error}</p>}
    {!captains.length && <p>{isArabic ? "لا يوجد كباتن متاحون لهذه الخدمة حالياً." : "No captains are available for this service."}</p>}
    {captains.map((captain) => <article key={captain.id}>
      <div><strong>{captain.firstName} {captain.lastName}</strong><small>{captain.vehicleType === "MOTORCYCLE" ? (isArabic ? "موتور" : "Motorcycle") : (isArabic ? "سيارة" : "Car")} · {isArabic ? "هوية موثقة" : "Verified identity"}</small></div>
      <button type="button" disabled={busyId !== null || !taskId} onClick={() => choose(captain)}>{busyId === captain.id ? (isArabic ? "جارٍ الاختيار..." : "Selecting...") : (isArabic ? "اختيار" : "Choose")}</button>
    </article>)}
  </section>;
}
