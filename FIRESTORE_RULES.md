# Firestore rules deployment

`firestore.rules` in this repo is a template. The owner email is not stored in the public repo.
The line `function isOwner()` contains the placeholder `__OWNER_EMAIL__`.

Left as is, the placeholder matches no real account, so first-admin setup is blocked (it fails closed).
It never opens access, but it must be replaced before deploying so the owner can still bootstrap a fresh project.

## Deploy

Set the owner email in your shell (do not commit it), then substitute, check, and paste or deploy:

```
export OWNER_EMAIL="you@example.com"
sed "s/__OWNER_EMAIL__/$OWNER_EMAIL/" firestore.rules > /tmp/firestore.rules.final
grep -q "__OWNER_EMAIL__" /tmp/firestore.rules.final && { echo "placeholder still present, stop"; exit 1; }
grep -n "isOwner()" /tmp/firestore.rules.final | head -1
```

Then paste `/tmp/firestore.rules.final` into Firebase Console > Firestore > Rules > Publish
(or `firebase deploy --only firestore:rules` with that file configured). Never deploy `firestore.rules` directly.

## What the rules enforce

- Only the owner email can create the first admin and the `meta/init` marker.
- Reading a module collection (`hr_emp`, `hr_rec`, ...) needs a permission on that module (admins always).

## v2.4.0: تسجيل الحضور من الموبايل (`hr_chk`)

بعد نشر القواعد لازم تضيف الكتلة `match /hr_chk/{id} { ... }` الموجودة في `firestore.rules` (قبل القوس الأخير). لا تنشر الملف كما هو، استخدم نفس خطوات استبدال البريد.
- الموظف (دور `employee` ومربوط بـ `empId`) يقدر **ينشئ** تسجيل لنفسه فقط، والوقت لازم يساوي وقت السيرفر، ولا يقدر يعدّل أو يحذف أو يقرأ تسجيلات غيره أو أي بيانات HR.
- القراءة لصاحب التسجيل أو لمن له صلاحية الحضور، والحذف لمن له تعديل الحضور.
- تم تصحيح `canEdit` ليقبل `edit` أو `full`.
