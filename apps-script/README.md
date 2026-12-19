# ربط إرسال نتائج الامتحانات (Google Apps Script)

الملف `report.gs` هو السيرفر الوسيط اللي بيستقبل النتيجة من صفحة الامتحان.
بيشتغل على حساب مستر حسني نفسه، مجاني، ومفتاح أي خدمة بيقعد جوه السكربت
مش في كود الصفحة.

## خطوات التركيب (مرة واحدة)

1. افتح https://sheets.new واعمل شيت جديد واسميه «نتائج الامتحانات».
2. من القايمة: Extensions ← Apps Script.
3. امسح الكود اللي موجود، والصق محتوى `report.gs` كله.
4. اضغط Deploy ← New deployment ← نوعه Web app،
   وخلّي "Execute as: Me" و "Who has access: Anyone"، وبعدين Deploy.
5. هيطلب منك تصريح (Authorize access) — اختار حسابك، وبعدين
   Advanced ← Go to project (unsafe) ← Allow. ده طبيعي لأنه سكربتك انت.
6. انسخ لينك الـ Web app اللي بيبدأ بـ `https://script.google.com/macros/s/.../exec`
   وابعته، وهو اللي بيتحط في `assets/exam-report-config.js` في خانة `webhook`.

## اختياري: واتساب كمان

لو عايز النتيجة تيجي واتساب كمان:
1. ابعت رسالة واتساب للرقم اللي على صفحة CallMeBot فيها:
   `I allow callmebot to send me messages`
2. هتوصلك رسالة فيها APIKEY.
3. في Apps Script: Project Settings ← Script properties، وضيف:
   - `CMB_PHONE` = 201123550672
   - `CMB_KEY` = المفتاح اللي وصلك

ملاحظة: CallMeBot خدمة مجانية للاستخدام الشخصي وبتحدد عدد الرسايل
(حوالي ٨ رسايل كل ٤ ساعات في أوقات الضغط)، فلو الصف كبير ممكن يتأخر.
الشيت والإيميل مش بيتأثروا بأي حد.
