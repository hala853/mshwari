// كل أشكال الطلبات (Request bodies) المرسلة للباك في مكان واحد.
// ⚠️ هذه الأسماء مبنية على وصف المسارات فقط (لم تتوفر ملفات DTOs).
// عند ظهور خطأ تحقق من الباك مثل "property xyz should not exist" أو "abc must be a string"
// عدّل الحقل المناسب هنا فقط، ولا حاجة للمس باقي الكود.

// POST /auth/register
export const registerPayload = ({ username, firstName, lastName, email, phone, password }) => ({
  username, firstName, lastName, email, phone, password,
});

// POST /auth/login
export const loginPayload = ({ username, password }) => ({ username, password });

// POST /address  (الواجهة تجمع اسماً/وصفاً نصياً للعنوان فقط)
export const addressPayload = (label) => ({ label });

// POST /orders  — طلب واحد يحتوي مهمة واحدة (executionType: ONDEMAND | SCHEDULED)
export const orderPayload = ({ addressId, serviceId, details, when, scheduledAt, paymentMethod }) => {
  const scheduled = when !== "now";
  const hourLater = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  return {
    addressId,
    paymentMethod: paymentMethod === 'SHAM_CASH' ? 'SHAM_CASH' : 'CASH',
    tasks: [
      {
        serviceId,
        description: details,
        executionType: scheduled ? "SCHEDULED" : "ONDEMAND",
        ...(scheduled ? { scheduledAt: when === "hour" ? hourLater : scheduledAt } : {}),
      },
    ],
  };
};

// POST /message  (types: TEXT, IMAGE, INVOICE, QUEUE_TICKET) — المرفق attachmentUrl نص ضمن JSON
export const messagePayload = ({ conversationId, text }) => ({
  conversationId,
  type: "TEXT",
  content: text,
});

// POST /complaint
export const complaintPayload = ({ subject, details }) => ({ subject, description: details });

// POST /assintant و PATCH /assintant/me  — الاختصاصات = معرّفات الخدمات
export const assistantPayload = (serviceIds, extras = {}) => ({
  serviceIds,
  ...(extras.vehicleType ? { vehicleType: extras.vehicleType } : {}),
  ...(extras.identityDocumentUrl ? { identityDocumentUrl: extras.identityDocumentUrl } : {}),
  ...(extras.shamCashAccount !== undefined ? { shamCashAccount: extras.shamCashAccount } : {}),
  ...(extras.isAvailable !== undefined ? { isAvailable: extras.isAvailable } : {}),
});
