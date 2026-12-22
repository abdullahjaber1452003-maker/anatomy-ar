/* 🎨 «كوميكس» — short comic strips that teach one idea of a lesson in 4–6 panels (Abdullah, Dec 22 2026).
   Written ONLY from the site's own lesson content, Lebanese Arabic + French (fr for «Français seulement»).
   Each strip: key -> { t: title, sub: subtitle, foot: take-away, panels: [ { cap: caption, scene: emoji, items: [ { who: nurse|student|patient, say: text } ] } ] }
   Every text field is { ar, fr }. Drawn by assets/comics.js into any element with data-comic="<key>". */
window.COMICS = {
  "endo-hypo": {
    t: { ar: "هبوط السكر: قاعدة ١٥–١٥", fr: "Hypoglycémie : la règle 15–15" },
    sub: { ar: "كوميكس من درس الغدد الصمّ والسكري · جناح الباطنية", fr: "BD du cours Endocrinologie · service de médecine" },
    foot: { ar: "القاعدة: ١٥ غرام سكر ← انتظر ١٥ دقيقة ← عيد الفحص.", fr: "La règle : 15 g de sucre → 15 minutes → recontrôle." },
    panels: [
      {
        cap: { ar: "٧:٠٠ الصبح · جناح الباطنية", fr: "7 h du matin · service de médecine" },
        scene: "🏥",
        items: [
          { who: "patient", say: { ar: "دخت فجأة… وعرفقي عم يرجف، وعرقي بارد!", fr: "J'ai eu un vertige… mes mains tremblent et je suis en sueur !" } },
          { who: "nurse", say: { ar: "رجفة، تعرّق، دوخة… أول شي بيفكر فيه التمريض: هبوط سكر!", fr: "Tremblements, sueurs, vertiges… en soins infirmiers on pense d'abord à une hypoglycémie !" } }
        ]
      },
      {
        cap: { ar: "الإجراء الأول: الفحص", fr: "Premier geste : la glycémie" },
        scene: "🩸",
        items: [
          { who: "nurse", say: { ar: "ما منخمّن أبداً — ناخد glycémie فوراً!", fr: "On ne devine jamais : glycémie capillaire tout de suite !" } },
          { who: "student", say: { ar: "الجهاز قرأ ٤٥ mg/dL…", fr: "Le lecteur affiche 45 mg/dL…" } }
        ]
      },
      {
        cap: { ar: "القاعدة الذهبية ١٥–١٥", fr: "La règle d'or 15–15" },
        scene: "🧮",
        items: [
          { who: "nurse", say: { ar: "أقل من ٧٠ = hypoglycémie. المريض واعي؟ عطيه ١٥ غرام سكر سريع: ٣ ملاعق سكر أو نصّ كاس عصير.", fr: "Moins de 70 = hypoglycémie. Patient conscient ? 15 g de sucre rapide : 3 cuillères de sucre ou un demi-verre de jus." } }
        ]
      },
      {
        cap: { ar: "١٥ دقيقة… وعيد الفحص", fr: "15 minutes… puis on recontrôle" },
        scene: "⏱️",
        items: [
          { who: "nurse", say: { ar: "لا تعطيه شوكولا أو حليب — الدهن بيبطّئ الامتصاص! عيد الفحص بعد ربع ساعة، وإذا لسا واطي كرّري الـ ١٥ غرام.", fr: "Pas de chocolat ni de lait : le gras ralentit l'absorption ! Recontrôle après 15 min ; si c'est encore bas, on répète les 15 g." } }
        ]
      },
      {
        cap: { ar: "إذا ما تحسّن أو ما كان واعي", fr: "S'il ne s'améliore pas ou s'il est inconscient" },
        scene: "🚨",
        items: [
          { who: "nurse", say: { ar: "مريض غير واعي؟ ممنوع تحطي شي بتمّو! perfusion D10% والطبيب فوراً. وبعد ما يتحسّن: وجبة فيها كارب.", fr: "Patient inconscient ? Rien par la bouche ! Perfusion D10 % et médecin tout de suite. Après amélioration : une collation glucidique." } }
        ]
      }
    ]
  }
};
