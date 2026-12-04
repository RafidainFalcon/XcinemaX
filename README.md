# XWatch

موقع تطبيق مشاهدة معاً (ملفات ثابتة، بدون خطوة بناء).

## التشغيل
- الواجهة: `index.html` + `app.js` + `style.css`
- الخلفية: Firebase Realtime Database و Authentication (مشروع `xwatch-546f6`)
- قواعد الحماية: `database.rules.json` (يجب نشرها من Firebase Console ← Realtime Database ← Rules)

## النشر على Vercel
1. ارفع هذا المجلد إلى مستودع GitHub جديد.
2. في Vercel: Add New ← Project ← اختر المستودع ← Deploy (لا تحتاج أي إعدادات بناء، Framework: Other).
3. بعد النشر، أضف النطاق في Firebase ← Authentication ← Settings ← Authorized domains.
