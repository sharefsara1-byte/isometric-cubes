# مدينة الرسم الصناعي

لعبة تعليمية لطلبة الصف الحادي عشر (الرسم الصناعي). لكل درس أربع محطات: المدرسة، بناء المكعبات، الرولر كوستر، الاختبار. النجاح بأكثر من ٥٠٪ يفتح الدرس التالي.

- `index.html`: الخريطة والمدرسة والرولر كوستر والاختبار. لإضافة درس: عنصر جديد في `LESSONS`، ومجسّمان له في `COPY` داخل `cubes.html`.
- `index.html#teacher`: يُظهر زر المعلّم الذي يفتح كل المراحل.
- `projections.html`: لعبة «مكعّبات المساقط» الأصلية بمستوياتها العشرة، مطابقة للنسخة المعتمدة ما عدا كتلة ترتيب التلفون. آخر تعديل: ٢٧ كانون الأول ٢٠٢٦، تصحيح نص سؤال المسقط الجانبي (من اليسار). لا تعدّلها: هي موضوع تجارب الرسالة.
- `cubes.html`: مهمة كل درس في قلعة المكعبات (بناء مجسّمين من رسم أيزومتري).
- `ar.html`: الكتاب الحي (MindAR). تجربة أولى على صفحة ٦٢، الشكل (٤).
- `pages.mind`: بيانات تتبّع الصفحات (خصائص مستخرجة، لا تحتوي صور الكتاب).
- `art/`: رسومات Sara (المدرسة، المعلمة والأستاذ، الطالب والطالبة) بعد إزالة الخلفية.

## طاولة الرسم
`table.html`: طاولة رسم داخل الصف (مسطرة T، مثلثا ٣٠/٦٠ و٤٥، مسطرة قياس، فرجار، قلم) مع ثلاثة تمارين خطوة بخطوة ورسم حر. لإضافة تمرين عدّل المصفوفة `EX`.

## القلاع
صور القلاع الأربع من رسم سارة، في `art/`: نسخة مقصوصة للخريطة (`school`، `cubes-castle`، `coaster-castle`، `clock-castle`) ونسخة كاملة لشاشة الدخول (`cubes-park`، `coaster-park`، `clock-park`). قلعة الاختبار تبدأ من `clock-plan` (مخطط أبيض) ثم يظهر كل جزء من `clock-castle` حسب حدوده في `PARTS` داخل `index.html`. لتبديل صورة الساعة يجب ضبط `PARTS` ومركز الساعة `CK`.

On phones, `projections.html` and `cubes.html` carry one extra style block (marked "Phone layout"). It is the only difference between `projections.html` and the original game. Five quick taps on the city name on the map show the teacher button that opens every stage (same as `#teacher` in the address).

Figures come from the book, redrawn in code: `BOOK` in `index.html` (exercise 2 figures 1, 2, 6, 7, 10; p. 57 step; p. 61 letter; p. 67 slope; p. 75 exercise 1). In each lesson the first two tracks open the test; the rest are optional book exercises. `mm` on a track is the size of one grid step.

- `world.js`: القلاع الأربع 3D والرولر كوستر 3D. `three.min.js`: نسخة مصغّرة من three.js r170 (رخصة MIT) فيها ما نحتاجه فقط، من `three@0.170.0` عبر esbuild. إذا لم يدعم الجهاز 3D تبقى الصور والرسم كما هي.
