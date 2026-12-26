/* 📚 سجلّ الدروس — lesson registry (Abdullah, Oct 26 2026 7:41 PM: "when new lessons are added, the weekly exams should update by
   themselves, and on the day it's added (or the next day) the site should ask the student to go over it and read it").
   Loaded on EVERY page, right before assets/account.js, so the weekly exams (account.js examsFor) and ✅ أهدافك اليوم (goals.js)
   see the same list everywhere — including pages that don't load the question bank.

   ➕ HOW TO ADD A NEW LESSON (any مادة):
     1. Write the lesson on its page and its questions in assets/quiz-data.js as usual (QTOP / QGROUPS / QLES; questions carry
        "t" = topic and, on subjects with QLES, "l" = lesson key).
     2. Add ONE line to NLESSONS.list below, with added: 'YYYY-MM-DD' = the day it goes live (Beirut day), e.g.
          { s: "law", t: "law", l: "l3", n: "اسم الدرس", href: "law.html#l3", added: "2026-11-02" },
        s = مادة key (QGROUPS key), t = the questions' "t", l = the questions' "l" (only on subjects with QLES), href = the lesson's
        anchor on its page (cardio/neuro: #<topic>; law/mgmt/quality: #<lesson>; pharma: #g-<group>).
     3. That's all:
        • ✅ أهدافك اليوم shows «📖 درس جديد: <name> — مرّ عليه واقرأه» on that day and the next (2 days). It ticks ✅ when the student
          reads it (about a minute on the open lesson, or scrolling through it to the end) or finishes its lesson quiz.
        • 📅 the weekly exams pick it up by themselves from the NEXT day (a lesson in a new topic gets into the rotation; a lesson of
          a subject that already has its exam adds its questions to that exam). Today's exams never change mid-day.
     Older lessons have no "added" (or an old date), so they never show as new. tests/site.test.js checks that every topic in
     QGROUPS and every lesson in QLES has a line here — a lesson missing from this list fails the tests. */
(function (w, d) {
  var R = w.NLESSONS = {
    subjects: {
      cardio: { ar: "القلب", fr: "Cardiologie", page: "cardio.html", e: "❤️" },
      neuro: { ar: "الأعصاب", fr: "Neurologie", page: "neuro.html", e: "🧠" },
      henderson: { ar: "Henderson", fr: "Henderson", page: "henderson.html", e: "📋" },
      law: { ar: "القانون", fr: "L\u00e9gislation", page: "law.html" },
      mgmt: { ar: "الإدارة", fr: "Management", page: "mgmt.html" },
      quality: { ar: "الجودة والاعتماد", fr: "Qualit\u00e9 & accr\u00e9ditation", page: "quality.html" },
      pharma: { ar: "الأدوية", fr: "Pharmacologie", page: "pharma.html" },
      rea: { ar: "الإنعاش", fr: "R\u00e9animation", page: "rea.html" },
      geri: { ar: "الشيخوخة (Gériatrie)", fr: "G\u00e9riatrie", page: "geri.html", e: "👴" },
      comm: { ar: "صحة المجتمع", fr: "Sant\u00e9 communautaire", page: "community.html", e: "🏘️" },
      medsurg: { ar: "Med-Surg (طبّي-جراحي)", fr: "M\u00e9dico-chirurgical (Med-Surg)", page: "medsurg.html", e: "🏥" },
      prev: { ar: "الصحة الوقائية", fr: "Sant\u00e9 pr\u00e9ventive", page: "preventive.html", e: "🛡️" },
      hemato: { ar: "أمراض الدم", fr: "H\u00e9matologie", page: "hemato.html", e: "🩸" },
      endo: { ar: "الغدد الصمّ والسكري (Endocrinologie)", fr: "Endocrinologie", page: "endo.html", e: "🩺" }
    },
    /* 🏥 Oct 30 2026 (Abdullah): «Med-Surg» is ONE مادة on the screen that groups القلب / الأعصاب / Henderson (their pages, anchors,
       lesson ids «cardio:infarctus»…, progress, quiz history, retention, notes and tournament ids are untouched — the group is only a
       layer for the lists) + the lessons that live on medsurg.html itself (s: "medsurg", e.g. 💉 التسريب الوريدي). groupOf(s) → the
       key a list shows the subject under; subjects with no group show as themselves. */
    groups: {
      medsurg: { ar: "Med-Surg (طبّي-جراحي)", fr: "M\u00e9dico-chirurgical (Med-Surg)", page: "medsurg.html", e: "🏥", subs: ["cardio", "neuro", "henderson", "medsurg"] }
    },
    list: [
    { s: "endo", t: "endo", l: "e1", n: "مقدمة: التشريح والفيزيولوجيا وأسباب الخلل", href: "endo.html#e1", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e2", n: "هرمون النمو: العملقة والضخامة النهائية", href: "endo.html#e2", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e3", n: "الغدة الدرقية: الهرمون والوظائف والفحوصات والدُّرَاق", href: "endo.html#e3", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e4", n: "قصور الغدة الدرقية والغيبوبة الوذمية", href: "endo.html#e4", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e5", n: "العناية التمريضية لمريض قصور الدرقية", href: "endo.html#e5", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e6", n: "فرط الدرقية والعاصفة الدرقية", href: "endo.html#e6", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e7", n: "العناية في فرط الدرقية وما قبل/بعد استئصال الدرقية", href: "endo.html#e7", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e8", n: "الغدد جارات الدرقية", href: "endo.html#e8", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e9", n: "الغدة الكظرية: الفيهوكروموسيتوما، أديسون وكوشينغ", href: "endo.html#e9", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e10", n: "العلاج بالكورتيزون", href: "endo.html#e10", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e11", n: "السكري: الأنواع والعوارض والمضاعفات والأنسولين", href: "endo.html#e11", added: "2026-12-14" },
    { s: "endo", t: "endo", l: "e12", n: "العناية بمريض السكري وتعليمه والسكري الكاذب", href: "endo.html#e12", added: "2026-12-14" },
    { s: "prev", t: "prev", l: "p1", n: "تعريف الطب الوقائي وأهدافه، مستويات الوقاية، وخدمات الرعاية الصحية", href: "preventive.html#p1", added: "2026-11-16" },
    { s: "prev", t: "prev", l: "p2", n: "الأمراض المنقولة جنسياً البكتيرية والطفيلية والفطرية", href: "preventive.html#p2", added: "2026-11-16" },
    { s: "prev", t: "prev", l: "p3", n: "الأمراض المنقولة جنسياً الفيروسية", href: "preventive.html#p3", added: "2026-11-16" },
    { s: "prev", t: "prev", l: "p4", n: "الجزء الثاني: السرطان، أمراض القلب، التدخين (Fagerström)، الكحول والمخدرات", href: "preventive.html#p4", added: "2026-11-29" },
    { s: "prev", t: "prev", l: "p5", n: "الجزء الثالث: علم المناعة، اللقاحات (لبنان)، فحص Guthrie وأنواع الطب الخاص", href: "preventive.html#p5", added: "2026-11-29" },
    { s: "hemato", t: "hemato", l: "h1", n: "تشريح وفيزيولوجيا الدم (Anatomie et physiologie du sang)", href: "hemato.html#h1", added: "2026-11-29" },
    { s: "hemato", t: "hemato", l: "h2", n: "وسائل استقصاء أمراض الدم والتقييم البدني", href: "hemato.html#h2", added: "2026-11-29" },
    { s: "hemato", t: "hemato", l: "h3", n: "الفحوصات التشخيصية لأمراض الدم (CBC/PT/PTT/خزعة)", href: "hemato.html#h3", added: "2026-11-29" },
    { s: "hemato", t: "hemato", l: "h4", n: "ملاحظات الدفتر السريرية: فقر الدم، الحديد، Schilling test، البروستات والمعدة", href: "hemato.html#h4", added: "2026-11-29" },
    { s: "cardio", t: "heart", n: "القلب: التشريح", href: "cardio.html#heart" },
    { s: "cardio", t: "infarctus", n: "Infarctus (جلطة قلبية)", href: "cardio.html#infarctus" },
    { s: "cardio", t: "angor", n: "Angor (ذبحة)", href: "cardio.html#angor" },
    { s: "cardio", t: "ecg", n: "ECG (تخطيط القلب)", href: "cardio.html#ecg" },
    { s: "cardio", t: "pericarde", n: "Péricarde / Tamponnade", href: "cardio.html#pericarde" },
    { s: "cardio", t: "endomyo", n: "Endocardite / Myocardite", href: "cardio.html#endomyo" },
    { s: "cardio", t: "pacemaker", n: "Pacemaker / ICD", href: "cardio.html#pacemaker" },
    { s: "cardio", t: "embolie", n: "Embolie artérielle", href: "cardio.html#embolie" },
    { s: "cardio", t: "choc", n: "Choc cardiogénique", href: "cardio.html#choc" },
    { s: "cardio", t: "ic", n: "Insuffisance cardiaque", href: "cardio.html#ic" },
    { s: "cardio", t: "arythmies", n: "Arythmies", href: "cardio.html#arythmies" },
    { s: "cardio", t: "chirurgie", n: "Chirurgie cardiaque", href: "cardio.html#chirurgie" },
    { s: "neuro", t: "brain", n: "الدماغ والعمود", href: "neuro.html#brain" },
    { s: "neuro", t: "evaluation", n: "Évaluation (التقييم)", href: "neuro.html#evaluation" },
    { s: "neuro", t: "examens", n: "الفحوصات العصبية", href: "neuro.html#examens" },
    { s: "neuro", t: "laminectomie", n: "Laminectomie", href: "neuro.html#laminectomie" },
    { s: "neuro", t: "craniotomie", n: "Craniotomie", href: "neuro.html#craniotomie" },
    { s: "neuro", t: "avc", n: "AVC (جلطة دماغية)", href: "neuro.html#avc" },
    { s: "neuro", t: "htic", n: "HTIC", href: "neuro.html#htic" },
    { s: "neuro", t: "glasgow", n: "Glasgow", href: "neuro.html#glasgow" },
    { s: "henderson", t: "henderson", l: "h1", n: "الحاجات ١–٧", href: "henderson.html" },
    { s: "henderson", t: "henderson", l: "h2", n: "الحاجات ٨–١٤", href: "henderson.html" },
    { s: "law", t: "law", l: "l1", n: "القانون التطبيقي: تصنيفات التمريض", href: "law.html#l1" },
    { s: "law", t: "law", l: "l2", n: "أنواع الشهادات التمريضية المهنية في لبنان", href: "law.html#l2", added: "2026-10-26" },
    { s: "law", t: "law", l: "l3", n: "وزارة الصحة العامة ومهامها", href: "law.html#l3", added: "2026-10-29" },
    { s: "law", t: "law", l: "l4", n: "منظمة الصحة العالمية (OMS) + الممرض الأجنبي في لبنان", href: "law.html#l4", added: "2026-11-06" },   // Nov 6 2026: his class notes (photos)
    { s: "mgmt", t: "mgmt", l: "m1", n: "الدوافع وهرم Maslow", href: "mgmt.html#m1", added: "2026-10-26" },
    { s: "mgmt", t: "mgmt", l: "m2", n: "الهيكل التنظيمي للمستشفى", href: "mgmt.html#m2", added: "2026-10-26" },
    { s: "mgmt", t: "mgmt", l: "m3", n: "التوجيه والقيادة", href: "mgmt.html#m3", added: "2026-10-29" },
    { s: "mgmt", t: "mgmt", l: "m4", n: "المشاركة", href: "mgmt.html#m4", added: "2026-10-29" },
    { s: "mgmt", t: "mgmt", l: "m5", n: "المسؤولية والسلطة والتفويض", href: "mgmt.html#m5", added: "2026-11-17" },
    { s: "mgmt", t: "mgmt", l: "m6", n: "التواصل", href: "mgmt.html#m6", added: "2026-11-17" },
    { s: "mgmt", t: "mgmt", l: "m7", n: "المستشفى", href: "mgmt.html#m7", added: "2026-11-17" },
    { s: "mgmt", t: "mgmt", l: "m8", n: "اللجان في المستشفى ونظام الاعتماد", href: "mgmt.html#m8", added: "2026-11-17" },
    { s: "quality", t: "quality", l: "q1", n: "مفاهيم الجودة", href: "quality.html#q1", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q2", n: "الأساليب والأدوات لتحسين الجودة", href: "quality.html#q2", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q3", n: "خطة تحسين الجودة", href: "quality.html#q3", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q4", n: "مؤشرات الأداء بهدف تحسين الجودة", href: "quality.html#q4", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q5", n: "السياسات والإجراءات في المؤسسات الصحية", href: "quality.html#q5", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q6", n: "الوصف الوظيفي والمسؤوليات", href: "quality.html#q6", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q7", n: "إدارة المخاطر وسلامة المريض", href: "quality.html#q7", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q8", n: "الاعتماد ومعاييره", href: "quality.html#q8", added: "2026-10-26" },
    { s: "quality", t: "quality", l: "q9", n: "الملف الطبي", href: "quality.html#q9", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "cardio", n: "القلب والضغط", href: "pharma.html#g-cardio", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "coag", n: "مضادات التخثر ومذيبات الجلطات", href: "pharma.html#g-coag", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "atb", n: "المضادات الحيوية", href: "pharma.html#g-atb", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "pain", n: "المسكنات ومضادات الالتهاب", href: "pharma.html#g-pain", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "resp", n: "الجهاز التنفسي", href: "pharma.html#g-resp", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "dig", n: "الجهاز الهضمي", href: "pharma.html#g-dig", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "cort", n: "الكورتيزون", href: "pharma.html#g-cort", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "diab", n: "السكري", href: "pharma.html#g-diab", added: "2026-10-26" },
    { s: "pharma", t: "pharma", l: "other", n: "غيرها", href: "pharma.html#g-other", added: "2026-10-26" },
    { s: "rea", t: "rea", l: "r1", n: "غازات الدم الشرياني ABG", href: "rea.html#r1", added: "2026-10-29" },
    { s: "rea", t: "rea", l: "r2", n: "غازات الدم (Gaz du sang) — دفتر الصف", href: "rea.html#r2", added: "2026-10-31" },
    { s: "rea", t: "rea", l: "r3", n: "المحاليل الوريدية (Les solutés de perfusion)", href: "rea.html#r3", added: "2026-10-31" },
    { s: "rea", t: "rea", l: "r4", n: "الصدمات (Les chocs)", href: "rea.html#r4", added: "2026-10-31" },
    { s: "rea", t: "rea", l: "r5", n: "التهوية الميكانيكية (Ventilation mécanique)", href: "rea.html#r5", added: "2026-11-07" },
    { s: "rea", t: "rea", l: "r6", n: "توقّف القلب والتنفّس (Arrêt cardio-respiratoire) + أهم 5 أدوية + ABCDE", href: "rea.html#r6", added: "2026-11-29" },
    { s: "rea", t: "rea", l: "r7", n: "الفرز (Triage) في الطوارئ والكوارث", href: "rea.html#r7", added: "2026-11-29" },
    { s: "rea", t: "rea", l: "r8", n: "القثطرة القلبية الرئوية (Swan-Ganz) والضغط الوريدي المركزي (PVC)", href: "rea.html#r8", added: "2026-11-29" },
    { s: "rea", t: "rea", l: "r9", n: "إزالة الرجفان (Défibrillation) مقابل تقويم النظم (Cardioversion)", href: "rea.html#r9", added: "2026-11-29" },
    { s: "geri", t: "geri", l: "g1", n: "تعريفات الشيخوخة وتغيّرات أجهزة الجسم مع العمر", href: "geri.html#g1", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g2", n: "تقييم المسن ودور الممرضة بدار رعاية المسنين", href: "geri.html#g2", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g3", n: "سوء التغذية، فقر الدم، الحرارة، الجفاف وضربة الشمس", href: "geri.html#g3", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g4", n: "التغيّرات النفسية والسقوط عند المسن", href: "geri.html#g4", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g5", n: "الفُصال العظمي، النقرس وهشاشة العظام", href: "geri.html#g5", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g6", n: "متلازمة عدم الحركة وقرحة الفراش", href: "geri.html#g6", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g7", n: "السلس البولي، سلس البراز والإمساك", href: "geri.html#g7", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g8", n: "اضطرابات النوم والغدة الدرقية وجارات الدرق", href: "geri.html#g8", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g9", n: "أمراض الجلد والاضطرابات العصبية", href: "geri.html#g9", added: "2026-10-30" },
    { s: "geri", t: "geri", l: "g10", n: "الأدوية، الأطراف الصناعية، الفم والجهاز الهضمي", href: "geri.html#g10", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c1", n: "الرعاية الصحية الأولية والمجتمع", href: "community.html#c1", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c2", n: "صحة المجتمع والرعاية المجتمعية على المستوى الوطني", href: "community.html#c2", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c3", n: "ممرضة صحة المجتمع: الدور والوظائف والرعاية المنزلية", href: "community.html#c3", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c4", n: "الصحة العامة والتخطيط الصحي، الأوبئة والأمراض المعدية", href: "community.html#c4", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c5", n: "التثقيف الصحي والصحة النفسية في المجتمع", href: "community.html#c5", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c6", n: "التعاون بين القطاعات والتحديات المستقبلية", href: "community.html#c6", added: "2026-10-30" },
    { s: "comm", t: "comm", l: "c7", n: "الصحة الوقائية ٢: السرطان، أمراض القلب، التدخين والإدمان", href: "community.html#c7", added: "2026-10-31" },
    { s: "comm", t: "comm", l: "c8", n: "الصحة الوقائية ٣: علم المناعة واللقاحات والفحوصات", href: "community.html#c8", added: "2026-10-31" },
    { s: "medsurg", t: "medsurg", l: "iv", n: "💉 التسريب الوريدي (Perfusion)", href: "medsurg.html#iv", added: "2026-10-30" },
    { s: "medsurg", t: "medsurg", l: "csh", n: "🩸 زراعة الخلايا الجذعية المكوّنة للدم (Transplantation de cellules souches hématopoïétiques)", href: "medsurg.html#csh", added: "2026-11-06" },
    { s: "medsurg", t: "medsurg", l: "fdv", n: "🕊️ رعاية نهاية الحياة (Soins de fin de vie)", href: "medsurg.html#fdv", added: "2026-11-06" },
    { s: "medsurg", t: "medsurg", l: "coro", n: "🫀 القسطرة القلبية (Coronarographie / Artériographie)", href: "medsurg.html#coro", added: "2026-11-07" },
    { s: "medsurg", t: "medsurg", l: "angio", n: "🎈 الرأب الوعائي (Angioplastie)", href: "medsurg.html#angio", added: "2026-11-07" }
    ]
  };
  /* ✂️ smaller lessons (Abdullah, Oct 27 2:39 PM: "long lessons with many sections put too much pressure on the student — split them,
     same content, more lessons is fine"). A long lesson is shown as parts «… — الجزء 1 / 2 / 3», each about one short reading
     (~1,500 letters). Nothing is added or removed: the page draws the lesson as before, then NursinLessons.splitPage() cuts its
     body into consecutive <details> at the child indices below (same structure in 🇫🇷, checked by the tests). Part 1 keeps the old
     anchor (cardio.html#infarctus), the next parts are #infarctus-p2, #infarctus-p3… The lesson quiz stays after the last part.
     SPLIT key = subject:lesson → index of the first child (of the lesson body; pharma: of its drug cards) of parts 2, 3, … */
  var SPLIT = {"prev:p4": [84, 151, 245], "prev:p5": [89, 195, 285], "hemato:h1": [8], "hemato:h3": [4], "comm:c7": [16, 43, 70, 84, 124, 151, 164, 176, 204, 219, 245, 258, 262, 272, 279, 290], "comm:c8": [44, 70, 89, 145, 189, 195, 209, 228, 241, 285, 316, 350], "rea:r1": [12, 25, 46, 52, 61], "rea:r2": [10], "rea:r3": [10], "rea:r4": [11, 20], "rea:r5": [24, 36], "mgmt:m3": [12, 17], "cardio:heart": [7], "cardio:infarctus": [11], "cardio:endomyo": [12], "cardio:ic": [7], "neuro:evaluation": [6], "neuro:examens": [10, 17], "neuro:avc": [13], "quality:q1": [39], "quality:q2": [23, 60, 86, 119, 135], "quality:q3": [33, 70, 83, 100], "quality:q4": [34], "quality:q5": [24, 67], "quality:q6": [12, 32, 70], "quality:q7": [21, 37], "quality:q8": [23, 43, 58, 71, 88], "quality:q9": [23], "law:l1": [8, 24], "pharma:cardio": [4, 8], "pharma:atb": [4, 8], "pharma:pain": [4], "pharma:resp": [2], "pharma:dig": [4], "geri:g1": [8, 23, 39, 52, 60, 75, 94], "geri:g2": [16, 33, 58], "geri:g3": [11, 22, 32, 38, 52, 60], "geri:g4": [7, 18, 30, 40], "geri:g5": [26], "geri:g6": [28], "geri:g7": [25, 52], "geri:g8": [31, 54], "geri:g9": [36, 75], "geri:g10": [17, 31, 47, 66], "comm:c1": [14, 19], "comm:c2": [15, 20, 23], "comm:c4": [5, 9, 26], "comm:c5": [29, 46, 61], "comm:c6": [17, 30, 53], "medsurg:iv": [10, 19, 29]};
  function groupOf(s) { var G = R.groups || {}, k; for (k in G) if (G[k].subs.indexOf(s) > -1) return k; return s; }   // 🏥 cardio → medsurg
  var RK = "nursin_read_v1", PK = "nursin_daylesson_v1";
  function dk() { var n = w.Nursin; return n && n.dayKey ? n.dayKey() : new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); }
  function addDays(k, n) { var t = new Date(k + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function base(x) { return x.s + ":" + (x.l || x.t); }
  function key(x) { return base(x) + (x.p ? "#" + x.p : ""); }
  function anchor(x) { return x.href.split("#")[1] || ""; }
  // the reading units: every lesson, a split one as its parts (R.list itself stays whole — the weekly exams read it)
  var P = R.parts = [];
  R.list.forEach(function (x) {
    var st = SPLIT[base(x)], a = anchor(x);
    if (!st || !a) return P.push(x);
    for (var i = 0; i <= st.length; i++) {
      var y = {}, k; for (k in x) y[k] = x[k];
      y.p = i + 1; y.of = st.length + 1; y.href = x.href.split("#")[0] + "#" + a + (i ? "-p" + (i + 1) : ""); P.push(y);
    }
  });
  function frOn(x) { return !!(w.Lang && w.Lang.fr && (!x || x.s !== "law")); }      // ⚖️ law stays Arabic
  function partWord(x) { return frOn(x) ? "Partie" : "الجزء"; }
  function label(x) { return x.n + (x.p ? " — " + partWord(x) + " " + x.p : ""); }
  // lessons that count as new on day `day`: added that day or the day before
  function fresh(day) { day = day || dk(); var y = addDays(day, -1); return R.list.filter(function (x) { return x.added && (x.added === day || x.added === y); }); }
  function readMap() { try { var o = JSON.parse(localStorage.getItem(RK) || "null"); if (!o || typeof o !== "object") return {}; var mig = false; Object.keys(o).forEach(function (k) { if (k.indexOf("comm:c7") === 0) { if (!o["prev:p4"]) o["prev:p4"] = o[k]; delete o[k]; mig = true; } else if (k.indexOf("comm:c8") === 0) { if (!o["prev:p5"]) o["prev:p5"] = o[k]; delete o[k]; mig = true; } }); if (mig) try { localStorage.setItem(RK, JSON.stringify(o)); } catch (x) {} return o; } catch (e) { return {}; } }
  // a part is read when it was read itself, or when the whole lesson was read before it was split (old ✅ keep counting)
  function isRead(x, m) { m = m || readMap(); return !!(m[key(x)] || (x.p && m[base(x)])); }
  function markRead(x, force) {
    var m = readMap(), k = key(x); if (isRead(x, m) && !force) return; m[k] = Date.now();
    try { localStorage.setItem(RK, JSON.stringify(m)); } catch (e) {}
    try { d.dispatchEvent(new CustomEvent("nursin:lesson-read", { detail: { k: k } })); } catch (e) {}
    rdPush();
  }
  /* 🎯 ONE small lesson a day in «أهداف اليوم» (Oct 27 2:38–2:42 PM: not all the new lessons at once). Today's lesson = the next
     unread part of a subject: the subject the student picked in the sheet («📖 درس اليوم من»), else the subjects in turn (one
     subject per day, skipping a subject with nothing left). It is fixed for the day once chosen (read → ✅, no second lesson), and
     the same on every device (synced goal rows: the done / smallest key wins). Pure part (tests run it): pick(day, readMap, subj). */
  function subjOrder() { return Object.keys(R.subjects); }
  function nextIn(s, m) { for (var i = 0; i < P.length; i++) if (P[i].s === s && !isRead(P[i], m)) return P[i]; return null; }
  function pick(day, m, subj) {
    day = day || dk(); m = m || {};
    if (subj && subj !== "all" && R.subjects[subj]) { var y = nextIn(subj, m); if (y) return y; }
    var S = subjOrder(), n = S.length, at = Math.floor(Date.parse(day + "T12:00:00Z") / 864e5) % n;
    for (var i = 0; i < n; i++) { var z = nextIn(S[(at + i) % n], m); if (z) return z; }
    return null;
  }
  function byKey(k) { for (var i = 0; i < P.length; i++) if (key(P[i]) === k) return P[i]; return null; }
  function prefs() { try { var o = JSON.parse(localStorage.getItem(PK) || "null"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function savePrefs(o) { try { localStorage.setItem(PK, JSON.stringify(o)); } catch (e) {} }
  function subject(s) { if (s === undefined) return prefs().subj || "all"; var o = prefs(); o.subj = s; if (o.d === dk() && o.k) { var x = byKey(o.k); if (x && !isRead(x) && s !== "all" && x.s !== s) delete o.k; } savePrefs(o); }
  // today's lesson; `seen` = lesson keys already on the synced goal list (another device chose one) and which of them are done
  function today(seen, doneMap) {
    var day = dk(), o = prefs(), m = readMap(), c = [], k;
    if (o.d === day && o.k && byKey(o.k)) c.push(o.k);
    (seen || []).forEach(function (s) { if (byKey(s) && c.indexOf(s) < 0) c.push(s); });
    if (!c.length) { var x = pick(day, m, o.subj); if (!x) return null; c.push(key(x)); }
    var dn = c.filter(function (s) { return (doneMap && doneMap["les:" + s]) || isRead(byKey(s), m); });
    k = (dn.length ? dn : c).sort()[0];
    if (o.d !== day || o.k !== k) { o.d = day; o.k = k; savePrefs(o); }
    return byKey(k);
  }
  function row(x, m) {
    if (!x) return null; var S = R.subjects[x.s] || {}, fr = frOn(x), gk = groupOf(x.s), GG = gk !== x.s && R.groups ? R.groups[gk] : null;
    if (GG && x.s !== gk) S = { ar: "Med-Surg · " + (S.ar || x.s), fr: "Med-Surg · " + (S.fr || x.s) };   // 🏥 القلب/الأعصاب/Henderson show under Med-Surg
    return { k: "les:" + key(x), e: "📖", n: (fr ? "Leçon du jour : " : "درس اليوم: ") + label(x), s: (fr ? (S.fr || x.s) : (S.ar || x.s)) + (x.p ? " · " + (fr ? "partie " + x.p + " sur " + x.of : "جزء " + x.p + " من " + x.of) : "") + (CLASSDAY[x.s] ? (fr ? " · avant le cours du " + DAYN[CLASSDAY[x.s]][1] : " · قبل حصّة " + DAYN[CLASSDAY[x.s]][0]) : (fr ? " · une courte lecture" : " · قراية قصيرة")), href: x.href, done: isRead(x, m) };
  }
  /* the 📖 goal row (pure — tests run it): ONE row, today's small lesson */
  function goals(day, m, subj) { m = m || {}; var x = pick(day, m, subj); return x ? [row(x, m)] : []; }

  /* 📅 the class timetable decides the lesson goals (Abdullah, Oct 27 3:35 PM — replaces the one-lesson rotation).
     Class days: Thursday = réa, ⚖️ law, 🏢 management · Friday = case study, cardio / neuro / henderson, surgical ·
     Saturday = community health, 💊 pharma, gerontology, psych, ✅ quality. Only the lessons Abdullah pins as «📌 هالأسبوع»
     on admin.html count (Firestore config/weekLessons {subj:{s:[lesson keys]}}, public read, admin write — rules v11); a subject
     with nothing pinned gives no lesson goal. How they are spread: the 🗓️ study windows below. */
  var CLASSDAY = { law: 4, mgmt: 4, rea: 4, cardio: 5, neuro: 5, henderson: 5, medsurg: 5, pharma: 6, quality: 6, geri: 6, comm: 6, prev: 6, hemato: 5, endo: 6 };   // Oct 30: + 🏥 medsurg (Fri), 👴 geri + 🏘️ comm (Sat)       // Thu 4 · Fri 5 · Sat 6
  var DAYN = { 4: ["الخميس", "jeudi"], 5: ["الجمعة", "vendredi"], 6: ["السبت", "samedi"] }, WK = "nursin_weekles_v1";
  function dow(day) { return new Date(Date.parse(day + "T12:00:00Z")).getUTCDay(); }
  function cleanAsg(a) {                                      // {s:[keys]} → only known subjects + real lesson keys
    var o = {}, s; a = a && typeof a === "object" ? a : {};
    for (s in CLASSDAY) if (Array.isArray(a[s])) { var ks = a[s].filter(function (k) { return R.list.some(function (x) { return base(x) === k; }); }); if (ks.length) o[s] = ks; }
    return o;
  }
  function weekLes(v) {                                       // the cached «📌 هالأسبوع» list (set = from Firestore)
    if (v !== undefined) { try { localStorage.setItem(WK, JSON.stringify({ subj: cleanAsg(v), t: Date.now() })); } catch (e) {} return; }
    try { var o = JSON.parse(localStorage.getItem(WK) || "null"); return cleanAsg(o && o.subj); } catch (e) { return {}; }
  }
  /* 🗓️ fixed study windows (Abdullah, Oct 27 5:28 PM): Thursday subjects are read Saturday→Wednesday, Friday subjects
     Sunday→Thursday, Saturday subjects Sunday→Friday; each window restarts after the class. Class days (Thu/Fri/Sat, at the
     institute 7:30–2:30) weigh half a free day, so they carry the least. Pinned unread parts of a class day's subjects are
     spread evenly over what is left of its window (taken in turn from each subject).
     ⚖️ light days (Abdullah, Oct 27 6:24 PM — «أهدافك اليوم 4/17», pins saved on a Tuesday crammed the whole week in): ONE cap for
     the whole day across all subjects — at most TOT[free] = 3 parts on a free day, TOT[class] = 2 on Thu/Fri/Sat — nearest class
     day first; no «last day gets everything» dump. What doesn't fit is never forced in: it shows as one optional row
     «📚 إضافي (إذا عندك وقت)» outside the count (extra()), and simply rolls on to the next days / the next window. */
  var WIN = { 4: [6, 0, 1, 2, 3], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] }, CAP = 3, TOT = { free: 3, cls: 2 }, MAXG = 6, PV = 2;
  function dayW(wd) { return wd >= 4 ? 0.5 : 1; }             // Thu 4, Fri 5, Sat 6 = class days
  function dayCap(day) { return dow(day || dk()) >= 4 ? TOT.cls : TOT.free; }
  // every class day whose window holds today, nearest class first: [{cd, un: unread pinned parts (in turn from each subject), share}]
  function groups(day, m, asg) {
    var wd = dow(day), gs = [];
    [4, 5, 6].forEach(function (cd) {
      var win = WIN[cd], at = win.indexOf(wd); if (at < 0) return;                     // outside this class day's window
      var lists = [], s;
      for (s in CLASSDAY) if (CLASSDAY[s] === cd && asg[s]) (function (ks, s) { var un = P.filter(function (x) { return x.s === s && ks.indexOf(base(x)) >= 0 && !isRead(x, m); }); if (un.length) lists.push(un); })(asg[s], s);
      var un = [], i; for (i = 0; lists.some(function (l) { return i < l.length; }); i++) lists.forEach(function (l) { if (i < l.length) un.push(l[i]); });
      if (!un.length) return;
      var sum = win.slice(at).reduce(function (a, d) { return a + dayW(d); }, 0);
      gs.push({ cd: cd, dist: (cd - wd + 7) % 7, un: un, share: Math.min(CAP, Math.ceil(un.length * dayW(wd) / sum - 1e-9)) });
    });
    return gs.sort(function (a, b) { return a.dist - b.dist; });
  }
  function plan(day, m, asg) {                                // pure (tests run it): today's counted parts, all subjects, ≤ dayCap
    day = day || dk(); m = m || {}; asg = cleanAsg(asg); var out = [], cap = dayCap(day);
    groups(day, m, asg).forEach(function (g) { out = out.concat(g.un.slice(0, g.share)); });
    return out.slice(0, cap);
  }
  function extra(day, m, asg, not) {                          // pure: the optional rest («📚 إضافي»), nearest class first, never counted
    day = day || dk(); m = m || {}; asg = cleanAsg(asg); not = not || []; var out = [];
    groups(day, m, asg).forEach(function (g) { g.un.forEach(function (x) { if (not.indexOf(key(x)) < 0) out.push(x); }); });
    return out;
  }
  function windowOf(s) { var c = CLASSDAY[s]; return c ? WIN[c].slice() : null; }
  function hashAsg(a) { return JSON.stringify(cleanAsg(a)); }
  /* today's list, kept for the whole day (reading ahead doesn't pull more in). `seen` = lesson keys another device put on today's
     synced list, `doneMap` = today's synced done map, `room` = how many lesson parts fit today (goals.js: total ≈ MAXG goals).
     Parts already finished today (on this device's list or another device's) always stay on it and count as ✅, even past the cap. */
  function todayPlan(seen, doneMap, room) {
    var day = dk(), o = prefs(), asg = weekLes(), h = hashAsg(asg), m = readMap(), ks;
    function dn(k) { var x = byKey(k); return !!x && (!!(doneMap && doneMap["les:" + k]) || isRead(x, m)); }
    var prev = (o.d === day && Array.isArray(o.ks) ? o.ks : []).concat(seen || []).filter(function (k, i, a) { return a.indexOf(k) === i && dn(k); });
    if (o.v === PV && o.d === day && o.h === h && Array.isArray(o.ks)) ks = o.ks.filter(byKey);
    else ks = plan(day, m, asg).map(key);
    prev.forEach(function (k) { if (ks.indexOf(k) < 0) ks.unshift(k); });
    if (o.v !== PV || o.d !== day || o.h !== h || JSON.stringify(o.ks) !== JSON.stringify(ks)) { o.v = PV; o.d = day; o.h = h; o.ks = ks; delete o.k; savePrefs(o); }
    var r = room == null ? dayCap(day) : Math.min(room, dayCap(day)), left = Math.max(0, r - ks.filter(dn).length);
    return ks.filter(function (k) { return dn(k) || left-- > 0; }).map(byKey).filter(Boolean);
  }
  // the optional row: the rest of the pinned parts that don't fit today (null when nothing is left)
  function extraRow(not) {
    var fr = frOn({}), x = extra(dk(), readMap(), weekLes(), not || []); if (!x.length) return null;
    return { k: "xtra", e: "📚", opt: true, n: fr ? "En plus (si tu as le temps)" : "إضافي (إذا عندك وقت)", s: (fr ? x.length + " partie" + (x.length > 1 ? "s" : "") + " · " : x.length + (x.length === 1 ? " جزء" : x.length === 2 ? " جزئين" : " أجزاء") + " · ") + label(x[0]) + (fr ? " · pas compté" : " · مش محسوب"), href: x[0].href, done: false };
  }
  function classDayOf(s) { var c = CLASSDAY[s]; return c ? DAYN[c] : null; }
  w.NursinLessons = { list: R.list, parts: P, subjects: R.subjects, SPLIT: SPLIT, fresh: fresh, goals: goals, pick: pick, today: today, row: row, label: label, key: key, base: base,
    isRead: isRead, markRead: markRead, readMap: readMap, subject: subject, splitPage: splitPage, KEY: RK, PKEY: PK,
    CLASSDAY: CLASSDAY, groups: R.groups || {}, groupOf: groupOf, WIN: WIN, CAP: CAP, TOT: TOT, MAXG: MAXG, dayCap: dayCap, windowOf: windowOf, plan: plan, extra: extra, extraRow: extraRow, todayPlan: todayPlan, weekLes: weekLes, classDayOf: classDayOf, WKEY: WK };
  if (!d || !d.addEventListener) return;

  /* ✂️ cut a drawn lesson into its parts (idempotent). el = the lesson's <details>; its body = .tbody */
  function splitOne(x0) {
    var st = SPLIT[base(x0)], el = d.getElementById(anchor(x0));
    if (!st || !el || el.tagName !== "DETAILS" || el.getAttribute("data-split")) return;
    var body = el.querySelector(".tbody"), sum = el.querySelector("summary"); if (!body || !sum) return;
    var kids = [].slice.call(body.children); if (kids.length <= st[st.length - 1]) return;     // not the expected lesson: leave it whole
    var cuts = [0].concat(st, [kids.length]), prev = el, fr = frOn(x0);
    el.setAttribute("data-split", "1");
    var tag = function (det, n) { var b = det.querySelector("summary .t b") || det.querySelector("summary"); var s = d.createElement("span"); s.className = "lpart"; s.setAttribute("data-nofr", ""); s.textContent = " — " + (fr ? "Partie " : "الجزء ") + n + "/" + (cuts.length - 1); b.appendChild(s); };
    for (var i = 1; i < cuts.length - 1; i++) {
      var det = d.createElement("details"); det.className = el.className; det.id = el.id + "-p" + (i + 1); det.setAttribute("data-split", "1");
      det.appendChild(sum.cloneNode(true)); var nb = d.createElement("div"); nb.className = body.className; det.appendChild(nb);
      kids.slice(cuts[i], cuts[i + 1]).forEach(function (k) { nb.appendChild(k); });
      tag(det, i + 1); prev.parentNode.insertBefore(det, prev.nextSibling); prev = det;
    }
    tag(el, 1);
  }
  function splitPage() { R.list.forEach(function (x) { if (here(x)) splitOne(x); }); }

  /* 📖 reading tracker: every part on this page. Read = ~60 s with the (open) part on screen, or its top and end both seen with ≥15 s */
  function here(x) { var p = x.href.split("#")[0], path = location.pathname.split("/").pop() || "index.html"; return p === path; }
  function track() {
    var mine = P.filter(function (x) { return here(x) && x.href.indexOf("#") > 0; }); if (!mine.length) return;
    var st = mine.map(function () { return { sec: 0, top: false, end: false, done: false }; }), t = setInterval(function () {
      if (d.visibilityState && d.visibilityState !== "visible") return;
      var left = 0, H = w.innerHeight || 700;
      mine.forEach(function (x, i) {
        var s = st[i]; if (s.done) return; left++;
        var el = d.getElementById(anchor(x)); if (!el || (el.tagName === "DETAILS" && !el.open)) return;
        var r = el.getBoundingClientRect(); if (!(r.bottom > 60 && r.top < H - 60) || r.height < 40) return;
        s.sec++; if (r.top > -120 && r.top < H) s.top = true; if (r.bottom > 0 && r.bottom <= H) s.end = true;
        if (s.sec >= 60 || (s.top && s.end && s.sec >= 15)) { s.done = true; markRead(x, true); }
      });
      if (!left) clearInterval(t);
    }, 1000);
  }
  /* ☁️ read lessons follow the account too (users/{uid}.lessonsRead {key: ts}, merged both ways on sign-in; rules v10 allow the owner
     to merge a field), so «درس اليوم» doesn't hand the phone a lesson already read on the iMac */
  var rdT = 0;
  function fbA() { var A = w.NursinFB; return A && A.user && A.fs && A.db ? A : null; }
  function rdPush() {
    if (!fbA()) return; clearTimeout(rdT);
    rdT = setTimeout(function () { var A = fbA(); if (!A) return; A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { lessonsRead: readMap() }, { merge: true }).catch(function () {}); }, 2000);
  }
  d.addEventListener("nursin:auth", function (e) {
    if (!(e.detail && e.detail.signedIn)) return;
    setTimeout(function () {
      var A = fbA(); if (!A) return;
      A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (s) {
        var r = (s.exists() && s.data().lessonsRead) || {}, m = readMap(), add = false, more = false, k;
        for (k in r) if (!m[k] && typeof k === "string" && k.length < 60) { m[k] = +r[k] || Date.now(); add = true; }
        for (k in m) if (!r[k]) more = true;
        if (add) { try { localStorage.setItem(RK, JSON.stringify(m)); } catch (x) {} try { d.dispatchEvent(new CustomEvent("nursin:lesson-read", { detail: { sync: 1 } })); } catch (x) {} }
        if (more) rdPush();
      }, function () {});
    }, 1500);
  });
  // 📌 this week's pinned lessons (config/weekLessons, public read) — fetched on every page after auth settles, at most every 10 min
  var wkAt = 0;
  function wkPull(force) {
    var A = w.NursinFB; if (!A || !A.fs || !A.db) return;
    if (!force && Date.now() - wkAt < 6e5) return; wkAt = Date.now();
    A.fs.getDoc(A.fs.doc(A.db, "config", "weekLessons")).then(function (s) {
      var before = JSON.stringify(weekLes()); weekLes(s.exists() ? (s.data().subj || {}) : {});
      if (JSON.stringify(weekLes()) !== before) try { d.dispatchEvent(new CustomEvent("nursin:weekles")); } catch (x) {}
    }, function (e) { if (!(e && e.code === "permission-denied")) console.warn("nursin: week lessons", e && e.code); });   // denied = rules v11 not published yet
  }
  d.addEventListener("nursin:auth", function () { setTimeout(function () { wkPull(); }, 900); });
  w.addEventListener && w.addEventListener("focus", function () { wkPull(); });
  w.NursinLessons.wkPull = wkPull;
  // finishing the lesson's own quiz counts as read too (quiz.js sends set = topic / subject and les = lesson)
  d.addEventListener("nursin:quiz-done", function (e) {
    var x = e.detail || {}; if (!x.set || x.exam || x.challenge) return;
    P.forEach(function (l) { if (l.l ? (l.t === x.set && l.l === x.les) : (l.t === x.set && !x.les)) markRead(l, true); });
  });
  // a goal link like law.html#l2: the law / mgmt / quality / pharma lessons are drawn by script after app.js looked at the hash,
  // so open + scroll to the lesson once it exists (tries for ~4 s)
  function openHash() {
    var id = decodeURIComponent((location.hash || "").slice(1)); if (!id) return; var n = 0;
    (function go() { var el = d.getElementById(id); if (el) { if (el.tagName === "DETAILS" && !el.open) { el.open = true; setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 60); } return; } if (++n < 20) setTimeout(go, 200); })();
  }
  // 📌 home card «دروس هالأسبوع وأهدافك» (Oct 28 home reorg): the lessons Abdullah pinned this week, ✅ once read, + today's goals sheet
  // ⏱️ today's active study minutes, lesson reading included (Oct 29 6:14 AM) — the record assets/studytime.js keeps for the board
  function stMins() {
    try { var o = JSON.parse(localStorage.getItem("nursin_stact_v1") || "null");
      return o && o.d === dk() ? Math.floor(Math.max(o.s | 0, o.r | 0) / 60) : 0; } catch (e) { return 0; }
  }
  function homeWeek() {
    var el = d.getElementById("wkles"); if (!el) return;if(!d.getElementById("exprephome")){var ep=d.createElement("p");ep.id="exprephome";ep.style.margin="8px 0";ep.innerHTML="<a class='btn pri' style='width:100%;text-align:center' href='exam-prep.html'>📅 خطة ليلة الامتحان ومصحّح الكتابي (/20) ✍️</a>";el.parentNode.insertBefore(ep,el.nextSibling);} 
    var w = weekLes(), m = readMap(), rows = [], s;
    for (s in w) (w[s] || []).forEach(function (k) { var x = R.list.find(function (y) { return base(y) === k; }); if (x) rows.push(x); });
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    el.hidden = false;
    var mn = stMins();
    el.innerHTML = "<h2>📌 دروس هالأسبوع ودرس اليوم</h2>" + (mn ? '<p class="small wkmin">⏱️ درست اليوم ' + mn + " د (قراءة الدروس والكويز)</p>" : "") + (rows.length
      ? '<ul class="wkl">' + rows.slice(0, 12).map(function (x) { var r = isRead(x, m); return '<li' + (r ? ' class="ok"' : "") + '><a href="' + esc(x.href) + '">' + (r ? "✅ " : "📖 ") + esc(x.n) + "</a></li>"; }).join("") + "</ul>"
      : '<p class="small">لسّا ما في دروس مثبّتة هالأسبوع' + (w && Object.keys(w).length ? "" : " (بتبين بعد ما تسجّل دخول)") + ".</p>") +
      '<p><button class="btn pri sm" type="button" id="wkgoals">🧭 مسار اليوم</button> <a class="btn sm" href="quiz.html">📝 الكويز</a></p>';
    d.getElementById("wkgoals").addEventListener("click", function () { location.href = "index.html#path"; });   // 30e: goals = «🧭 مسار اليوم»
  }
  d.addEventListener("nursin:weekles", homeWeek); d.addEventListener("nursin:lesson-read", homeWeek); d.addEventListener("nursin:study", homeWeek);
  w.addEventListener("load", function () { if (stMins()) homeWeek(); });   // Beirut day from account.js once it ran
  var stShown = -1; w.addEventListener("storage", function (e) { if (e.key === "nursin_stact_v1" && d.getElementById("wkles") && stMins() !== stShown) { stShown = stMins(); homeWeek(); } });
  w.NursinLessons.homeWeek = homeWeek;
  function boot() { splitPage(); openHash(); track(); homeWeek(); }
  w.addEventListener("hashchange", openHash);
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
if (typeof window !== "undefined" && window.Lang) { Lang.fix("NLESSONS"); }   // 🇫🇷 Français seulement (assets/lang.js)
/* 📖 30o «كمّل من وين وقفت» (Abdullah, Nov 8 2026 8:58 AM: «بدي ب راس الصفحة يبين وين كنت عم بدرس ل ارجع كفي إذا طلعت»).
   TRACK — on any page that holds lessons of the registry (NursinLessons.parts: cardio, neuro, henderson, medsurg, law, mgmt, quality, pharma,
   rea, geri, community…; home, games, quiz, admin, hifzi… hold none, so nothing is recorded there): the part on screen, the heading he is
   under (h2–h4 of that part), his offset from it and scrollY → localStorage nursin_resume_v1, ~1 s after scrolling stops and on
   pagehide / tab hidden (only once he scrolled on this page). Done = ≥ 95 % of the part seen → the bar offers the next part of the subject.
   ☁️ also users/{uid}.resume (rules v22 allow the owner to merge any field on his own doc, the same way lessonsRead / onb sync); the newer wins.
   HOME — assets/home.js puts NursinResume.html() under the chips (above the 🏥 strip): hidden with nothing saved, after 14 days, or after ✕
   (✕ hides THIS lesson until he opens another one). RESTORE — the tap sets sessionStorage nursin_resume_go; the lesson page opens the part,
   scrolls to the heading, then fine-adjusts by the stored offset (fallback: stored scrollY), re-applied for ~1.5 s for late content. */
(function (w, d) {
  if (!w || w.NursinResume) return;
  var KEY = "nursin_resume_v1", XKEY = "nursin_resume_x_v1", GO = "nursin_resume_go", MAXAGE = 14 * 864e5, HS = "h2,h3,h4";
  function ls(k, v) { try { if (v === undefined) return JSON.parse(w.localStorage.getItem(k) || "null"); if (v === null) w.localStorage.removeItem(k); else w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clip(s, n) { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function L() { return w.NursinLessons || null; }
  function pageOf(u) { return String(u || "").split("#")[0].split("?")[0].split("/").pop() || "index.html"; }
  function path() { try { return pageOf(w.location.pathname); } catch (e) { return "index.html"; } }
  function partsOn(pg) { var N = L(); return N && N.parts ? N.parts.filter(function (x) { return x.href.indexOf("#") > 0 && pageOf(x.href) === pg; }) : []; }
  function pageLes(pg) {                                      // a lesson page with no anchors (henderson.html): the whole <main> is one record
    var N = L(), P = N && N.parts ? N.parts : [], i;
    for (i = 0; i < P.length; i++) if (P[i].href === pg) { var S = (N.subjects || {})[P[i].s]; return [{ s: P[i].s, href: pg, n: S ? S.ar : P[i].n, whole: 1 }]; }
    return [];
  }
  function onPage(pg) { var a = partsOn(pg); return a.length ? a : pageLes(pg); }
  function isLessonPage(pg) { return onPage(pg || path()).length > 0; }
  function title(x) { if (x.whole) return x.n; var N = L(); try { return N && N.label ? N.label(x) : x.n; } catch (e) { return x.n; } }
  function nextOf(href) {                                     // the next part / lesson of the same subject (registry order), or null
    var N = L(), P = N && N.parts ? N.parts : [], i, at = -1;
    for (i = 0; i < P.length; i++) if (P[i].href === href) { at = i; break; }
    if (at < 0) return null;
    for (i = at + 1; i < P.length; i++) if (P[i].s === P[at].s) return { u: P[i].href, t: title(P[i]) };
    return null;
  }
  function make(x, o) {                                       // the record kept for the bar; o = { h, hi, off, y, pct, ts }
    var done = (o.pct || 0) >= 0.95;
    return { u: x.href, s: x.s, t: clip(title(x), 70), h: clip(o.h || "", 50), hi: o.hi == null ? -1 : o.hi, off: Math.round(o.off || 0), y: Math.max(0, Math.round(o.y || 0)), pct: Math.round(Math.min(1, Math.max(0, o.pct || 0)) * 100) / 100, done: done, nx: done ? nextOf(x.href) : null, ts: o.ts || Date.now() };
  }
  function get() { var r = ls(KEY); return r && typeof r === "object" && r.u && r.t ? r : null; }
  function live(r, now) { return !!(r && r.ts && (now || Date.now()) - r.ts <= MAXAGE && r.ts <= (now || Date.now()) + 6e4); }
  function FR() { return !!(w.Lang && w.Lang.fr); }
  function html(now, r, x) {                                  // '' = no bar
    r = r === undefined ? get() : r; x = x === undefined ? ls(XKEY) : x;
    if (!live(r, now) || (x && x === r.u)) return "";
    var subj = (L() && L().subjects && L().subjects[r.s]) || null, fr = FR(), href, txt;
    if (r.done) {
      href = r.nx ? r.nx.u : (subj ? subj.page : pageOf(r.u));
      txt = '<b>✅ ' + (fr ? "Terminé" : "خلّصت") + '</b> <bdi>' + esc(r.t) + '</bdi> · ' + (r.nx ? (fr ? "Suivant : " : "ابدأ الجاي: ") + '<bdi>' + esc(r.nx.t) + '</bdi>' : (fr ? "🎉 toute la matière" : "🎉 خلّصت كل دروس المادة"));
    } else {
      href = r.u;
      txt = '<b>📖 ' + (fr ? "Reprends :" : "كمّل من وين وقفت:") + '</b> <bdi>' + esc(r.t) + '</bdi>' + (r.h ? ' · <bdi>' + esc(r.h) + '</bdi>' : "");
    }
    return '<div class="rsm glass' + (r.done ? " done" : "") + '" data-rsmbar><a class="rsma" href="' + esc(href) + '"' + (r.done ? "" : " data-rsmgo") + '><span class="rsmt">' + txt + '</span></a>' +
      '<button type="button" class="rsmx" data-rsmx aria-label="' + (fr ? "Masquer" : "سكّر") + '">✕</button></div>';
  }
  function hide() { var r = get(); if (r) ls(XKEY, r.u); }
  function targetY(r, el) {                                   // where to scroll on a lesson page; el = the part element (or null)
    if (!el || !el.getBoundingClientRect) return r.y;
    if (el.tagName === "DETAILS" && !el.open) return Math.max(0, Math.round(el.getBoundingClientRect().top + (w.pageYOffset || 0)));   // still closed (or locked): its title
    var sy = w.pageYOffset || 0, hs = el.querySelectorAll ? [].slice.call(el.querySelectorAll(HS)) : [], h = null, i;
    if (r.hi >= 0) { h = hs[r.hi] && clip(hs[r.hi].textContent, 50) === r.h ? hs[r.hi] : null; for (i = 0; !h && r.h && i < hs.length; i++) if (clip(hs[i].textContent, 50) === r.h) h = hs[i]; }
    var ref = h || el; return Math.max(0, Math.round(ref.getBoundingClientRect().top + sy + (h || r.hi < 0 ? r.off : 0)));
  }
  var api = w.NursinResume = { KEY: KEY, XKEY: XKEY, GO: GO, MAXAGE: MAXAGE, get: get, live: live, make: make, nextOf: nextOf, html: html, hide: hide, isLessonPage: isLessonPage, targetY: targetY, pageOf: pageOf };
  if (!d || !d.addEventListener) return;

  /* ☁️ account copy */
  var pT = 0, lastPush = 0;
  function fbA() { var A = w.NursinFB; return A && A.user && A.fs && A.db ? A : null; }
  function push(now) {
    clearTimeout(pT);
    var go = function () { var A = fbA(), r = get(); if (!A || !r) return; lastPush = Date.now(); try { A.fs.setDoc(A.fs.doc(A.db, "users", A.user.uid), { resume: r }, { merge: true }).catch(function () {}); } catch (e) {} };
    if (now || Date.now() - lastPush > 20000) go(); else pT = setTimeout(go, 20000);
  }
  function paintHome() {                                      // swap the bar in place on home (after a pull)
    var top = d.querySelector("#hz .hztop"); if (!top) return;
    var old = top.querySelector("[data-rsmbar]"), h = html(), box = d.createElement("div"); box.innerHTML = h;
    if (old) old.parentNode.removeChild(old);
    if (box.firstChild) top.appendChild(box.firstChild);
  }
  d.addEventListener("nursin:auth", function (e) {
    if (!(e.detail && e.detail.signedIn)) return;
    setTimeout(function () {
      var A = fbA(); if (!A) return;
      try { A.fs.getDoc(A.fs.doc(A.db, "users", A.user.uid)).then(function (s) {
        var c = s && s.exists && s.exists() ? s.data().resume : null, r = get();
        if (c && c.u && c.t && typeof c.ts === "number" && (!r || c.ts > r.ts)) { ls(KEY, c); paintHome(); }
        else if (r && (!c || r.ts > c.ts)) push(true);
      }, function () {}); } catch (x) {}
    }, 1800);
  });

  /* home: ✕ and the tap */
  d.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var b = t.closest("[data-rsmx]");
    if (b) { e.preventDefault(); hide(); var bar = b.closest("[data-rsmbar]"); if (bar && bar.parentNode) bar.parentNode.removeChild(bar); return; }
    if (t.closest("[data-rsmgo]")) { var r = get(); try { if (r) w.sessionStorage.setItem(GO, JSON.stringify({ u: r.u, ts: Date.now() })); } catch (x) {} }
  });

  var mine = onPage(path()); if (!mine.length) return;          // not a lesson page: nothing is tracked here

  /* restore after the tap */
  var restoring = false;
  (function () {
    var g = null; try { g = JSON.parse(w.sessionStorage.getItem(GO) || "null"); w.sessionStorage.removeItem(GO); } catch (x) {}
    var r = get(); if (!g || !r || g.u !== r.u || Date.now() - g.ts > 60000 || pageOf(r.u) !== path()) return;
    restoring = true;
    var a = r.u.split("#")[1], t0 = Date.now(), stop = false, last = -1, calm = t0, quit = function () { stop = true; };
    ["touchstart", "wheel", "keydown"].forEach(function (ev) { w.addEventListener(ev, quit, { passive: true, once: true }); });
    (function step() {                                        // re-applied every 120 ms: at least 1.5 s, then until the page holds still 0.7 s (max 5 s)
      if (stop) { restoring = false; return; }
      var el = a ? d.getElementById(a) : d.getElementById("main"), now = Date.now();
      if (el && el.tagName === "DETAILS" && !el.open) el.open = true;
      var y = targetY(r, el); if (Math.abs(y - last) > 2) { last = y; calm = now; }
      try { if (Math.abs((w.pageYOffset || 0) - y) > 2) w.scrollTo(0, y); } catch (x) {}
      if (now - t0 < 1500 || (now - calm < 700 && now - t0 < 5000)) setTimeout(step, 120); else restoring = false;
    })();
  })();

  /* track */
  var moved = false, sT = 0;
  function cur() {
    var H = w.innerHeight || 700, probe = Math.min(160, H * 0.3), best = null, i;
    for (i = 0; i < mine.length; i++) {
      var el = mine[i].whole ? d.getElementById("main") : d.getElementById(mine[i].href.split("#")[1]); if (!el || (el.tagName === "DETAILS" && !el.open)) continue;
      var rc = el.getBoundingClientRect(); if (rc.height < 40) continue;
      if (rc.top <= probe && rc.bottom > probe) return { x: mine[i], el: el, rc: rc };
      if (!best && rc.top > probe && rc.top < H * 0.6) best = { x: mine[i], el: el, rc: rc };
    }
    return best;
  }
  function save() {
    if (restoring) return;
    var c = cur(); if (!c) return;
    var H = w.innerHeight || 700, sy = w.pageYOffset || 0, hs = [].slice.call(c.el.querySelectorAll(HS)), hi = -1, i;
    for (i = 0; i < hs.length; i++) { var t = hs[i].getBoundingClientRect().top; if (t <= 110) hi = i; else break; }
    var ref = hi >= 0 ? hs[hi] : c.el, off = sy - (ref.getBoundingClientRect().top + sy);
    var pct = (H - c.rc.top) / c.rc.height, old = get();
    if (old && old.u === c.x.href && old.done && pct < 0.95) pct = Math.max(pct, 0.95);   // finished stays finished while he re-reads it
    var r = make(c.x, { h: hi >= 0 ? hs[hi].textContent : "", hi: hi, off: off, y: sy, pct: pct });
    ls(KEY, r); if (old && old.u !== r.u) ls(XKEY, null);   // ✕ lasts until he opens another lesson
    push(false);
  }
  w.addEventListener("scroll", function () { moved = true; if (sT) return; sT = setTimeout(function () { sT = 0; save(); }, 1000); }, { passive: true });
  w.addEventListener("pagehide", function () { if (moved) { save(); push(true); } });
  d.addEventListener("visibilitychange", function () { if (d.visibilityState === "hidden" && moved) { save(); push(true); } });
})(typeof window !== "undefined" ? window : this, typeof document !== "undefined" ? document : null);
