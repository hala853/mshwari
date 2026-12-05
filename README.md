# مشواري - Frontend

واجهة React + Vite مربوطة بـ API الباك (بدون بيانات تجريبية).

## التشغيل
1. بـ Terminal أول: `node backend/server.js` (الباك على `http://localhost:3000`)
2. `npm install`
3. `npm run dev` ثم افتحي `http://localhost:5173`

## بنية الربط
- `vite.config.mjs`: تحويل `/api` إلى الباك المحلي
- `mshwari/src/api/client.js`: Axios و Bearer token
- `mshwari/src/api/live.js`: كل المسارات
- `mshwari/src/api/adapters.js`: أسماء الحقول (مفترضة وتحتاج مطابقة مع الباك)

## التخزين
لا يوجد localStorage. التوكن وبيانات المستخدم فقط في sessionStorage.

## غير مربوط
مسارات `/assistant-service` (Placeholder) و `PATCH/DELETE /assignment/{id}` (غير مكتملة بالباك).

## الباك المحلي (`backend/server.js`)
باك مكتوب حسب ملف روابط الـ API، يحفظ البيانات في `backend/db.json`. مخصص للتجربة المحلية، وليس باك الفريق الأصلي.

حساب الأدمن التجريبي: `admin@mishwari.com` / `admin123`
