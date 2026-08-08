# Nova Studio — دليل تشغيل الـ Backend خطوة بخطوة

الكود ده جاهز، لكن لازم تعمل 4 حاجات عشان يشتغل فعليًا: تجهز قاعدة بيانات، تجهز Twilio، تجهز إيميل، وترفعه على استضافة.

---

## 1) قاعدة البيانات — MongoDB Atlas (مجاني)

1. روح [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) واعمل حساب مجاني.
2. اعمل Cluster مجاني (M0).
3. من **Database Access** اعمل مستخدم DB بباسورد.
4. من **Network Access** اضغط "Allow access from anywhere" (`0.0.0.0/0`) — كافي لمشروع صغير.
5. من **Connect → Drivers** هتلاقي رابط شكله كده:
   ```
   mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/novastudio
   ```
   حطه في `.env` باسم `MONGO_URI` (بدّل `<password>` بالباسورد الحقيقي).

---

## 2) رسائل SMS — Twilio

1. اعمل حساب على [twilio.com](https://www.twilio.com) (فيه رصيد تجريبي مجاني كافي للتجربة).
2. من الداشبورد خد **Account SID** و **Auth Token** وحطهم في `.env`.
3. اشترِ رقم Twilio (أو استخدم الرقم التجريبي) وحطه في `TWILIO_PHONE_NUMBER`.
4. **مهم:** في الحساب التجريبي (Trial)، Twilio بيبعت رسائل بس للأرقام اللي انت "تحقق" منها يدويًا في لوحة Twilio. عشان ترسل لأي حد، لازم تفعّل حساب مدفوع (upgrade) لاحقًا.

---

## 3) الإيميل — Gmail SMTP (أسهل حل للبداية)

1. فعّل "2-Step Verification" على حساب الجيميل بتاعك.
2. روح [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) واعمل **App Password** جديد.
3. حط الإيميل في `SMTP_USER` والـ App Password (مش الباسورد العادي) في `SMTP_PASS`.
4. `NOTIFY_EMAIL` هو الإيميل اللي هيوصله كل طلب جديد (ممكن يكون نفس الإيميل).

---

## 4) التشغيل محليًا (اختياري، للتجربة على جهازك)

```bash
cd nova-studio-backend
npm install
cp .env.example .env
# افتح .env واملا كل القيم زي فوق

npm run create-admin -- admin YourStrongPassword123
# ده بيعمل أول حساب أدمن تدخل بيه على اللوحة

npm run dev
```

هيشتغل على `http://localhost:4000` — جرب `http://localhost:4000/api/health` هيرجع `{"status":"ok"}`.

---

## 5) الرفع على استضافة حقيقية — Render (مجاني)

1. ارفع الفولدر `nova-studio-backend` على GitHub (Repo جديد).
2. روح [render.com](https://render.com) → New → Web Service → اختار الـ Repo.
3. الإعدادات:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. من **Environment** ضيف كل المتغيرات اللي في `.env.example` بقيمها الحقيقية.
5. اضغط Deploy. هتاخد رابط شكله:
   ```
   https://nova-studio-backend.onrender.com
   ```
6. شغّل مرة واحدة بس من التيرمينال بتاع Render (أو من جهازك مع تغيير `MONGO_URI` مؤقتًا):
   ```bash
   npm run create-admin -- admin YourStrongPassword123
   ```

> ملاحظة: الخطة المجانية في Render بتنام لو مفيش زيارات لفترة، وأول طلب بعد النوم بياخد كام ثانية زيادة — طبيعي.

---

## 6) ربط الـ Frontend والـ Admin Panel بالـ Backend

في ملفات الـ Frontend والـ Admin اللي عملناهم، دلوقتي البيانات (الخدمات، الطلبات...) شكلية (Mock). الخطوة الجاية هي استبدال أماكن الـ `useState` الأولية بنداءات `fetch` حقيقية لعنوان السيرفر، مثلاً:

```js
const API = "https://nova-studio-backend.onrender.com/api";

// إرسال الطلب من الفورم
await fetch(`${API}/requests`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(formData),
});

// تسجيل دخول الأدمن
const res = await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ username, password }),
});
const { token } = await res.json();
// احفظ الـ token واستخدمه في كل نداء أدمن:
// headers: { Authorization: `Bearer ${token}` }
```

قولّي لما توصل هنا وهنعمل الربط سطر بسطر مع الملفين.

---

## بنية الـ API

| Method | Route | الوصف | محمي؟ |
|---|---|---|---|
| POST | `/api/otp/send` | إرسال كود التحقق | لا |
| POST | `/api/otp/verify` | التحقق من الكود | لا |
| POST | `/api/requests` | إرسال طلب (بعد التحقق) | لا |
| GET | `/api/requests` | كل الطلبات | أدمن |
| GET | `/api/requests/:id` | تفاصيل طلب | أدمن |
| GET | `/api/services` | الخدمات الظاهرة | لا |
| GET/POST/PUT/DELETE | `/api/services/...` | إدارة الخدمات | أدمن (عدا GET العام) |
| GET/POST/PUT/DELETE | `/api/portfolio/...` | إدارة المعرض | أدمن (عدا GET العام) |
| GET/PUT | `/api/settings` | المحتوى والتواصل والألوان | أدمن للتعديل |
| POST | `/api/auth/login` | دخول الأدمن | لا |
