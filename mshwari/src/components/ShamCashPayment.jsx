/** Shows the selected captain's transfer destination. This is not a payment gateway or automatic verification. */
export default function ShamCashPayment({ captain, amount, isArabic = true }) {
  if (!captain) return null;
  return <section className="shamcash-payment">
    <h3>{isArabic ? "الدفع عبر شام كاش" : "Pay with Sham Cash"}</h3>
    <p>{isArabic ? "حوّلي المبلغ إلى حساب الكابتن التالي، ثم أرسلي إثبات التحويل للكابتن أو للدعم." : "Transfer the amount to this captain, then send the transfer receipt to the captain or support."}</p>
    <div><span>{isArabic ? "اسم الكابتن" : "Captain"}</span><strong>{captain.firstName} {captain.lastName}</strong></div>
    <div><span>{isArabic ? "حساب شام كاش" : "Sham Cash account"}</span><strong dir="ltr">{captain.shamCashAccount || (isArabic ? "لم يضف الكابتن حساباً بعد" : "No account added yet")}</strong></div>
    {amount != null && <div><span>{isArabic ? "المبلغ" : "Amount"}</span><strong>{amount}</strong></div>}
    <small>{isArabic ? "تنبيه: تأكدي من اسم المستلم والحساب قبل التحويل. التطبيق لا يؤكد وصول الحوالة تلقائياً." : "Please verify the recipient and account before transferring. The app does not automatically verify the transfer."}</small>
  </section>;
}
