# إعداد أمان Firebase

## مهم قبل النشر
قواعد Firestore في هذا الفرع تستخدم Firebase Authentication custom claims. مجرد تسجيل الدخول بالبريد وكلمة المرور لا يمنح أي دور إداري.

## تعيين الأدوار
يجب تعيين custom claims من بيئة موثوقة فقط باستخدام Firebase Admin SDK (خادم خاص أو Cloud Function محمية). لا تضع Admin SDK service-account key في ملفات الموقع أو المتصفح.

مثال Node.js على خادم موثوق بعد التحقق من هوية المشغّل وصلاحيته:

```js
await admin.auth().setCustomUserClaims(uid, { role: "admin", admin: true });
// لموظفة إدخال:
await admin.auth().setCustomUserClaims(uid, { role: "editor", editor: true });
// لمشاهدة فقط:
await admin.auth().setCustomUserClaims(uid, { role: "viewer", viewer: true });
```

بعد تغيير claims، على المستخدم تسجيل الخروج والدخول مجدداً أو تحديث ID token.

## صلاحيات القواعد
- `daquran/main`: قراءة للأدوار admin/editor/viewer، وكتابة admin/editor، وحذف admin فقط.
- `registrations`: إنشاء عام محدود بالحقول والأنواع والأطوال المحددة؛ القراءة والحذف للمديرة فقط؛ تحديث الحالة للمديرة فقط.
- لا تنشر القواعد قبل التأكد من تعيين custom claims لحساب المديرة الأساسي.

## النشر
من مجلد المشروع:
```bash
firebase deploy --only firestore:rules
```

## ملاحظات تشغيلية
- Firebase Web API key الظاهر في تطبيق الويب ليس مفتاح خدمة Admin SDK. قيّده حسب إعدادات Firebase/Google Cloud، ولا تعتبره بديلاً عن قواعد Firestore.
- قواعد Firestore لا توفر وحدها حماية من الإغراق/الرسائل المزعجة في نموذج التسجيل العام. أضف App Check أو طبقة تحقق/حدود إرسال إذا تعرض النموذج للإساءة.
- اختبر القراءة والكتابة بحسابات admin وeditor وviewer، واختبر إرسال التسجيل من مستخدم غير مسجل.
- إزالة كلمة المرور الافتراضية من الواجهة لا تحوّل التخزين المحلي إلى نظام هوية آمن؛ استخدم Firebase Authentication في التشغيل الفعلي.
