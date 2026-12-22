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

/* 🎨 strips 2-4 (Dec 22 2026): cardio (IDM), réanimation (CPR), pharmacologie (Héparine / AVK antidotes). */
window.COMICS["cardio-idm"] = {
  t: { ar: "وجع الصدر: جلطة ولا ذبحة؟", fr: "Douleur thoracique : infarctus ou angor ?" },
  sub: { ar: "كوميكس من درس القلب · Cardiologie", fr: "BD du cours Cardiologie" },
  foot: { ar: "القاعدة: وجع صدر أكتر من ٢٠ دقيقة ما بيروح بالراحة = جلطة لحد ما يثبت العكس.", fr: "La règle : douleur > 20 min qui ne cède pas au repos = infarctus jusqu'à preuve du contraire." },
  panels: [
    { cap: { ar: "الطوارئ · ٧:٤٠ الصبح", fr: "Urgences · 7 h 40" }, scene: "🚑", items: [
      { who: "patient", say: { ar: "وجع بصدري من ٤٥ دقيقة… نازل عالإيد الشمال وعم يتعرّق!", fr: "Douleur thoracique depuis 45 min… irradie au bras gauche, je transpire !" } },
      { who: "nurse", say: { ar: "وجع عاصر + إيد شمال + تعرّق = فكّر جلطة أول شي، مش حرقة معدة!", fr: "Douleur serrée + bras gauche + sueurs = penser infarctus d'abord, pas reflux !" } }
    ] },
    { cap: { ar: "أول شي: ECG خلال ١٠ دقايق", fr: "D'abord : ECG en 10 minutes" }, scene: "📈", items: [
      { who: "student", say: { ar: "الـ ECG طلع ST مرتفعة بـ II و III و aVF!", fr: "L'ECG montre un ST élevé en II, III et aVF !" } },
      { who: "nurse", say: { ar: "ST elevation = infarctus حاد. كل دقيقة بتأخّر فيها = عضلة قلب بتضيع. هيدا المبدأ اسمه «الوقت هو العضلة».", fr: "ST élevé = infarctus aigu. Chaque minute perdue = du muscle cardiaque perdu. « Le temps c'est du muscle »." } }
    ] },
    { cap: { ar: "شو منعمل بهالأثناء", fr: "Pendant ce temps" }, scene: "💊", items: [
      { who: "nurse", say: { ar: "ECG مراقبة، Aspirine، ومونيتور. الـ Trinitrine بس إذا الضغط منيح والطبيب قرر — ما بتشخّص ولا بتعالج لحالها.", fr: "Monitoring, aspirine, scope. Dérivé nitré seulement si la tension le permet et sur décision du médecin." } }
    ] },
    { cap: { ar: "الدرس من هالقصة", fr: "À retenir" }, scene: "🧠", items: [
      { who: "nurse", say: { ar: "الجلطة بتعطي وجع طويل ما بيروح بالراحة، والذبحة المستقرة بتخفّ بأقل من ١٠ دقايق. الـ Troponine بتتأخر — الـ ECG بيقرر قبلها.", fr: "Infarctus : douleur longue qui ne cède pas au repos. Angor stable : soulagé en < 10 min. La troponine retarde, l'ECG décide d'abord." } }
    ] }
  ]
};
window.COMICS["rea-cpr"] = {
  t: { ar: "CPR: ٣٠ و٢ بلا ما توقف", fr: "RCP : 30 et 2 sans s'arrêter" },
  sub: { ar: "كوميكس من درس الإنعاش · Réanimation", fr: "BD du cours Réanimation" },
  foot: { ar: "الذهبية: ضغطات نوعية أسرع من كل التنفّس.", fr: "L'essentiel : des compressions de qualité avant tout." },
  panels: [
    { cap: { ar: "غرفة ١٢ · المريض وقع", fr: "Chambre 12 · le patient s'effondre" }, scene: "🫀", items: [
      { who: "nurse", say: { ar: "فقد وعي! نادي مساعدة وجيب الـ défibrillateur، وبلّش ضغطات صدر فوراً.", fr: "Inconscient ! Appelez à l'aide, prenez le défibrillateur, et commencez les compressions." } }
    ] },
    { cap: { ar: "الأرقام اللي بتنحفظ", fr: "Les chiffres" }, scene: "🔢", items: [
      { who: "nurse", say: { ar: "٣٠ ضغطة و٢ تنفّس، بمعدل ١٠٠–١٢٠ بالدقيقة، عمق ٥–٦ سم، وبلا ما توقف.", fr: "30 compressions / 2 insufflations, 100–120/min, 5–6 cm de profondeur, sans s'arrêter." } }
    ] },
    { cap: { ar: "وصل الـ DAE", fr: "Le défibrillateur arrive" }, scene: "⚡", items: [
      { who: "student", say: { ar: "الجهاز قال: «صدمة مطلوبة»!", fr: "L'appareil dit : « choc conseillé » !" } },
      { who: "nurse", say: { ar: "حدّد الكل ابعدوا، عطي الصدمة، وبعدها كمّل ضغطات دغري بلا ما تستنى.", fr: "Tout le monde s'écarte, on choque, puis on reprend les compressions immédiatement." } }
    ] },
    { cap: { ar: "الدرس من هالقصة", fr: "À retenir" }, scene: "🧠", items: [
      { who: "nurse", say: { ar: "بالسكتة القلبية الوقت = عضلة. الضغطات النوعية بلا انقطاع أهم من أي شي تاني.", fr: "Arrêt cardiaque : le temps c'est du muscle. Des compressions continues de qualité avant tout." } }
    ] }
  ]
};
window.COMICS["pharma-hep"] = {
  t: { ar: "Héparine: ترياقها Protamine", fr: "Héparine : son antidote est la Protamine" },
  sub: { ar: "كوميكس من درس الأدوية · Pharmacologie", fr: "BD du cours Pharmacologie" },
  foot: { ar: "Héparine ← Protamine · AVK ← Vitamine K (والـ PPSB إذا نزيف خطير).", fr: "Héparine → Protamine · AVK → Vitamine K (PPSB si hémorragie grave)." },
  panels: [
    { cap: { ar: "جناح الباطنية · مريض عم يتعالج", fr: "Service de médecine" }, scene: "💉", items: [
      { who: "nurse", say: { ar: "الـ Héparine مضاد تخثر بيوقف شغلة عامل اسمه thrombase. منستعملها بالجلطة والـ embolie وبربط الـ perfusion.", fr: "L'héparine est un anticoagulant (anti-thrombine). Utilisée dans l'infarctus, l'embolie et pour verrouiller les perfusions." } }
    ] },
    { cap: { ar: "صار نزيف!", fr: "Hémorragie !" }, scene: "🩸", items: [
      { who: "patient", say: { ar: "عم ينزف من مكان الإبرة كتير!", fr: "Ça saigne beaucoup au point d'injection !" } },
      { who: "student", say: { ar: "شو الترياق؟", fr: "Quel est l'antidote ?" } }
    ] },
    { cap: { ar: "الترياق حسب الدوا", fr: "L'antidote dépend du médicament" }, scene: "🧪", items: [
      { who: "nurse", say: { ar: "الـ Héparine → Protamine sulfate. أما الـ AVK (Warfarine) → Vitamine K، وإذا نزيف خطير منزيد PPSB. المراقبة: TCA/aPTT للهيبارين و INR للـ AVK.", fr: "Héparine → Protamine. AVK (warfarine) → Vitamine K, et PPSB si hémorragie grave. Suivi : TCA/aPTT pour l'héparine, INR pour l'AVK." } }
    ] },
    { cap: { ar: "الدرس من هالقصة", fr: "À retenir" }, scene: "🧠", items: [
      { who: "nurse", say: { ar: "كل مضاد تخثر إله ترياق وفحص مراقبة خاص — ما تخلطي بينهم بالامتحان ولا بالمستشفى.", fr: "Chaque anticoagulant a son antidote et son test de suivi : ne pas les confondre à l'examen ni à l'hôpital." } }
    ] }
  ]
};
