
## الدوال الخلفية (api/)
الدوال تشتغل على Vercel وتكتب الرصيد عن طريق Firebase Admin. تحتاج متغيرات بيئة في Vercel ← Settings ← Environment Variables:
- `FIREBASE_SERVICE_ACCOUNT`: محتوى ملف مفتاح الخدمة (JSON كامل، سطر واحد). لا تنشره أبداً في GitHub.
- `FIREBASE_DB_URL` (اختياري): `https://xwatch-546f6-default-rtdb.firebaseio.com`

المسارات: `/api/welcome` (هدية الترحيب مرة وحدة)، `/api/daily` (100 كل 24 ساعة)، `/api/spin` (عجلة الحظ مرة باليوم، والنتيجة تُحسب على السيرفر).

## تيليجرام (هدية الانضمام للقناة)
متغيرات Vercel الإضافية:
- `TELEGRAM_BOT_TOKEN`: توكن البوت (سري).
- `TELEGRAM_BOT_USERNAME`: يوزرنيم البوت بدون @.
- `TELEGRAM_CHANNEL`: يوزرنيم القناة مثل `@xwatch_channel`، أو المعرّف الرقمي للقناة الخاصة.
البوت لازم يكون أدمن في القناة.
