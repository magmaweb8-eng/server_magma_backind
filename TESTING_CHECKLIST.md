# MAGMA Responsive UI/UX Cross-Platform Testing Checklist (@TESTING_CHECKLIST.md)

هذا المستند يتضمن قائمة الاختيارات الشاملة لاختبار واجهات التطبيق وضمان التجاوب 100% عبر كافة الأجهزة والمتصفحات وأنظمة التشغيل دون أي تعارض مع ميزات الأخبار والقصص والمحادثات.

---

## 1. شاشات الجوال والتمرير (Mobile & Touch Devices - Android & iOS)
- [ ] **منع التمرير الأفقي (No Horizontal Overflow)**:
  - التأكد من عدم وجود أي اهتزاز أو شريط تمرير أفقي على شاشات الجوال (التحقق من `overflow-x: clip` على `html` و `body`).
- [ ] **ارتفاع الشاشة التفاعلي (Dynamic Viewport Units - 100dvh)**:
  - التحقق من تمدد الواجهات والنوافل على متصفحات Safari و Chrome عند ظهور وتوارى شريط العنوان السفلي للجوال (`100dvh`).
- [ ] **مناطق الأمان للجوالات (Safe Area Insets)**:
  - اختبار منطقة النوتش (Notch) وشريط التنقل السفلي في أجهزة iPhone وأجهزة Android الحديثة باستخدام `env(safe-area-inset-top)` و `env(safe-area-inset-bottom)`.

---

## 2. الأيقونات والخطوط العربي (Icons, Typography & RTL)
- [ ] **محاذاة الأيقونات (Icon Alignment & Flex Shrink)**:
  - التأكد من عدم انكماش الأيقونات أو انفصالها عن النصوص على الشاشات الضيقة باستخدام (`display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;`).
- [ ] **استجابة الخطوط المرنة (Fluid Typography)**:
  - مراجعة قابلية قراءة العناوين والنصوص على الشاشات الصغرى والكبرى بفضل دالة `clamp()`.
- [ ] **دعم الاتجاه العربي (RTL Layout Support)**:
  - فحص محاذاة العناصر مع الخصائص المنطقية (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`).

---

## 3. النوافذ المنبثقة والبطاقات (Modals, Cards & Media)
- [ ] **تمركز النوافذ المنبثقة (Modal Viewport Containment)**:
  - التأكد من بقاء النوافذ المنبثقة داخل حدود Viewport دون الخروج عن الشاشة أو إزاحة العناصر المجاورة.
- [ ] **تناسق أبعاد الوسائط (Aspect Ratio & Object Fit)**:
  - فحص الصور والفيديوهات للتأكد من عدم التشويه أو التمدد غير المنتظم باستغلال `aspect-ratio` و `object-fit: cover`.

---

## 4. جدول الأجهزة والمتصفحات المدعومة (Supported OS & Browsers)
| الجهاز / النظام | المتصفح | نتيجة الفحص المتوقعة |
|---|---|---|
| iOS (iPhone / iPad) | Safari & Chrome | ممتاز (Safe Area Insets + 100dvh) |
| Android Phones & Tablets | Chrome & Edge | ممتاز (Dynamic height + Touch target) |
| Desktop Windows / macOS / Linux | Chrome, Firefox, Safari, Edge | ممتاز (RTL Logical Properties + Grid) |
