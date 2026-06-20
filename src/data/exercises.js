const BASE = 'https://gymvisual.com/img/p/';

export const ICONS = { warmup: '🔥', daily: '🔄', a: '💪', b: '🦵', cooldown: '🏁' };
export const ICON_CLS = { warmup: 'icon-daily', daily: 'icon-daily', a: 'icon-a', b: 'icon-b', cooldown: 'icon-daily' };

export const exercises = {
  warmup: [
    { name: "Walking",    muscles: { ar: 'كارديو خفيف',       en: 'Light cardio' },     gif: BASE+'1/0/8/8/9/10889.gif', video: 'https://gymvisual.com/img/vid/02000/22591201-walking-on-treadmill-cardio-view.mp4' },
    { name: "Bicycling",  muscles: { ar: 'كارديو · الأرجل',   en: 'Cardio · legs' },    gif: BASE+'1/4/1/6/3/14163.gif', video: 'https://gymvisual.com/img/vid/00000/07981201-stationary-bike-walk-cardio-view.mp4' },
    { name: "Elliptical", muscles: { ar: 'كارديو كامل الجسم', en: 'Full-body cardio' }, gif: BASE+'1/1/8/3/9/11839.gif', video: 'https://gymvisual.com/img/vid/02000/21411201-walk-elliptical-cross-trainer-cardio-view.mp4' },
  ],
  daily: [
    { name: "90/90 Hip Switch",  muscles: { ar: 'الورك',          en: 'Hip mobility' },     gif: BASE+'2/1/7/6/1/21761.gif' },
    { name: "Psoas Stretch",     muscles: { ar: 'الفخذ · الورك',  en: 'Thigh · hip' },      gif: BASE+'9/2/8/7/9287.gif',    video: 'https://gymvisual.com//img/vid/01000/19491201-standing-hip-flexor-stretch-hips-view.mp4' },
    { name: "McGill Curl-Up",    muscles: { ar: 'الخصر · البطن',  en: 'Core · abs' },       gif: BASE+'1/2/4/4/7/12447.gif' },
    { name: "Side Plank",        muscles: { ar: 'الخصر · الجانب', en: 'Core · obliques' },  gif: BASE+'2/4/3/0/3/24303.gif', video: 'https://gymvisual.com/img/vid/00000/07151201-side-plank-male-waist-fix-view.mp4' },
    { name: "Bird Dog",          muscles: { ar: 'الخصر · الظهر',  en: 'Core · back' },      gif: BASE+'4/2/1/0/8/42108.gif', video: 'https://gymvisual.com/img/vid/01000/12411201-bird-dog-male-back-view.mp4' },
  ],
  a: [
    { name: "Box Step-Up",          muscles: { ar: 'الفخذ · الأرداف', en: 'Thighs · glutes' }, gif: BASE+'3/6/7/0/6/36706.gif', video: 'https://gymvisual.com/img/vid/09000/94901201-step-up-on-box-thighs-view.mp4' },
    { name: "Chest Press Machine",  muscles: { ar: 'الصدر',          en: 'Chest' },            gif: BASE+'5/3/1/4/5314.gif',    video: 'https://gymvisual.com/img/vid/01000/10291201-lever-parallel-chest-press-chest-view.mp4' },
    { name: "Shoulder Press Machine", muscles: { ar: 'الأكتاف',       en: 'Shoulders' },        video: 'https://gymvisual.com/img/vid/10000/109681201-lever-stack-seated-shoulders-press-male-shoulde-view.mp4' },
    { name: "Leg Extension",        muscles: { ar: 'الفخذ الأمامي',  en: 'Quads' },            gif: BASE+'5/3/2/2/5322.gif',    video: 'https://gymvisual.com/img/vid/00000/05851201-lever-leg-extension-thighs-view.mp4' },
    { name: "Seated Cable Row",     muscles: { ar: 'الظهر',          en: 'Back' },             gif: BASE+'7/3/2/6/7326.gif',    video: 'https://gymvisual.com/img/vid/11000/110421201-cable-dual-handle-seated-neutral-grip-row-male-view.mp4' },
    { name: "Hip Abduction Machine", muscles: { ar: 'الورك · الأرداف', en: 'Hip abductors · glutes' }, gif: BASE+'5/3/3/5/5335.gif', video: 'https://gymvisual.com/img/vid/00000/05971201-lever-seated-hip-abduction-hips-fix-view.mp4' },
  ],
  b: [
    { name: "Split Squat",          muscles: { ar: 'الفخذ · الأرداف', en: 'Thighs · glutes' }, gif: BASE+'5/5/0/5/5505.gif',    video: 'https://gymvisual.com/img/vid/06000/63271201-bodyweight-low-split-squat-male-thighs-view.mp4' },
    { name: "Lat Pulldown",         muscles: { ar: 'الظهر العريض',    en: 'Lats' },            gif: BASE+'5/4/0/7/5407.gif',    video: 'https://gymvisual.com/img/vid/08000/86461201-lever-seated-wide-lat-pulldown-male-back-view.mp4' },
    { name: "Hamstring Curl", muscles: { ar: 'أوتار الركبة',    en: 'Hamstrings' },      gif: BASE+'5/3/2/3/5323.gif',    video: 'https://gymvisual.com/img/vid/08000/86041201-lever-seated-leg-curl-plate-loaded-male-thighs-view.mp4' },
    { name: "Hip Abduction Machine", muscles: { ar: 'الورك · الأرداف', en: 'Hip abductors · glutes' }, gif: BASE+'5/3/3/5/5335.gif', video: 'https://gymvisual.com/img/vid/00000/05971201-lever-seated-hip-abduction-hips-fix-view.mp4' },
    { name: "Suitcase Carry",       muscles: { ar: 'الخصر · الكور',   en: 'Core' },            gif: BASE+'1/2/6/3/1/12631.gif', video: 'https://gymvisual.com/img/vid/02000/29101201-dumbbell-suitcase-carry-thighs-view.mp4' },
  ],
  cooldown: [
    { name: "Walking",    muscles: { ar: 'تهدئة · كارديو',     en: 'Cooldown · cardio' }, gif: BASE+'1/0/8/8/9/10889.gif', video: 'https://gymvisual.com/img/vid/02000/22591201-walking-on-treadmill-cardio-view.mp4' },
    { name: "Bicycling",  muscles: { ar: 'تهدئة · الأرجل',     en: 'Cooldown · legs' },   gif: BASE+'1/4/1/6/3/14163.gif', video: 'https://gymvisual.com/img/vid/00000/07981201-stationary-bike-walk-cardio-view.mp4' },
    { name: "Elliptical", muscles: { ar: 'تهدئة كامل الجسم',   en: 'Full-body cooldown' }, gif: BASE+'1/1/8/3/9/11839.gif', video: 'https://gymvisual.com/img/vid/02000/21411201-walk-elliptical-cross-trainer-cardio-view.mp4' },
  ]
};
