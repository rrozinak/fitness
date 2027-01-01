/* =====================================================================
   HERNÍ SYSTÉM – Výzvy, cíle, úrovně, výprava, odznaky, odměny
   ---------------------------------------------------------------------
   Vše se počítá z tvých dat (tabulky), takže nové odznaky/kapitoly
   přidané později se udělí i zpětně – překvapení zaručeno.

   JAK ROZŠIŘOVAT (vše v sekci OBSAH níže):
   - nový odznak     → přidej položku do BADGES
   - nová kapitola   → přidej řádek do listu Příběh v Google tabulce
   - nová relikvie   → RELICS · nový nález → FINDS
   - nový typ cíle   → GOAL_TYPES (name, fields, title, baseline, eval)
   - nové téma       → THEMES · nová denní výzva → QUESTS
   ===================================================================== */

/* ============================== OBSAH ============================== */

/* Energie ⚡ – kolik bodů dává který pohyb (rozcvičky se počítají stejně) */
var ENERGY = { rep: 1, sec: 0.4, steps100: 1.5, km: 50, workout: 75, weighIn: 0, quest: 40, side: 100 };
/* 1 s výdrže: 0,5 → 0,4 ⚡ od 1. 1. 2027 (RR 2026-12-31). Starší dny se počítají postaru, aby neubyly body, úrovně ani kapitoly. */
function secE(k) { return k < '2027-01-01' ? 0.5 : ENERGY.sec; }
/* Příběh: energie za den ≥ STORY_E[0] → 1 kapitola, ≥ STORY_E[1] → 2 kapitoly (víc ne). Orientačně: 7 000 kroků ≈ 105 ⚡, workout ≈ 75 ⚡ + opakování */
var STORY_E = [100, 250];
/* Návyky v zápisu „Ostatní“ (voda, ledová sprcha…) – nastavení je jen v Apps Scriptu (HABIT_CFG ve fitness-log.gs)
   a aplikace ho dostává se statistikami (ST.habits). Nový návyk = nový řádek tam, tady nic. */
var HABITS = (typeof ST !== 'undefined' && ST && ST.habits) || {};
function habitEnergy(hb) {
  var e = 0;
  for (var f in (hb || {})) { var c = HABITS[f]; if (c) e += Math.floor(Math.min(hb[f] || 0, c.max) / c.step) * c.e; }
  return e;
}

/* Výprava: 100 ⚡ = 1 km cesty */
var KM_PER_ENERGY = 0.01;

/* Hodnosti/tituly podle úrovně – přicházejí z příběhu na serveru (STORY.ranks) */
var LEVEL_TITLES = [[1, 'Nováček']];

/* Barevná témata – odemykají se úrovní */
var THEMES = [
  { id: 'emerald', name: _t('Smaragd'), lvl: 1, acc: '#4ade80', ink: '#06210f' },
  { id: 'ocean', name: _t('Oceán'), lvl: 4, acc: '#38bdf8', ink: '#04202e' },
  { id: 'amethyst', name: _t('Ametyst'), lvl: 8, acc: '#c084fc', ink: '#24083a' },
  { id: 'lava', name: _t('Láva'), lvl: 12, acc: '#fb923c', ink: '#2e1203' },
  { id: 'gold', name: _t('Zlato'), lvl: 18, acc: '#facc15', ink: '#2b2203' },
  { id: 'aurora', name: _t('Polární záře'), lvl: 25, acc: '#5eead4', ink: '#032622' },
  { id: 'rose', name: _t('Růže svítání'), lvl: 35, acc: '#fb7185', ink: '#2e0710' },
];

/* Skiny (design celé aplikace, RR 2026-12-23) – barvy a písma jsou v skins.css (blok html.sk-ID).
   act = od kterého aktu příběhu je skin k dispozici (odemkne se dokončením první kapitoly toho aktu); bez act = hned. */
var SKINS = [
  { id: 'classic', name: _t('Klasický'), icon: '📱' },
  { id: 'kronika', name: _t('Kronika výprav'), icon: '📜' },
  { id: 'zlata', name: _t('Zlatá kronika'), icon: '🛡️' }, // malovaný design s obrázky z art/ a spodní lištou (oddíl ZLATÁ KRONIKA níže)
  { id: 'hlidka', name: _t('Zimní hlídka'), icon: '❄️', act: 2 },
  { id: 'vyhen', name: _t('Žhnoucí výheň'), icon: '🔥', act: 3 },
];

/* PŘÍBĚH, VÝBAVA A KOŘIST jsou soukromé: jsou v Apps Scriptu (konstanta STORY) na tvém Google Disku
   a aplikace je dostane spolu s tvými daty. Další akty a předměty přidává import od Clauda.
   Tvar dat: acts [{ id, name, km, chapters: [{ km, icon, name, text }] }],
             relics [{ id, icon, r: 'c|r|e|l', slot, name, lore }], finds [{ id, icon, w, name, lore }] */
var ACTS = [], CHAPTERS = [], OUTLINE = [], RELICS = [], FINDS = [], QDEFS = [];
var LABELS = { relics: _t('Relikvie'), relicsHint: _t('za splněné cíle (podle obtížnosti)'), finds: _t('Nálezy'), findsHint: _t('občas najdeš něco po workoutu'), story: _t('Výprava') };
var RARITY = { c: { name: _t('běžná'), color: '#cbd5e1' }, r: { name: _t('vzácná'), color: '#60a5fa' }, e: { name: _t('epická'), color: '#c084fc' }, l: { name: _t('legendární'), color: '#facc15' } };
/* Mírnější milníky výzvy Aktu II (RR 2026-12-29: průměrná aktivita = 3. verze konce). Platí hned, i když je
   v tabulce ještě starý cíl; po nasazení skriptu se seedem v13 už nic nemění. */
function fixActGoal(q) {
  // T33: při 2 kapitolách denně by 7 dní skončilo až po konci aktu
  if (q.id === 'T33' && String(q.goal).trim() === 'km 6') return Object.assign({}, q, { goal: 'km 4', days: 4 });
  if (q.id !== 'A2' || String(q.goal).replace(/\s+/g, ' ').trim() !== 'energie 3200/3700/4200/4800/5500') return q;
  return Object.assign({}, q, { goal: 'energie 1500/2300/3000/3700/4400' });
}
function loadStory() {
  var st = (ST && ST.story) || {};
  CHAPTERS = st.chapters || []; QDEFS = (st.quests || []).map(fixActGoal); OUTLINE = st.outline || []; RELICS = st.relics || []; FINDS = st.finds || [];
  if (st.ranks && st.ranks.length) LEVEL_TITLES = st.ranks;
  if (st.labels) for (var k in st.labels) LABELS[k] = _t(st.labels[k]);
}
var FIND_CHANCE = 0.3; // šance na nález za každý workout

/* ODZNAKY – test(A) vrací true/false nebo { v: hodnota, n: cíl } pro průběh. hidden = skrytý, dokud ho nezískáš. */
var BADGES = [
  { id: 'first', icon: '👣', name: _t('První krok'), desc: _t('Zapiš první set.'), test: function (A) { return { v: A.tot.reps + A.tot.secs > 0 ? 1 : 0, n: 1 }; } },
  { id: 'warm10', icon: '🔥', name: _t('Rozehřátý'), desc: _t('Light sety v 10 různých dnech.'), test: function (A) { return { v: A.warmDays, n: 10 }; } },
  { id: 'warm50', icon: '🌋', name: _t('Věčný plamen'), desc: _t('Light sety v 50 dnech.'), test: function (A) { return { v: A.warmDays, n: 50 }; } },
  { id: 's3', icon: '📅', name: _t('Tři v řadě'), desc: _t('Pohyb 3 dny po sobě.'), test: function (A) { return { v: A.bestStreak, n: 3 }; } },
  { id: 's7', icon: '🗓️', name: _t('Týden bez přestávky'), desc: _t('Pohyb 7 dní po sobě.'), test: function (A) { return { v: A.bestStreak, n: 7 }; } },
  { id: 's30', icon: '🏅', name: _t('Měsíc železné vůle'), desc: _t('Pohyb 30 dní po sobě.'), title: 'Neúnavný', test: function (A) { return { v: A.bestStreak, n: 30 }; } },
  { id: 's100', icon: '💎', name: _t('Stovka'), desc: _t('Pohyb 100 dní po sobě.'), title: 'Diamantový', hidden: true, test: function (A) { return { v: A.bestStreak, n: 100 }; } },
  { id: 'w10', icon: '🏋️', name: _t('Pravidelný'), desc: _t('10 workoutů.'), test: function (A) { return { v: A.tot.workouts, n: 10 }; } },
  { id: 'w50', icon: '🦾', name: _t('Stálice'), desc: _t('50 workoutů.'), test: function (A) { return { v: A.tot.workouts, n: 50 }; } },
  { id: 'w150', icon: '🏛️', name: _t('Pilíř posilovny'), desc: _t('150 workoutů.'), title: 'Pilíř', test: function (A) { return { v: A.tot.workouts, n: 150 }; } },
  { id: 'reps1k', icon: '🔢', name: _t('Tisícovka'), desc: _t('1 000 opakování celkem.'), test: function (A) { return { v: A.tot.reps, n: 1000 }; } },
  { id: 'reps10k', icon: '🧮', name: _t('Deset tisíc'), desc: _t('10 000 opakování celkem.'), test: function (A) { return { v: A.tot.reps, n: 10000 }; } },
  { id: 'reps100k', icon: '🌌', name: _t('Sto tisíc'), desc: _t('100 000 opakování celkem.'), title: 'Nekonečný', hidden: true, test: function (A) { return { v: A.tot.reps, n: 100000 }; } },
  { id: 'cent', icon: '💯', name: _t('Stovkař'), desc: _t('100 opakování jednoho cviku za den.'), test: function (A) { return { v: A.maxDayEx, n: 100 }; } },
  { id: 'day500', icon: '⚡', name: _t('Nabitý den'), desc: _t('500 opakování za jeden den.'), hidden: true, test: function (A) { return { v: A.maxDayReps, n: 500 }; } },
  { id: 'early', icon: '🌅', name: _t('Ranní ptáče'), desc: _t('Workout začatý před 7. hodinou.'), hidden: true, test: function (A) { return A.wo.some(function (w) { return w[1] < 7; }); } },
  { id: 'night', icon: '🦉', name: _t('Noční sova'), desc: _t('Workout začatý po 21. hodině.'), hidden: true, test: function (A) { return A.wo.some(function (w) { return w[1] >= 21; }); } },
  { id: 'weekend', icon: '🎉', name: _t('Víkendový válečník'), desc: _t('Workout v sobotu i v neděli stejného víkendu.'), test: function (A) { return A.weekendWarrior; } },
  { id: 'triple', icon: '🔱', name: _t('Trojboj dne'), desc: _t('Workout, běh a 8 000 kroků v jeden den.'), hidden: true, test: function (A) { return A.tripleDay; } },
  { id: 'st10k', icon: '🚶', name: _t('Desetitisícovka'), desc: _t('10 000 kroků za den.'), test: function (A) { return { v: A.maxSteps, n: 10000 }; } },
  { id: 'st20k', icon: '🥾', name: _t('Toulavé boty'), desc: _t('20 000 kroků za den.'), hidden: true, test: function (A) { return { v: A.maxSteps, n: 20000 }; } },
  { id: 'run10', icon: '🏃', name: _t('Desítka'), desc: _t('Běh dlouhý aspoň 10 km.'), test: function (A) { return { v: A.maxRun, n: 10 }; } },
  { id: 'run21', icon: '🏃‍♂️', name: _t('Půlmaraton'), desc: _t('Běh dlouhý aspoň 21,1 km.'), title: 'Vytrvalec', hidden: true, test: function (A) { return { v: A.maxRun, n: 21.1 }; } },
  { id: 'km100', icon: '🛣️', name: _t('Sto kilometrů'), desc: _t('Naběhat celkem 100 km.'), test: function (A) { return { v: A.tot.km, n: 100 }; } },
  { id: 'km500', icon: '🌍', name: _t('Pět set kilometrů'), desc: _t('Naběhat celkem 500 km.'), test: function (A) { return { v: A.tot.km, n: 500 }; } },
  { id: 'pr1', icon: '📈', name: _t('Nový rekord'), desc: _t('Překonej svůj osobní rekord.'), test: function (A) { return { v: A.prs.length, n: 1 }; } },
  { id: 'pr25', icon: '🚀', name: _t('Lamač rekordů'), desc: _t('25 osobních rekordů.'), title: 'Lamač rekordů', test: function (A) { return { v: A.prs.length, n: 25 }; } },
  { id: 'hold120', icon: '🧘', name: _t('Kamenná výdrž'), desc: _t('Výdrž aspoň 2 minuty v jednom setu.'), test: function (A) { return { v: A.maxHold, n: 120 }; } },
  { id: 'variety', icon: '🎨', name: _t('Všestranný'), desc: _t('10 různých cviků.'), test: function (A) { return { v: A.exCount, n: 10 }; } },
  { id: 'comeback', icon: '🔄', name: _t('Návrat'), desc: _t('Vrať se k pohybu po aspoň 14 dnech pauzy.'), hidden: true, test: function (A) { return A.comeback; } },
  { id: 'weigh30', icon: '⚖️', name: _t('Pravidelné vážení'), desc: _t('Zvaž se ve 30 dnech.'), test: function (A) { return { v: A.tot.weighIns, n: 30 }; } },
  { id: 'g1', icon: '🎯', name: _t('Slovo platí'), desc: _t('Splň první cíl.'), test: function (A) { return { v: A.goalsDone, n: 1 }; } },
  { id: 'g10', icon: '🏆', name: _t('Muž (či žena) slova'), desc: _t('Splň 10 cílů.'), title: 'Muž slova', test: function (A) { return { v: A.goalsDone, n: 10 }; } },
  { id: 'g5star', icon: '🌟', name: _t('Odvážný závazek'), desc: _t('Splň cíl s 5 hvězdičkami.'), hidden: true, test: function (A) { return A.hardDone; } },
  { id: 'q7', icon: '📜', name: _t('Plnič úkolů'), desc: _t('Splň 7 denních výzev.'), test: function (A) { return { v: A.questsDone, n: 7 }; } },
  { id: 'q50', icon: '🗞️', name: _t('Spolehlivý'), desc: _t('Splň 50 denních výzev.'), test: function (A) { return { v: A.questsDone, n: 50 }; } },
  { id: 'relics5', icon: '🏺', name: _t('Sběratel'), desc: _t('Získej 5 kusů výbavy za cíle.'), test: function (A) { return { v: A.relics.length, n: 5 }; } },
  { id: 'summit', icon: '⛰️', name: _t('Konec aktu'), desc: _t('Dokonči první akt příběhu.'), title: 'Hrdina prvního aktu', test: function (A) { var L = A.st.list, a = L[0] && L[0].act, n = L.filter(function (c) { return c.act === a; }).length; return { v: Math.min(A.st.done, n), n: n || 20 }; } },
];
/* Odznaky za každý cvik zvlášť (vytvoří se automaticky): opakování celkem vč. Light */
var EX_TIERS = [[100, '🥉'], [1000, '🥈'], [5000, '🥇'], [10000, '👑']];

/* DENNÍ VÝZVA – každý den jedna podle tvých dat (gen vrací null, když se nehodí)
   gen(A) vrací { target, unit, ex? }, txt(q) = text výzvy, val(A, q) = dnešní hodnota.
   by: 8 = časově omezená výzva – splnit do 8:00, pak pro ten den nevratně propadne.
   w = váha při losování (výchozí 1). Výzva na zítřek se vylosuje předem a uloží,
   aby šla ukázat na dlaždici („Zítřejší výzva“) a ráno se nezměnila. */
var QUESTS = [
  { id: 'topex', txt: function (q) { return _t('Dnes ') + q.target + '× ' + q.ex + _t(' (počítá se i Light)'); }, gen: function (A) {
    var ex = A.topEx14; if (!ex) return null;
    var n = Math.max(20, round5(A.avgEx14[ex] * 1.2));
    return { target: n, unit: '×', ex: ex };
  }, val: function (A, q) { return dayEx(A, A.today, q.ex); } },
  { id: 'warm', txt: function () { return _t('Light: aspoň 30 lehkých opakování'); }, gen: function (A) {
    if (!A.topEx14) return null;
    return { target: 30, unit: '×' };
  }, val: function (A) { return dayWarm(A, A.today); } },
  { id: 'warm_am', by: 8, txt: function () { return _t('Ráno Light: aspoň 30 lehkých opakování'); }, gen: function (A) {
    if (!A.topEx14) return null;
    return { target: 30, unit: '×' };
  }, val: function (A) { return dayWarm(A, A.today); } },
  { id: 'steps', txt: function (q) { return _t('Dnes aspoň ') + fmtN(q.target) + _t(' kroků'); }, gen: function (A) {
    if (!A.avgSteps14) return null;
    var n = Math.max(6000, Math.round(A.avgSteps14 * 1.15 / 500) * 500);
    return { target: n, unit: _t(' kroků') };
  }, val: function (A) { return (A.days[A.today] || {}).s || 0; } },
  { id: 'steps_am', by: 8, txt: function () { return _t('Ranní procházka: aspoň 2 000 kroků'); }, gen: function (A) {
    if (!A.avgSteps14) return null;
    return { target: 2000, unit: _t(' kroků') };
  }, val: function (A) { return (A.days[A.today] || {}).s || 0; } },
  { id: 'weigh', txt: function () { return _t('Zvaž se a zapiš hmotnost'); }, gen: function (A) {
    if (!A.tot.weighIns) return null;
    return { target: 1, unit: '' };
  }, val: function (A) { return (A.days[A.today] || {}).wk ? 1 : 0; } },
  { id: 'run', txt: function () { return _t('Vyběhni aspoň 3 km'); }, gen: function (A) {
    if (!A.runRecent || A.runLast3) return null;
    return { target: 3, unit: ' km' };
  }, val: function (A) { return (A.days[A.today] || {}).km || 0; } },
];

/* TYPY CÍLŮ ---------------------------------------------------------------
   fields: ex = cvik, n/days/km/pace/kg/sec = čísla; kind:
   - 'each'  každý den v období musí platit ok(den)      (fail hned po zmeškaném dni, amulet zachrání)
   - 'count' aspoň p.days dní, kdy platí ok(den)
   - 'sum'   součet value(den) za období ≥ cíl
   - 'once'  aspoň jednou v období platí ok(den)
   - 'week'  každý týden období (po 7 dnech od začátku) součet ≥ p.n                                  */
var GOAL_TYPES = {
  daily_reps: { icon: '🔁', name: _t('Denní dávka'), cat: _t('Návyk'), desc: _t('Každý den aspoň N opakování cviku (vč. Light).'), kind: 'each',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: _t('Opakování (u výdrží sekund) denně'), def: 50, step: 5 }],
    title: function (p) { return p.n + (isTimedEx(p.ex) ? ' s ' : '× ') + p.ex + _t(' každý den'); },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, ok: function (v, p) { return v >= p.n; },
    unit: function (p) { return isTimedEx(p.ex) ? ' s' : '×'; },
    baseline: function (A, p) { return { v: avgExOnDays(A, p.ex, 28), txt: _t('teď průměrně ') + Math.round(avgExOnDays(A, p.ex, 28)) + _t(' denně (ve dnech, kdy ho děláš)') }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 5) * 1.3; } },
  days_reps: { icon: '📆', name: _t('X dní z období'), cat: _t('Návyk'), desc: _t('Aspoň v N dnech udělat M opakování cviku.'), kind: 'count',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: _t('Opakování za den'), def: 30, step: 5 }, { k: 'days', t: 'num', label: _t('Kolik dní'), def: 5, step: 1 }],
    title: function (p) { return p.n + '× ' + p.ex + _t(' v ') + p.days + _t(' dnech'); },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, ok: function (v, p) { return v >= p.n; },
    unit: function () { return '×'; },
    baseline: function (A, p) { var d = daysWithEx(A, p.ex, 28, p.n); return { v: d, txt: _t('za posledních 28 dní ') + d + _t(' takových dní') }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1) * 1.2; } },
  total_reps: { icon: '🧱', name: _t('Objem za období'), cat: _t('Objem'), desc: _t('Celkem N opakování cviku za celé období.'), kind: 'sum',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: _t('Celkem opakování'), def: 1000, step: 50 }],
    title: function (p) { return fmtN(p.n) + '× ' + p.ex + _t(' celkem'); },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, target: function (p) { return p.n; }, unit: function () { return '×'; },
    baseline: function (A, p) { var t = sumEx(A, p.ex, 28); return { v: t, txt: _t('za posledních 28 dní ') + fmtN(t) + '×' }; },
    amb: function (b, p, len) { return p.n / Math.max(b.v * len / 28, 20) * 1.2; } },
  set_reps: { icon: '💪', name: _t('Rekord v sérii'), cat: _t('Výkon'), desc: _t('Aspoň N opakování v jednom setu (vč. Light).'), kind: 'once',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: _t('Opakování v jednom setu'), def: 10, step: 1 }],
    title: function (p) { return p.n + '× ' + p.ex + _t(' v jednom setu'); },
    value: function (A, k, p) { return ((A.exDayAll[p.ex] || {})[k] || {}).maxReps || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return '×'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxReps', 120, A.exDayAll); return { v: b, txt: _t('tvé maximum: ') + b + '×' }; },
    amb: function (b, p) { return 1 + (p.n / Math.max(b.v, 1) - 1) * 4; } },
  weight_lift: { icon: '🏋️', name: _t('Těžší váha'), cat: _t('Výkon'), desc: _t('Zvednout aspoň N kg (bez gumy, vč. Light).'), kind: 'once',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'kg', t: 'num', label: _t('Váha (kg)'), def: 50, step: 2.5 }],
    title: function (p) { return p.ex + ' ' + fmtW(p.kg) + ' kg'; },
    value: function (A, k, p) { return ((A.exDayAll[p.ex] || {})[k] || {}).maxW || 0; }, ok: function (v, p) { return v >= p.kg; }, unit: function () { return ' kg'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxW', 180, A.exDayAll); return { v: b, txt: _t('tvé maximum: ') + fmtW(b) + ' kg' }; },
    amb: function (b, p) { return 1 + (p.kg / Math.max(b.v, 1) - 1) * 6; } },
  hold: { icon: '⏱️', name: _t('Delší výdrž'), cat: _t('Výkon'), desc: _t('Výdrž aspoň N sekund v jednom setu (vč. Light).'), kind: 'once',
    fields: [{ k: 'ex', t: 'ex', timed: true }, { k: 'sec', t: 'num', label: _t('Sekund'), def: 60, step: 5 }],
    title: function (p) { return p.ex + ' ' + p.sec + _t(' s v kuse'); },
    value: function (A, k, p) { return ((A.exDayAll[p.ex] || {})[k] || {}).maxSec || 0; }, ok: function (v, p) { return v >= p.sec; }, unit: function () { return ' s'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxSec', 120, A.exDayAll); return { v: b, txt: _t('tvé maximum: ') + b + ' s' }; },
    amb: function (b, p) { return 1 + (p.sec / Math.max(b.v, 5) - 1) * 3; } },
  steps_daily: { icon: '👟', name: _t('Kroky každý den'), cat: _t('Návyk'), desc: _t('Každý den aspoň N kroků.'), kind: 'each',
    fields: [{ k: 'n', t: 'num', label: _t('Kroků denně'), def: 6000, step: 500 }],
    title: function (p) { return fmtN(p.n) + _t(' kroků každý den'); },
    value: function (A, k) { return (A.days[k] || {}).s || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return _t(' kroků'); },
    baseline: function (A) { var a = A.avgSteps28; return { v: a, txt: _t('teď průměrně ') + fmtN(Math.round(a)) + _t(' kroků') }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 2000) * 1.4; } },
  steps_days: { icon: '🚶', name: _t('Kroky X dní'), cat: _t('Návyk'), desc: _t('Aspoň v N dnech období M kroků.'), kind: 'count',
    fields: [{ k: 'n', t: 'num', label: _t('Kroků za den'), def: 8000, step: 500 }, { k: 'days', t: 'num', label: _t('Kolik dní'), def: 5, step: 1 }],
    title: function (p) { return fmtN(p.n) + _t(' kroků v ') + p.days + _t(' dnech'); },
    value: function (A, k) { return (A.days[k] || {}).s || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return _t(' kroků'); },
    baseline: function (A, p) { var d = stepDays(A, 28, p.n); return { v: d, txt: _t('za 28 dní ') + d + _t(' takových dní') }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1) * 1.2; } },
  run_km: { icon: '🛣️', name: _t('Kilometry'), cat: _t('Objem'), desc: _t('Naběhat celkem N km za období.'), kind: 'sum',
    fields: [{ k: 'km', t: 'num', label: _t('Kilometrů celkem'), def: 30, step: 5 }],
    title: function (p) { return fmtN(p.km) + _t(' km běhu'); },
    value: function (A, k) { return (A.days[k] || {}).km || 0; }, target: function (p) { return p.km; }, unit: function () { return ' km'; },
    baseline: function (A) { var t = sumDays(A, 28, function (d) { return d.km || 0; }); return { v: t, txt: _t('za 28 dní ') + fmtN(t, 1) + ' km' }; },
    amb: function (b, p, len) { return p.km / Math.max(b.v * len / 28, 3) * 1.2; } },
  run_pace: { icon: '⚡', name: _t('Rychlejší běh'), cat: _t('Výkon'), desc: _t('Běh aspoň N km tempem lepším než T min/km.'), kind: 'once',
    fields: [{ k: 'km', t: 'num', label: _t('Vzdálenost aspoň (km)'), def: 5, step: 0.5 }, { k: 'pace', t: 'pace', label: _t('Tempo (min:s /km)'), def: 6 }],
    title: function (p) { return fmtN(p.km, 1) + _t(' km pod ') + fmtPace(p.pace) + ' /km'; },
    value: function (A, k, p) { var best = 0; (A.runsByDay[k] || []).forEach(function (r) { if (r.km >= p.km && r.pace) best = best ? Math.min(best, r.pace) : r.pace; }); return best; },
    ok: function (v, p) { return v > 0 && v <= p.pace; }, unit: function () { return ' /km'; }, fmt: function (v) { return v ? fmtPace(v) : '–'; },
    baseline: function (A, p) { var b = A.bestPace(p.km * 0.95); return { v: b, txt: b ? _t('tvé nejlepší tempo na této délce: ') + fmtPace(b) : _t('na této délce zatím žádný běh') }; },
    amb: function (b, p) { return b.v ? 1 + (b.v / p.pace - 1) * 10 : 1.5; } },
  freq: { icon: '📊', name: _t('Pravidelnost'), cat: _t('Frekvence'), desc: _t('Každý týden aspoň N workoutů nebo běhů.'), kind: 'week',
    fields: [{ k: 'what', t: 'choice', label: _t('Co'), opts: [['w', _t('workouty')], ['r', _t('běhy')]], def: 'w' }, { k: 'n', t: 'num', label: _t('Kolikrát týdně'), def: 3, step: 1 }],
    title: function (p) { return p.n + '× ' + (p.what === 'r' ? _t('běh') : 'workout') + _t(' každý týden'); },
    value: function (A, k, p) { var d = A.days[k] || {}; return p.what === 'r' ? d.rn || 0 : d.w || 0; }, unit: function () { return '×'; },
    baseline: function (A, p) { var t = sumDays(A, 28, function (d) { return p.what === 'r' ? d.rn || 0 : d.w || 0; }) / 4; return { v: t, txt: _t('teď průměrně ') + fmtN(t, 1) + _t('× týdně') }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 0.5) * 1.2; } },
  weigh_days: { icon: '⚖️', name: _t('Pravidelné vážení'), cat: _t('Tělo'), desc: _t('Zvážit se aspoň v N dnech.'), kind: 'count',
    fields: [{ k: 'days', t: 'num', label: _t('Kolik dní'), def: 7, step: 1 }],
    title: function (p) { return _t('Vážení v ') + p.days + _t(' dnech'); },
    value: function (A, k) { return (A.days[k] || {}).wk ? 1 : 0; }, ok: function (v) { return v >= 1; }, unit: function () { return ''; },
    baseline: function (A) { var d = sumDays(A, 28, function (x) { return x.wk ? 1 : 0; }); return { v: d, txt: _t('za 28 dní ') + d + '×' }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1); } },
  active_streak: { icon: '🔥', name: _t('Série pohybu'), cat: _t('Návyk'), desc: _t('Každý den nějaký pohyb (aspoň 20 opakování, 5 000 kroků nebo běh).'), kind: 'each',
    fields: [],
    title: function () { return _t('Pohyb každý den'); },
    value: function (A, k) { return isActive(A.days[k]) ? 1 : 0; }, ok: function (v) { return v >= 1; }, unit: function () { return ''; },
    baseline: function (A) { var d = sumDays(A, 28, function (x) { return isActive(x) ? 1 : 0; }); return { v: d, txt: _t('za 28 dní ') + d + _t(' aktivních dní') }; },
    amb: function (b) { return 28 / Math.max(b.v, 3) * 0.9; } },
};

/* název cíle ve zvoleném jazyce – uložený je česky; vlastní název od Clauda zůstane, jak je */
function goalTitle(g) {
  var T = GOAL_TYPES[g.type];
  var sp = function (s) { return String(s).replace(/\s/g, ' '); };
  return LANG !== 'cs' && T && sp(g.title) === sp(inCs(function () { return T.title(g.p || {}); })) ? T.title(g.p || {}) : g.title;
}

/* ============================== JÁDRO ============================== */
function round5(x) { return Math.round(x / 5) * 5; }
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function hash01(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
function keyOf(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function addDays(k, n) { return dnKey(kDay(k) + n); }
function isTimedEx(ex) { return typeof isTimed === 'function' && S ? isTimed(ex) : false; }
function isActive(d) { if (!d) return false; var r = 0; for (var e in d.ex) r += d.ex[e][0] + d.ex[e][2] / 3; return r >= 20 || (d.s || 0) >= 5000 || (d.km || 0) > 0 || (d.w || 0) > 0; }
function dayEx(A, k, ex) { var d = A.days[k]; if (!d || !d.ex[ex]) return 0; return isTimedEx(ex) ? d.ex[ex][2] : d.ex[ex][0]; }
function dayWarm(A, k) { var d = A.days[k], t = 0; if (d) for (var e in d.ex) t += d.ex[e][1]; return t; }
function lastKeys(A, n) { var a = []; for (var i = n - 1; i >= 0; i--) a.push(addDays(A.today, -i)); return a; }
function sumDays(A, n, f) { return lastKeys(A, n).reduce(function (s, k) { return s + (A.days[k] ? f(A.days[k]) : 0); }, 0); }
function sumEx(A, ex, n) { return lastKeys(A, n).reduce(function (s, k) { return s + dayEx(A, k, ex); }, 0); }
function daysWithEx(A, ex, n, min) { return lastKeys(A, n).filter(function (k) { return dayEx(A, k, ex) >= (min || 1); }).length; }
function avgExOnDays(A, ex, n) { var d = daysWithEx(A, ex, n, 1); return d ? sumEx(A, ex, n) / d : 0; }
function stepDays(A, n, min) { return lastKeys(A, n).filter(function (k) { return ((A.days[k] || {}).s || 0) >= min; }).length; }
function bestEx(A, ex, f, n, src) { var b = 0, from = addDays(A.today, -n), m = (src || A.exDay)[ex] || {}; Object.keys(m).forEach(function (k) { if (k >= from) b = Math.max(b, m[k][f] || 0); }); return b; }
/* nejtěžší váha z rozpisu rozcviček dne („8x60 + 45 s +10 kg + 8x20 [červená]“); sety s gumou se nepočítají */
function warmMaxW(txt) {
  return String(txt || '').split(' + ').reduce(function (b, t) {
    t = t.replace(/ D$/, ''); // drop set; přerušovaný (B) se nepočítá
    var m = /^\d+x(\d+(?:,\d+)?)$/.exec(t) || / s \+(\d+(?:,\d+)?) kg$/.exec(t);
    return m ? Math.max(b, parseFloat(m[1].replace(',', '.'))) : b;
  }, 0);
}
/* ---------- PAUZA – NEMOC (RR 2026-12-21) ----------
   profil: pauses [{ s: první den, e: poslední den (null = trvá), why: 'nemoc' }]. Den pauzy je neutrální, pokud se ten den nehýbeš:
   nepřeruší sérii (pohyb, kroky, sprcha), u cílů a týdenních úkolů se nepočítá a termín se o něj posune, okno stropů postavy
   (6 týdnů) se o něj prodlouží a Magie ho nemá ve jmenovateli. Energie ani úroveň se nikdy neztrácí, takže tam není co chránit. */
var PAUSE_BACK = 3; // začátek pauzy nejvýš 3 dny zpětně
function pauseList() { return ((typeof ST !== 'undefined' && ST && ST.profile && ST.profile.pauses) || []).slice(); }
function pauseOpen() { return pauseList().filter(function (p) { return !p.e; })[0] || null; }
var pauseMemo = { j: null, set: {} };
function pauseSet() {
  var list = pauseList(), today = keyOf(new Date()), j = JSON.stringify(list) + today;
  if (pauseMemo.j === j) return pauseMemo.set;
  var set = {};
  list.forEach(function (p) { var e = p.e && p.e < today ? p.e : today; for (var k = p.s; k && k <= e; k = addDays(k, 1)) set[k] = 1; });
  pauseMemo = { j: j, set: set };
  return set;
}
function isPaused(k) { return !!pauseSet()[k]; }
/* počet dní pauzy mezi dny a a b (bez nich) */
function pausedBetween(a, b) { var n = 0, P = pauseSet(); for (var k = addDays(a, 1); k < b; k = addDays(k, 1)) if (P[k]) n++; return n; }
/* n dní od start bez dní pauzy (do dneška): { keys: počítané dny, skip: dny pauzy, end: poslední den };
   keep(k) = true → den pauzy se počítá jako normální (ten den jsi přesto splnil / něco udělal) */
function spanFrom(start, n, today, keep) {
  var P = pauseSet(), keys = [], skip = [], k = start;
  while (keys.length < n) { if (P[k] && k <= today && !(keep && keep(k))) skip.push(k); else keys.push(k); k = addDays(k, 1); }
  return { keys: keys, skip: skip, end: keys[keys.length - 1] || start };
}
/* první den okna „posledních n dní“, když se dny pauzy nepočítají */
function windowFrom(today, n) { var P = pauseSet(), k = today, c = 0; while (c < n) { k = addDays(k, -1); if (!P[k]) c++; } return k; }
function pauseDays(p) { var e = p.e || keyOf(new Date()); return kDay(e) - kDay(p.s) + 1; }

function dlKey(dl) { var p = String(dl).split('.'); return p.length >= 3 ? p[2].trim() + '-' + ('0' + p[1].trim()).slice(-2) + '-' + ('0' + p[0].trim()).slice(-2) : ''; }

/* Souhrn všech dat pro hru (server + neodeslané záznamy z fronty) */
function buildAgg() {
  loadStory();
  var A = { today: keyOf(new Date()), days: {}, exDay: {}, exDayAll: {}, runsByDay: {}, wo: [], prs: [] };
  buildAggCache = A;
  var src = (ST && ST.act && ST.act.days) || {};
  Object.keys(src).forEach(function (k) {
    var d = A.days[k] = JSON.parse(JSON.stringify(src[k])), ex = d.ex || {};
    d.ex = {}; // české názvy (starší zápisy z výzev) sloučit s anglickými
    Object.keys(ex).forEach(function (n) { var c = exCanon(n), t = d.ex[c]; if (!t) d.ex[c] = ex[n]; else for (var i = 0; i < 4; i++) t[i] = (t[i] || 0) + (ex[n][i] || 0); });
  });
  var D = function (k) { return (A.days[k] = A.days[k] || { ex: {} }); };
  A.wo = ((ST && ST.act && ST.act.wo) || []).slice();
  // neodeslané záznamy, ať je vše vidět hned
  var pendW = false;
  (typeof OB !== 'undefined' ? OB : []).forEach(function (it) {
    if (it.type === 'set') {
      var k = keyOf(new Date(it.t)), xn = exCanon(it.ex), e = (D(k).ex[xn] = D(k).ex[xn] || [0, 0, 0, 0]);
      e[0] += it.reps || 0; if (it.eff ? it.eff === 'L' : it.warm) e[1] += it.reps || 0; e[2] += it.sec || 0; e[3]++;
      if (it.wid ? it.wid !== '-' : !it.warm) pendW = k;
    }
    if (it.type === 'daily') {
      var d = D(it.date), v = it.values || {};
      if (it.kind === 'STEPS' && v['Počet kroků']) d.s = parseFloat(v['Počet kroků']) || d.s;
      if (it.kind === 'BODY' && v['Hmotnost (kg)']) d.wk = 1;
      if (it.kind === 'OTHER') Object.keys(v).forEach(function (f) { var n = parseFloat(v[f]); if (!isNaN(n)) (d.hb = d.hb || {})[f] = n; });
      if (it.kind === 'RUN' && v['Vzdálenost (km)']) { d.km = (d.km || 0) + (parseFloat(v['Vzdálenost (km)']) || 0); d.rn = (d.rn || 0) + 1; }
    }
  });
  if (pendW && !A.wo.some(function (w) { return w[0] === pendW; })) { A.wo.push([pendW, new Date().getHours(), 0, 1, 0]); D(pendW).w = (D(pendW).w || 0) + 1; }
  A.keys = Object.keys(A.days).sort();

  // maxima po dnech z detailu cviků: exDay jen Heavy a Failure (rekordy), exDayAll vč. Light a Drop (výkonnostní cíle, RR 2027-01-01)
  var exDays = (ST && ST.exDays) || {};
  Object.keys(exDays).forEach(function (ex) {
    var m = (A.exDay[ex] = {}), all = (A.exDayAll[ex] = {}), best = { w: 0, e1: 0, r: 0, s: 0 };
    exDays[ex].forEach(function (a) {
      var k = dlKey(a[1]); if (!k) return;
      all[k] = { maxW: Math.max(a[2] || 0, warmMaxW(a[14])), maxReps: Math.max(a[5] || 0, a[15] || 0), maxSec: Math.max(a[8] || 0, a[16] || 0) };
      if (a[11] && a[6] === a[11]) return; // den jen s lehkými sety: maxima ani rekordy nemá
      var o = { maxW: a[2] || 0, e1: a[3] || 0, maxReps: a[5] || 0, maxSec: a[8] || 0 };
      m[k] = o;
      var pr = (o.maxW > best.w && best.w > 0) || (o.e1 > best.e1 && best.e1 > 0) || (!o.maxW && o.maxReps > best.r && best.r > 0) || (o.maxSec > best.s && best.s > 0);
      if (pr) A.prs.push({ k: k, ex: ex });
      best.w = Math.max(best.w, o.maxW); best.e1 = Math.max(best.e1, o.e1); if (!o.maxW) best.r = Math.max(best.r, o.maxReps); best.s = Math.max(best.s, o.maxSec);
    });
  });
  // běhy po dnech
  var runs = ((ST && ST.run && ST.run.all) || []).map(function (a) { return { k: a[0], km: a[1], sec: a[2], pace: a[1] > 0 && a[2] ? a[2] / 60 / a[1] : null }; });
  runs.forEach(function (r) { (A.runsByDay[r.k] = A.runsByDay[r.k] || []).push(r); });
  A.runs = runs;
  A.bestPace = function (minKm) { var b = 0; runs.forEach(function (r) { if (r.km >= minKm && r.pace) b = b ? Math.min(b, r.pace) : r.pace; }); return b; };

  // součty
  var tot = { reps: 0, warm: 0, secs: 0, steps: 0, km: 0, runs: 0, workouts: 0, weighIns: 0 }, exTot = {};
  A.energyDay = {}; A.maxSteps = 0; A.maxDayReps = 0; A.maxDayEx = 0; A.warmDays = 0;
  A.keys.forEach(function (k) {
    var d = A.days[k], dr = 0, e = 0;
    for (var ex in d.ex) {
      var x = d.ex[ex];
      tot.reps += x[0]; tot.warm += x[1]; tot.secs += x[2]; dr += x[0];
      (exTot[ex] = exTot[ex] || { reps: 0, warm: 0, secs: 0 }); exTot[ex].reps += x[0]; exTot[ex].warm += x[1]; exTot[ex].secs += x[2];
      A.maxDayEx = Math.max(A.maxDayEx, x[0]);
      e += x[0] * ENERGY.rep + x[2] * secE(k);
    }
    if (Object.keys(d.ex).some(function (q) { return d.ex[q][1] > 0; })) A.warmDays++;
    A.maxDayReps = Math.max(A.maxDayReps, dr);
    tot.steps += d.s || 0; tot.km += d.km || 0; tot.runs += d.rn || 0; tot.workouts += d.w || 0; tot.weighIns += d.wk ? 1 : 0;
    A.maxSteps = Math.max(A.maxSteps, d.s || 0);
    e += Math.floor((d.s || 0) / 100) * ENERGY.steps100 + (d.km || 0) * ENERGY.km + (d.w || 0) * ENERGY.workout + (d.wk ? ENERGY.weighIn : 0) + habitEnergy(d.hb);
    A.energyDay[k] = Math.round(e);
  });
  heldWorkoutEnergy(A);
  A.tot = tot; A.exTot = exTot; A.exCount = Object.keys(exTot).length;
  A.maxRun = runs.reduce(function (m, r) { return Math.max(m, r.km || 0); }, 0);
  A.maxHold = 0; Object.keys(A.exDay).forEach(function (ex) { for (var k in A.exDay[ex]) A.maxHold = Math.max(A.maxHold, A.exDay[ex][k].maxSec || 0); });

  // série aktivních dní
  var best = 0, cur = 0, prev = null, gapMax = 0, PZ = pauseSet();
  A.comeback = false;
  A.keys.filter(function (k) { return isActive(A.days[k]); }).forEach(function (k) {
    var gap = prev ? kDay(k) - kDay(prev) - pausedBetween(prev, k) : 1; // dny pauzy sérii nepřeruší
    if (gap > 14 && prev) A.comeback = true;
    cur = gap === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = k; gapMax = Math.max(gapMax, gap);
  });
  A.bestStreak = best;
  var s = 0, k0 = isActive(A.days[A.today]) ? A.today : addDays(A.today, -1);
  while (isActive(A.days[k0]) || PZ[k0]) { if (isActive(A.days[k0])) s++; k0 = addDays(k0, -1); }
  A.streak = s;
  A.pause = pauseOpen();

  // speciální odznaky
  A.weekendWarrior = A.keys.some(function (k) { var dn = new Date(kDay(k) * 864e5).getUTCDay(); return dn === 6 && (A.days[k].w || 0) > 0 && (A.days[addDays(k, 1)] || {}).w > 0; });
  A.tripleDay = A.keys.some(function (k) { var d = A.days[k]; return (d.w || 0) > 0 && (d.km || 0) > 0 && (d.s || 0) >= 8000; });

  // pro denní výzvy a cíle
  var ex14 = {};
  lastKeys(A, 14).forEach(function (k) { var d = A.days[k]; if (d) for (var e in d.ex) if (!isTimedEx(e)) { ex14[e] = ex14[e] || { days: 0, reps: 0 }; ex14[e].days++; ex14[e].reps += d.ex[e][0]; } });
  A.avgEx14 = {}; var topD = 0;
  Object.keys(ex14).forEach(function (e) { A.avgEx14[e] = ex14[e].reps / ex14[e].days; if (ex14[e].days > topD) { topD = ex14[e].days; A.topEx14 = e; } });
  var st14 = lastKeys(A, 14).map(function (k) { return (A.days[k] || {}).s || 0; }).filter(Boolean);
  A.avgSteps14 = st14.length ? st14.reduce(function (a, b) { return a + b; }, 0) / st14.length : 0;
  var st28 = lastKeys(A, 28).map(function (k) { return (A.days[k] || {}).s || 0; }).filter(Boolean);
  A.avgSteps28 = st28.length ? st28.reduce(function (a, b) { return a + b; }, 0) / st28.length : 0;
  A.runRecent = lastKeys(A, 30).some(function (k) { return (A.days[k] || {}).km > 0; });
  A.runLast3 = lastKeys(A, 3).some(function (k) { return (A.days[k] || {}).km > 0; });

  // cíle, výzvy, energie
  var goals = gameGoals(), prof = gameProfile();
  A.goalsDone = goals.filter(function (g) { return g.status === 'done'; }).length;
  A.hardDone = goals.some(function (g) { return g.status === 'done' && g.stars >= 5; });
  A.relics = goals.filter(function (g) { return g.status === 'done' && g.relic; }).map(function (g) { return g.relic; });
  A.questsDone = (prof.quests || []).length;
  A.amulets = goals.filter(function (g) { return g.status === 'done'; }).length - goals.reduce(function (n, g) { return n + (g.saved || []).length; }, 0);
  var eGoals = goals.reduce(function (n, g) { return n + (g.status === 'done' ? g.xp || 0 : 0); }, 0);
  var eQuests = (prof.quests || []).reduce(function (n, q) { return n + (q.xp || ENERGY.quest); }, 0);
  var sqDone = Object.keys(prof.sq || {}).map(function (id) { return prof.sq[id].done; }).filter(Boolean);
  eQuests += sqDone.length * ENERGY.side;
  A.energy = Math.round(A.keys.reduce(function (n, k) { return n + A.energyDay[k]; }, 0) + eGoals + eQuests);
  A.energyToday = (A.energyDay[A.today] || 0) + (prof.quests || []).filter(function (q) { return q.k === A.today; }).reduce(function (n, q) { return n + (q.xp || ENERGY.quest); }, 0) +
    goals.filter(function (g) { return g.doneAt === A.today; }).reduce(function (n, g) { return n + (g.xp || 0); }, 0) +
    sqDone.filter(function (k) { return k === A.today; }).length * ENERGY.side;
  A.expKm = A.energy * KM_PER_ENERGY;
  A.eDay = {};
  A.keys.forEach(function (k) { A.eDay[k] = A.energyDay[k] || 0; });
  A.eDayBase = A.energyDay; // energie jen z pohybu (pro výzvu aktu)
  sqDone.forEach(function (k) { A.eDay[k] = (A.eDay[k] || 0) + ENERGY.side; });
  (prof.quests || []).forEach(function (q) { A.eDay[q.k] = (A.eDay[q.k] || 0) + (q.xp || ENERGY.quest); });
  goals.forEach(function (g) { if (g.status === 'done' && g.doneAt) A.eDay[g.doneAt] = (A.eDay[g.doneAt] || 0) + (g.xp || 0); });
  A.st = storyState(A, prof);
  A.relics = A.relics.concat(A.st.rewards);
  var inv = itemFlow(A.st, A.relics); A.relics = inv.owned; A.usedItems = inv.used;
  A.sq = sideQuestState(A, prof);
  A.sq.forEach(function (x) { if (x.q.type === 'w' && x.state === 'done' && x.rec.done && x.q.reward) A.relics.push(x.q.reward); });

  // kořist z workoutů zrušena (RR 2026-12-14) – nic se nepřidělí ani nezobrazí
  A.finds = [];
  A.findsCount = A.finds.length;
  return A;
}

/* Body za probíhající workout se připíšou najednou až po jeho ukončení (RR 2026-12-15).
   Do té doby se odečtou z energie dne (opakování, výdrž i bonus za workout). Odečítá se nejvýš to, co data dne opravdu obsahují. */
function heldWorkoutEnergy(A) {
  A.held = 0;
  var c = typeof S !== 'undefined' && S ? S.current : null;
  if (!c || !c.sets || !c.sets.length) { woHeldStore(null); return; }
  var k = keyOf(new Date(c.end)), d = A.days[k];
  if (!d) return;
  var sum = {}, e = (d.w || 0) > 0 ? ENERGY.workout : 0;
  c.sets.forEach(function (x) { var n = exCanon(x.ex), o = (sum[n] = sum[n] || [0, 0]); o[0] += +x.reps || 0; o[1] += +x.sec || 0; });
  Object.keys(sum).forEach(function (n) { var t = d.ex[n]; if (t) e += Math.min(sum[n][0], t[0] || 0) * ENERGY.rep + Math.min(sum[n][1], t[2] || 0) * secE(k); });
  e = Math.max(0, Math.min(Math.round(e), A.energyDay[k] || 0));
  A.energyDay[k] -= e; A.held = e;
  woHeldStore(e ? { start: c.start, e: e } : null);
}
/* poslední zadržené body si pamatujeme, aby se animace ukázala i po automatickém konci workoutu (hodina bez setu) */
var woHeldLast = null;
function woHeldStore(o) {
  if (!o) return; // konec workoutu pozná woRewardCheck, záznam se maže až po animaci
  var j = JSON.stringify(o);
  if (j !== woHeldLast) { woHeldLast = j; store('woHeld', j); }
}
/* volá index.html po ukončení workoutu a při vykreslení: pokud zadržený workout skončil, připíše body s animací */
function woRewardCheck() {
  var raw = load('woHeld'); if (!raw || !ST || !ST.act) return;
  var o; try { o = JSON.parse(raw); } catch (e) { o = null; }
  if (o && typeof S !== 'undefined' && S && S.current && S.current.start === o.start) return; // pořád probíhá
  store('woHeld', ''); woHeldLast = null;
  if (!o || !o.e) return;
  var A = buildAgg();
  woRewardAnim(A, o.e);
}
/* úroveň a podíl kroužku pro libovolný stav energie (krok úrovně podle aktuální křivky) */
function woRingAt(L, step, e) {
  var n = Math.floor((e - L.from) / step);
  return { lvl: L.lvl + n, pct: (e - L.from - n * step) / step };
}
function woRewardAnim(A, gain) {
  var L = levelInfo(A), step = Math.max(1, L.to - L.from), e1 = A.energy, e0 = e1 - gain;
  var old = document.getElementById('woRew'); if (old) old.remove();
  var box = document.createElement('div'); box.id = 'woRew'; box.className = 'worew';
  var r = 62, C = 2 * Math.PI * r;
  box.innerHTML = _t('<div class="worew-in"><div class="worew-t">🏁 Workout ukončen</div>') +
    '<svg width="168" height="168" viewBox="0 0 168 168"><circle cx="84" cy="84" r="' + r + '" stroke="#2a2f3a" stroke-width="12" fill="none"/>' +
    '<circle id="woArc" cx="84" cy="84" r="' + r + '" stroke="var(--acc)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="0 ' + C + '" transform="rotate(-90 84 84)"/>' +
    '<text id="woLvl" x="84" y="84" text-anchor="middle" font-size="44" font-weight="800" fill="#e8eaf0"></text>' +
    _t('<text x="84" y="110" text-anchor="middle" font-size="14" fill="#8b93a5">úroveň</text></svg>') +
    '<div class="worew-g" id="woGain">+0 ⚡</div><div class="mut" id="woSub"></div></div>';
  document.body.appendChild(box);
  var arc = box.querySelector('#woArc'), lv = box.querySelector('#woLvl'), g = box.querySelector('#woGain'), sub = box.querySelector('#woSub');
  var lvl0 = woRingAt(L, step, e0).lvl, t0 = null, D = 1800, up = false, done = false;
  function paint(e) {
    var s = woRingAt(L, step, e);
    arc.setAttribute('stroke-dasharray', (C * clamp(s.pct, 0, 1)) + ' ' + C);
    lv.textContent = s.lvl;
    if (s.lvl > lvl0 && !up) { up = true; box.classList.add('lvup'); confetti(); }
    sub.textContent = up ? _t('⬆️ Nová úroveň ') + s.lvl + '!' : _t('do další úrovně ') + fmtN(Math.max(0, Math.ceil(L.from + (s.lvl - L.lvl + 1) * step - e))) + ' ⚡';
  }
  paint(e0);
  function frame(ts) {
    if (done) return;
    if (t0 === null) t0 = ts + 350; // krátká pauza, ať je vidět výchozí stav
    var p = clamp((ts - t0) / D, 0, 1), q = 1 - Math.pow(1 - p, 3);
    paint(e0 + gain * q); g.textContent = '+' + fmtN(Math.round(gain * q)) + ' ⚡';
    if (p < 1) requestAnimationFrame(frame); else setTimeout(close, 1700);
  }
  function close() { if (done) return; done = true; box.classList.add('out'); setTimeout(function () { box.remove(); }, 350); }
  box.onclick = close;
  requestAnimationFrame(function () { box.classList.add('on'); requestAnimationFrame(frame); });
}

/* Úroveň = 1 + body rozvoje postavy (RR 2026-12-14): každá nová úroveň = 1 bod, prahy viz ATTR_STEP a pointCurve */
function levelInfo(A) {
  var c = pointCurve(A), l = 1 + c.n;
  var title = LEVEL_TITLES.filter(function (t) { return t[0] <= l; }).pop()[1];
  return { lvl: l, from: c.from, to: c.to, pct: (A.energy - c.from) / Math.max(1, c.to - c.from), title: title };
}
/* ---------- ROZVOJ POSTAVY: body za energii, 8 parametrů 0–12, stropy z dat a z příběhu ----------
   Body: Akt I–II 1 bod za ATTR_STEP[0] ⚡, od začátku 3. aktu za ATTR_STEP[1] ⚡ (prahy doladit podle dat).
   Rozdělení je natrvalo (profil: attrs {k: n}, attrLog [[k, den]]).
   Stropy: Síla = průměr tří řad cviků (dolů), Rychlost = nejlepší tempo, Magie = pravidelnost, ostatní = strop knihy (STORY.attrCap). */
var ATTR_STEP = [2500, 4500], ATTR_MAX = 12, ATTR_BOOK_CAP = 4, ATTR_WINDOW = 42;
var INV_MAX = 12; // nejvýš 12 předmětů v inventáři vč. výbavy (RR 2026-12-13)
var ATTRS = [
  { k: 'sil', icon: '💪', name: 'Síla', data: 1 },
  { k: 'odo', icon: '🛡️', name: 'Odolnost', data: 1 },
  { k: 'ryc', icon: '🏃', name: 'Rychlost', data: 1 },
  { k: 'pre', icon: '🏹', name: 'Přesnost' },
  { k: 'kra', icon: '🌒', name: 'Kradmost' },
  { k: 'int', icon: '🧠', name: 'Inteligence' },
  { k: 'cha', icon: '🗣️', name: 'Charisma' },
  { k: 'mag', icon: '✨', name: 'Magie', data: 1 },
];
/* Síla: řádek = stupeň 1–12, [standardní anglický název cviku (nebo seznam), opakování v jedné sérii (u jednoruč na stranu)] */
var STR_LADDER = [
  { name: _t('Kliky'), rows: [['Wall Push-up', 15], ['Incline Push-up', 10], ['Incline Push-up', 20], ['Push-up', 5], ['Push-up', 15], ['Push-up', 25],
    ['Diamond Push-up', 12], ['Archer Push-up', 5], ['Archer Push-up', 10], ['One-Arm Incline Push-up', 5], ['One-Arm Incline Push-up', 12], ['One-Arm Push-up', 3]] },
  { name: _t('Shyby'), rows: [['Australian Pull-up', 10], ['Australian Pull-up', 20], ['Negative Pull-up', 5], [['Pull-up', 'Chin-up'], 1], [['Pull-up', 'Chin-up'], 5], [['Pull-up', 'Chin-up'], 10],
    [['Pull-up', 'Chin-up'], 15], ['Archer Pull-up', 3], ['Archer Pull-up', 6], ['Assisted One-Arm Pull-up', 3], ['One-Arm Negative Pull-up', 3], ['One-Arm Pull-up', 1]] },
  { name: _t('Dřepy'), rows: [[['Squat', 'Air Squat', 'Bodyweight Squat'], 20], [['Squat', 'Air Squat', 'Bodyweight Squat'], 40], ['Lunge', 15], ['Bulgarian Split Squat', 10], ['Bulgarian Split Squat', 20],
    ['Assisted Pistol Squat', 5], ['Box Pistol Squat', 5], ['Box Pistol Squat', 10], ['Pistol Squat', 1], ['Pistol Squat', 3], ['Pistol Squat', 6], ['Pistol Squat', 10]] },
];
/* Odolnost: cviky na čas, [název, sekundy výdrže] (u jednoruč / jedna noha na stranu); strop = průměr řad (dolů) */
var ODO_LADDER = [
  { name: _t('Visy'), rows: [['Dead Hang', 20], ['Dead Hang', 40], ['Dead Hang', 60], ['Dead Hang', 90], ['Dead Hang', 120], ['Flexed-Arm Hang', 30],
    ['Flexed-Arm Hang', 60], ['Assisted One-Arm Hang', 20], ['One-Arm Hang', 5], ['One-Arm Hang', 15], ['One-Arm Hang', 30], ['One-Arm Hang', 60]] },
  { name: _t('Střed těla'), rows: [['Plank', 30], ['Plank', 60], ['Plank', 90], ['Side Plank', 30], ['Side Plank', 60], ['Hollow Body Hold', 30],
    ['Hollow Body Hold', 60], ['One-Arm Plank', 15], ['One-Arm Plank', 30], ['L-Sit', 10], ['L-Sit', 20], ['L-Sit', 30]] },
  { name: _t('Nohy'), rows: [['Wall Sit', 30], ['Wall Sit', 60], ['Wall Sit', 90], ['Wall Sit', 120], ['Wall Sit', 180], ['Single-Leg Wall Sit', 30],
    ['Single-Leg Wall Sit', 60], ['Horse Stance', 120], ['Shrimp Squat Hold', 10], ['Shrimp Squat Hold', 20], ['Shrimp Squat Hold', 30], ['Single-Leg Wall Sit', 120]] },
  { name: _t('Stojky'), rows: [['Pike Hold', 30], ['Wall Handstand', 20], ['Wall Handstand', 45], ['Wall Handstand', 60], ['Handstand', 5], ['Handstand', 15],
    ['Handstand', 30], ['Handstand', 60], ['Wall One-Arm Handstand', 5], ['Wall One-Arm Handstand', 15], ['One-Arm Handstand', 3], ['One-Arm Handstand', 10]] },
];
/* Rychlost: čas na 5 km (s) pro stupeň 1–12; tempo z běhů ≥ 3 km za posledních 6 týdnů přepočtené na 5 km */
var SPEED_5K = [2400, 2250, 2100, 1980, 1860, 1740, 1650, 1560, 1470, 1380, 1290, 1200];
/* Magie: podíl dní za 365 dní (kroky ≥ 5000 a voda ≥ 2 l = 1, jen kroky = ½); 12 od 92 % */
var MAGIC = { steps: 5000, water: 2000, waterKey: 'Voda (ml)', full: 0.92 };

function exKey(s) { return normEx(s).replace(/s$/, ''); }
/* nejlepší hodnota za ATTR_WINDOW dní vč. Light (RR 2026-12-14: pro stropy postavy ano, pro rekordy dál ne);
   iMax = index maxima bez rozcviček v řádku ST.exDays, iWarm = index maxima rozcviček (skript v25+ s doplněnými sloupci) */
function exBestAll(A, iMax, iWarm) {
  var best = {}, from = windowFrom(A.today, ATTR_WINDOW), src = (ST && ST.exDays) || {};
  Object.keys(src).forEach(function (ex) {
    var k = exKey(ex);
    src[ex].forEach(function (a) { if (dlKey(a[1]) >= from) best[k] = Math.max(best[k] || 0, a[iMax] || 0, a[iWarm] || 0); });
    // negativní shyby zapsané přepínačem „Negativní“ plní v žebříčku stupeň „Negative Pull-up“
    var nk = iMax === 5 && { 'Pull-up': 'Negative Pull-up', 'Chin-up': 'Negative Pull-up', 'One-Arm Pull-up': 'One-Arm Negative Pull-up' }[ex];
    if (nk) src[ex].forEach(function (a) { if (dlKey(a[1]) >= from) (a[17] || []).forEach(function (p) { if (p[0] === 'r' && p[1] === 'Negativní') best[exKey(nk)] = Math.max(best[exKey(nk)] || 0, p[2]); }); });
  });
  return best;
}
/* stupeň každé řady žebříčku = nejvyšší splněný řádek; strop = průměr řad (dolů) */
function ladderInfo(lad, best, unit) {
  var groups = lad.map(function (g) {
    var lvl = 0;
    g.rows.forEach(function (r, i) { var names = [].concat(r[0]); if (names.some(function (n) { return (best[exKey(n)] || 0) >= r[1]; })) lvl = i + 1; });
    var nx = g.rows[lvl];
    return { name: g.name, lvl: lvl, next: nx ? [].concat(nx[0])[0] + ' ' + nx[1] + unit : null };
  });
  return { cap: Math.floor(groups.reduce(function (n, g) { return n + g.lvl; }, 0) / groups.length), groups: groups };
}
function strengthInfo(A) { return ladderInfo(STR_LADDER, exBestAll(A, 5, 15), '×'); } // max opakování v sérii
function enduranceInfo(A) { return ladderInfo(ODO_LADDER, exBestAll(A, 8, 16), ' s'); } // max výdrž
function speedInfo(A) {
  var from = windowFrom(A.today, ATTR_WINDOW), t5 = 0;
  (A.runs || []).forEach(function (r) { if (r.k >= from && r.km >= 3 && r.pace) { var t = r.pace * 60 * 5; t5 = t5 ? Math.min(t5, t) : t; } });
  return { cap: t5 ? SPEED_5K.filter(function (s) { return t5 <= s; }).length : 0, t5: t5, next: t5 && SPEED_5K.filter(function (s) { return t5 > s; })[0] };
}
function magicInfo(A) {
  var sc = 0, full = 0, half = 0, den = 0, P = pauseSet();
  for (var i = 0; i < 365; i++) {
    var k = addDays(A.today, -i), d = A.days[k];
    if (!d || !(d.s >= MAGIC.steps)) { if (!P[k]) den++; continue; } // den pauzy bez kroků se nepočítá
    den++;
    if (d.hb && d.hb[MAGIC.waterKey] >= MAGIC.water) { sc += 1; full++; } else { sc += 0.5; half++; }
  }
  var r = den ? sc / den : 0;
  return { cap: Math.min(ATTR_MAX, Math.floor(ATTR_MAX * r / MAGIC.full + 1e-9)), pct: r, full: full, half: half };
}
/* den, kdy začal 3. akt (dokončení jeho první kapitoly); do té doby platí levnější body */
function act3Start(prof) {
  var acts = [], first = {};
  allChapters().forEach(function (c) { if (c.act && acts.indexOf(c.act) < 0) { acts.push(c.act); first[c.act] = c.id; } });
  return acts[2] ? ((prof.sDates || {})[first[acts[2]]] || null) : null;
}
/* body (= úrovně − 1): Akt I–II za ATTR_STEP[0] ⚡, energie od začátku 3. aktu za ATTR_STEP[1] ⚡ */
function pointCurve(A) {
  if (A._pc) return A._pc;
  var d3 = act3Start(gameProfile()), E2 = 0;
  if (d3) Object.keys(A.eDay).forEach(function (k) { if (k >= d3) E2 += A.eDay[k]; });
  var E1 = Math.max(0, A.energy - E2), p1 = Math.floor(E1 / ATTR_STEP[0]), rest = E1 - p1 * ATTR_STEP[0];
  var p2 = d3 ? Math.floor((rest + E2) / ATTR_STEP[1]) : 0;
  var step = d3 ? ATTR_STEP[1] : ATTR_STEP[0], toNext = Math.round(d3 ? step - ((rest + E2) % step) : step - rest);
  return (A._pc = { n: p1 + p2, toNext: toNext, step: step, to: A.energy + toNext, from: A.energy + toNext - step });
}
function attrState(A) {
  var prof = gameProfile(), pc = pointCurve(A), p1 = pc.n, p2 = 0, toNext = pc.toNext, d3 = pc.step === ATTR_STEP[1];
  var vals = prof.attrs || {}, spent = 0;
  ATTRS.forEach(function (a) { spent += vals[a.k] || 0; });
  var st = strengthInfo(A), od = enduranceInfo(A), sp = speedInfo(A), mg = magicInfo(A), book = Math.min(ATTR_MAX, (ST && ST.story && ST.story.attrCap) || ATTR_BOOK_CAP);
  var caps = {};
  ATTRS.forEach(function (a) { caps[a.k] = Math.min(ATTR_MAX, a.k === 'sil' ? st.cap : a.k === 'odo' ? od.cap : a.k === 'ryc' ? sp.cap : a.k === 'mag' ? mg.cap : book); });
  return { earned: p1 + p2, spent: spent, free: Math.max(0, p1 + p2 - spent), toNext: Math.round(toNext), step: d3 ? ATTR_STEP[1] : ATTR_STEP[0],
    vals: vals, caps: caps, str: st, odo: od, speed: sp, magic: mg, book: book, log: prof.attrLog || [] };
}
function addAttrPoint(k) {
  var A = buildAgg(), S = attrState(A), a = ATTRS.filter(function (x) { return x.k === k; })[0], v = S.vals[k] || 0;
  if (!a || S.free < 1 || v >= S.caps[k]) return;
  if (!confirm(_t('Přidat bod do parametru ') + _t(a.name) + ' (' + v + ' → ' + (v + 1) + _t(')?\n\nRozdělení je natrvalo.'))) return;
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.attrs = p.attrs || {}; p.attrs[k] = v + 1;
  p.attrLog = (p.attrLog || []).concat([[k, A.today]]);
  saveGameProfile(p);
  toast(a.icon + ' ' + _t(a.name) + ' ' + (v + 1));
  renderGame();
}
function fmtMS(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
var gAttrOpen = false;
/* seznam všech stupňů 1–12 v nápovědě, dosažené zvýrazněné */
function ladderHtml(name, lvl, items) {
  return '<div class="gladder"><b>' + esc(name) + _t('</b> – stupeň ') + lvl + '<ol>' + items.map(function (t, i) { return '<li class="' + (i < lvl ? 'on' : i === lvl ? 'nx' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol></div>';
}
/* Rozbalovací karty Výzev (RR 2026-12-14): stav otevření se pamatuje v telefonu. */
var gFold = (function () { try { return JSON.parse(load('gfold') || '{}') || {}; } catch (e) { return {}; } })();
function foldCard(id, title, right, body) {
  return '<details class="card fold"' + (gFold[id] ? ' open' : '') + ' ontoggle="foldToggle(\'' + id + '\', this.open)"><summary class="rh"><span>' + title + '</span><span class="mut">' + (right || '') + '</span></summary>' + body + '</details>';
}
function foldToggle(id, open) {
  if (!!gFold[id] === open) return;
  gFold[id] = open; store('gfold', JSON.stringify(gFold));
  if (open && id === 'tot' && typeof gameLastA !== 'undefined' && gameLastA) drawTotals(gameLastA);
}
var gameLastA = null;
function attrCardHtml(A) {
  var S = attrState(A), h = '<div class="mut" style="margin-bottom:6px">' +
    (S.free ? '<b style="color:var(--acc)">' + pl(S.free, _t('bod'), _t('body'), _t('bodů')) + _t(' k rozdělení</b>') : _t('další bod za ') + fmtN(S.toNext) + ' ⚡') + '</div>';
  ATTRS.forEach(function (a) {
    var v = S.vals[a.k] || 0, cap = S.caps[a.k], can = S.free > 0 && v < cap;
    h += '<div class="gattr"><span class="gai">' + a.icon + '</span><span class="gan">' + _t(a.name) + '</span>' +
      '<span class="gad">' + Array.apply(null, Array(ATTR_MAX)).map(function (_, i) { return '<i class="' + (i < v ? 'on' : i < cap ? 'cap' : '') + '"></i>'; }).join('') + '</span>' +
      '<b class="gav">' + v + '</b>' + (can ? '<button class="chip sm gplus" data-attr="' + a.k + '">＋</button>' : '<span class="gplus"></span>') + '</div>';
  });
  var st = S.str, sp = S.speed, mg = S.magic;
  h += '<details class="glegend"' + (gAttrOpen ? ' open' : '') + _t(' ontoggle="gAttrOpen=this.open"><summary>ℹ️ Stropy a body</summary>') +
    _t('<div class="ln">💪 <b>Síla – strop ') + st.cap + _t('</b> = průměr řad (dolů), nejlepší série za ') + ATTR_WINDOW / 7 + _t(' týdnů vč. Light; u jednoruč a pistolí opakování na stranu:</div>') +
    STR_LADDER.map(function (g, gi) { return ladderHtml(g.name, st.groups[gi].lvl, g.rows.map(function (r) { return [].concat(r[0])[0] + ' ' + r[1] + '×'; })); }).join('') +
    _t('<div class="ln">🛡️ <b>Odolnost – strop ') + S.odo.cap + _t('</b> = průměr řad (dolů), nejdelší výdrž za ') + ATTR_WINDOW / 7 + _t(' týdnů vč. Light; u jednoruč a jedné nohy na stranu:</div>') +
    ODO_LADDER.map(function (g, gi) { return ladderHtml(g.name, S.odo.groups[gi].lvl, g.rows.map(function (r) { return r[0] + ' ' + r[1] + ' s'; })); }).join('') +
    _t('<div class="ln">🏃 <b>Rychlost – strop ') + sp.cap + '</b>: ' + (sp.t5 ? _t('nejlepší tempo odpovídá 5 km za ') + fmtMS(sp.t5) + (sp.next ? _t(' (další stupeň: ') + fmtMS(sp.next) + ')' : '') : _t('žádný běh ≥ 3 km za posledních ') + ATTR_WINDOW / 7 + _t(' týdnů')) + '</div>' +
    ladderHtml(_t('Čas na 5 km'), sp.cap, SPEED_5K.map(function (x) { return fmtMS(x); })) +
    _t('<div class="ln">✨ <b>Magie – strop ') + mg.cap + '</b>: ' + fmtN(mg.pct * 100, 1) + _t(' % za 365 dní (kroky i voda ') + mg.full + _t(' dní, jen kroky ') + mg.half + _t(' dní)</div>') +
    ladderHtml(_t('Podíl dní'), mg.cap, SPEED_5K.map(function (_, i) { return fmtN(Math.ceil((i + 1) / ATTR_MAX * MAGIC.full * 1000) / 10, 1) + ' %'; })) +
    _t('<div class="ln">📖 Ostatní parametry: strop ') + S.book + _t(', zvedá ho příběh.</div>') +
    _t('<div class="mut" style="margin-top:6px">Bod za ') + fmtN(S.step) + _t(' ⚡ (Akt I–II ') + fmtN(ATTR_STEP[0]) + _t(', pak ') + fmtN(ATTR_STEP[1]) + _t('). Získáno ') + S.earned + _t(', rozděleno ') + S.spent + _t('. Rozdělení je natrvalo; když strop klesne, body zůstanou. Projeví se v dalších aktech příběhu.</div></details>');
  return foldCard('attr', _t('🧬 Postava'), S.free ? '<b style="color:var(--acc)">' + pl(S.free, _t('bod'), _t('body'), _t('bodů')) + _t(' k rozdělení</b>') : '', h);
}
/* ---------- PŘÍBĚH: kapitoly z listu Příběh, odemykání podle aktivních dní ---------- */
function allChapters() {
  return CHAPTERS.map(function (c, i) { return { id: String(c.id), idx: i, act: c.act || '', c: c }; });
}
function dayCredit(e) { return e >= STORY_E[1] ? 2 : e >= STORY_E[0] ? 1 : 0; }
function storyState(A, prof) {
  var list = allChapters(), start = prof.sStart || A.today, earned = 1; // první kapitola zdarma
  A.keys.forEach(function (k) { if (k >= start) earned += dayCredit(A.eDay[k] || 0); });
  var done = Math.min(prof.sDone || 0, list.length);
  var S = { list: list, start: start, earned: earned, done: done, avail: Math.min(earned, list.length), eToday: A.eDay[A.today] || 0 };
  S.today = dayCredit(S.eToday);
  S.rewards = list.slice(0, done).map(function (c) { return c.c.reward; }).filter(Boolean);
  S.cur = done < list.length ? list[done] : null;
  var chosen = prof.choices || {};
  S.choices = chosen;
  S.pending = list.slice(0, done).filter(function (c) { return parseVol(c.c.vol) && !chosen[c.id]; })[0] || null;
  S.ready = !!S.cur && done < S.avail;
  return S;
}
function storyHint(S) {
  if (!S.cur) return _t('📜 Další kapitoly ještě nejsou napsané. Pošli Claudovi export (🎯 Cíle → 📋 Pro Clauda).');
  if (S.ready) return _t('📖 Další kapitola je připravená.');
  if (S.today >= 2) return _t('🌙 Dnešní kapitoly máš za sebou (max. 2 denně). Pokračuj zítra.');
  var need = STORY_E[S.today] - S.eToday;
  return _t('⚡ Další kapitola dnes za ') + fmtN(Math.ceil(need)) + _t(' ⚡ (dnes ') + fmtN(Math.round(S.eToday)) + ' / ' + STORY_E[S.today] + ').';
}
/* Volba: první řádky = otázka, pak „A: možnost | reakce“, „B: …“ (až F). Od Aktu II může popisek začínat podmínkami
   v hranatých závorkách: [has:ID] jen s předmětem, [use:ID] použije a spotřebuje předmět (obojí bez předmětu skryté),
   [get:ID] hrdina předmět získá, [Síla 2] parametr aspoň 2 (jinak zamčená s nápovědou). Víc podmínek: [use:X][get:Y]. */
function parseOptTags(label) {
  var o = { has: [], use: [], get: [], attr: [] }, m;
  while ((m = label.match(/^\s*\[([^\]]+)\]\s*/))) {
    label = label.slice(m[0].length);
    m[1].split(',').forEach(function (t) {
      t = t.trim();
      var mm = t.match(/^(has|use|get)\s*:\s*(\S+)$/i);
      if (mm) { o[mm[1].toLowerCase()].push(mm[2]); return; }
      var am = t.match(/^(.+?)\s+(\d+)$/), a = am && ATTRS.filter(function (x) { return normEx(x.name) === normEx(am[1]); })[0];
      if (a) o.attr.push({ k: a.k, n: +am[2], name: _t(a.name), icon: a.icon });
    });
  }
  o.label = label.trim();
  return o;
}
function parseVol(txt) {
  if (!txt) return null;
  var q = [], opts = [];
  String(txt).split(/\n/).forEach(function (l) {
    var m = l.match(/^\s*([A-F])\s*[:)]\s*(.*)$/);
    if (m) { var p = m[2].split('|'), t = parseOptTags(p[0]); opts.push({ letter: m[1], label: t.label, react: p.slice(1).join('|').trim(), tags: t }); }
    else if (l.trim()) q.push(l.trim());
  });
  return opts.length >= 2 ? { q: q.join(' '), opts: opts } : null;
}
/* předměty z voleb: [get:] přidá, [use:] odebere do vzpomínek (v pořadí kapitol) */
function itemFlow(S, base) {
  var owned = [], used = [];
  base.forEach(function (id) { if (owned.indexOf(id) < 0) owned.push(id); });
  S.list.slice(0, S.done).forEach(function (c) {
    var m = S.choices[c.id], v = m && parseVol(c.c.vol), o = v && v.opts[m.k];
    if (!o) return;
    o.tags.get.forEach(function (id) { if (owned.indexOf(id) < 0 && used.indexOf(id) < 0) owned.push(id); });
    o.tags.use.forEach(function (id) { var i = owned.indexOf(id); if (i > -1) owned.splice(i, 1); if (used.indexOf(id) < 0) used.push(id); });
  });
  return { owned: owned, used: used };
}
/* stav možnosti pro hráče: hidden (chybí předmět), lock (nízký parametr) */
function optState(o, A) {
  var t = o.tags, need = t.has.concat(t.use), vals = gameProfile().attrs || {};
  if (need.some(function (id) { return A.relics.indexOf(id) < 0; })) return { hidden: true };
  var low = t.attr.filter(function (a) { return (vals[a.k] || 0) < a.n; });
  return low.length ? { lock: _t('vyžaduje ') + low.map(function (a) { return a.icon + ' ' + a.name + ' ' + a.n; }).join(', ') } : {};
}
function chooseVol(idx, k) {
  var A = buildAgg(), S = A.st, c = S.list[idx], v = c && parseVol(c.c.vol);
  if (!v || !v.opts[k] || idx >= S.done || S.choices[c.id]) return;
  var os = optState(v.opts[k], A);
  if (os.hidden || os.lock) return;
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.choices = p.choices || {};
  p.choices[c.id] = { k: k, l: v.opts[k].label, d: A.today };
  saveGameProfile(p);
  openChapter(c.id, false, true);
}
function parseChal(txt) {
  return String(txt || '').split(/\s*\/\s*|\s+nebo\s+/i).map(function (p) {
    var m = p.trim().match(/^(.*?)\s*[×x]?\s*(\d+)\s*(s|sek\w*)?$/i);
    return m && m[1] ? noGear({ ex: m[1].trim(), n: parseInt(m[2], 10), sec: !!m[3] }) : null;
  }).filter(function (o, i, all) {
    return o && !all.slice(0, i).some(function (x) { return x && exCanon(x.ex) === exCanon(o.ex); }); // náhrada nesmí zdvojit možnost
  });
}
/* Výzva příběhu musí jít splnit kdekoliv: cvik na hrazdě, kruzích, bradlech nebo s činkou se nahradí
   cvikem bez náčiní (výdrž → Plank 3/4 času na celých 5 s, opakování → Lunge 20×). */
var GEAR_RE = /hang|pullup|chinup|muscleup|^dips?$|(bar|ring|bench|chair)dips?|row$|lever|hrazd|kruh|bradl|cink|barbell|dumbbell|kettlebell|deadlift|benchpress/;
function noGear(o) {
  if (!GEAR_RE.test(normEx(exCanon(o.ex))) && !GEAR_RE.test(normEx(o.ex))) return o;
  return o.sec || isTimedEx(exCanon(o.ex)) ? { ex: 'Plank', n: Math.max(20, Math.round(o.n * 0.75 / 5) * 5), sec: true } : { ex: 'Lunge', n: 20, sec: false };
}
function normEx(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
/* české názvy cviků (hlavně z výzev příběhu) → anglický název z nabídky; klíč = normEx(název) */
var EX_ALIAS = {};
[['Squat', 'drep', 'drepy'], ['Push-up', 'klik', 'kliky'], ['Lunge', 'vypad', 'vypady'], ['Pull-up', 'shyb', 'shyby'],
 ['Plank', 'prkno', 'plank'], ['Side Plank', 'bocniprkno', 'bocniplank'], ['Sit-up', 'sedleh', 'sedlehy'], ['Crunch', 'zkracovacka', 'zkracovacky', 'brusak', 'brusaky'],
 ['Burpee', 'angliak', 'angliaky', 'burpees'], ['Dip', 'dipy', 'klikynabradlech'], ['Glute Bridge', 'most', 'hyzdovymost', 'panevnimost'],
 ['Jumping Jack', 'panak', 'panaci', 'skakajicipanak', 'skakajicipanaci'], ['Mountain Climber', 'horolezec', 'horolezci'],
 ['Calf Raise', 'vypon', 'vypony', 'vyponynaspicky'], ['Wall Sit', 'sedudzi', 'zidle', 'zidleuzdi'], ['Dead Hang', 'vis', 'visnahrazde'],
 ['Handstand', 'stojka', 'stojkanarukou', 'stojkanarukou'], ['Leg Raise', 'zvedaninohou', 'zvedanynohy'], ['Jump Squat', 'drepsvyskokem', 'drepysvyskokem', 'vyskokyzdrepu'],
 ['Bird Dog', 'ptakpes'], ['Superman', 'superman'], ['Step-up', 'vystupnasedacku', 'vystupy']
].forEach(function (a) { a.slice(1).forEach(function (k) { EX_ALIAS[k] = a[0]; }); });
function exCanon(name) { return EX_ALIAS[normEx(name)] || name; }
/* najde odpovídající cvik z tvých cviků; české názvy z výzev nejdřív převede na anglické (Dřep → Squat) */
function resolveEx(name) {
  if (EX_ALIAS[normEx(name)]) return EX_ALIAS[normEx(name)];
  var known = Object.keys((ST && ST.exDays) || {}).concat(Object.keys(buildAggCache.exTot || {})), n = normEx(name);
  var hit = known.filter(function (k) { return normEx(k) === n; })[0] ||
    known.filter(function (k) { var a = normEx(k); return a.length >= 4 && n.length >= 4 && (a.indexOf(n.slice(0, 4)) === 0) && (a.indexOf(n) === 0 || n.indexOf(a) === 0 || a.slice(0, 4) === n.slice(0, 4)); })[0];
  return hit || name;
}
var buildAggCache = {};
/* minivýzva na čas: odpočet ve stejném okně jako cvik na čas, po doběhnutí „Potvrdit výzvu“ → completeChapter */
function startChapterTimer(idx, opt) {
  var c = buildAgg().st.list[idx], o = c && parseChal(c.c.ch)[opt];
  if (!o) return;
  closeModal();
  runTimed({ ex: resolveEx(o.ex), target: o.n, ch: { i: idx, k: opt, id: c.id } });
}
/* po splnění výzvy se zeptá na obtížnost (RR 2027-01-01); B = dokončeno s přestávkou, do grafů a rekordů se nepočítá */
function askChapterEffort(idx, opt) {
  var c = buildAgg().st.list[idx], o = c && parseChal(c.c.ch)[opt];
  if (!o) { completeChapter(idx, opt, 'H'); return; }
  var ex = resolveEx(o.ex), sec = o.sec || isTimedEx(ex), b = function (e, t) { return '<button class="btn2" data-cheff="' + idx + '|' + opt + '|' + e + '" style="height:auto;min-height:52px;padding:8px">' + EFF[e] + '<br><span class="mut" style="font-size:13px">' + t + '</span></button>'; };
  openModal(_t('<h2>Jak těžké to bylo?</h2><div class="mut">') + o.n + (sec ? ' s ' : '× ') + esc(ex) + '</div><div class="mbtns">' +
    b('L', _t('v pohodě, zbývalo hodně sil')) + b('H', _t('těžké, pár opakování by ještě šlo')) + b('F', _t('na doraz, v kuse')) + b('B', _t('s přestávkou, nešlo to v kuse')) +
    '<button class="btn2" data-chap="' + esc(c.id) + _t('">Zpět ke kapitole</button></div>'));
}
function completeChapter(idx, opt, eff) {
  var A = buildAgg(), S = A.st, c = S.list[idx];
  if (!c || idx !== S.done || !S.ready || S.pending) return;
  var o = parseChal(c.c.ch)[opt];
  if (o) {
    var ex = resolveEx(o.ex), sec = o.sec || isTimedEx(ex);
    enqueue({ type: 'set', wo: '', ex: ex, reps: sec ? 0 : o.n, sec: sec ? o.n : 0, w: '', band: '', note: _t('Výzva příběhu: ') + c.c.name, warm: true, eff: eff || 'L', wid: '-' });
  }
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.sStart = p.sStart || S.start; p.sDone = idx + 1;
  p.sDates = p.sDates || {}; p.sDates[c.id] = A.today; // kdy byla kapitola dokončena (pro export)
  freezeActChallenge(c, A, p);
  saveGameProfile(p);
  if (typeof derive === 'function') derive();
  if (c.c.reward) toast('🎒 ' + LABELS.relics + ': ' + relicName(c.c.reward));
  openChapter(c.id, true);
  if (typeof gameAfterSave === 'function') gameAfterSave();
}
function allRelics() { return RELICS.concat(((gameProfile().content || {}).relics) || []); }

/* ---------- TÝDENNÍ ÚKOLY A VÝZVA AKTU (list Questy v tabulce, od Aktu II) ----------
   Cíl = „metrika číslo“, u výzvy aktu 5 čísel oddělených lomítkem (milníky).
   Metriky: energie, opakovani, km, kroky, dny (aktivní dny), workouty, behy, cvik:Název          */
var QMETRICS = {
  energie: { name: _t('⚡ energie'), unit: ' ⚡', val: function (A, k) { return A.eDayBase ? A.eDayBase[k] || 0 : 0; } },
  opakovani: { name: _t('opakování (vč. Light)'), unit: '×', val: function (A, k) { var d = A.days[k], t = 0; if (d) for (var e in d.ex) t += d.ex[e][0]; return t; } },
  km: { name: _t('km běhu'), unit: ' km', dec: 1, val: function (A, k) { return (A.days[k] || {}).km || 0; } },
  kroky: { name: _t('kroků'), unit: _t(' kroků'), val: function (A, k) { return (A.days[k] || {}).s || 0; } },
  dny: { name: _t('aktivních dní'), unit: _t(' dní'), val: function (A, k) { return isActive(A.days[k]) ? 1 : 0; } },
  workouty: { name: _t('workoutů'), unit: '×', val: function (A, k) { return (A.days[k] || {}).w || 0; } },
  behy: { name: _t('běhů'), unit: '×', val: function (A, k) { return (A.days[k] || {}).rn || 0; } },
};
QMETRICS.aktivnidny = QMETRICS.dny;
function parseQGoal(txt) {
  var m = String(txt || '').trim().match(/^(.*?)\s+([\d\s.,\/]+)$/);
  if (!m) return null;
  var key = m[1].trim(), nums = m[2].split('/').map(function (x) { return parseFloat(x.replace(/\s/g, '').replace(',', '.')); }).filter(function (x) { return x > 0; });
  var M = null;
  if (/^cvik\s*:/i.test(key)) {
    var ex = key.replace(/^cvik\s*:/i, '').trim();
    M = { name: ex, unit: '×', val: function (A, k) { return dayEx(A, k, resolveEx(ex)); } };
  } else M = QMETRICS[normEx(key)];
  return M && nums.length ? { m: M, n: nums } : null;
}
/* délka úkolu se zapíše při startu (n), pozdější změna v tabulce běžící úkol nezkrátí; starší záznamy bez n mají aspoň 7 dní */
function sideQuestDays(q, r) { return r.s ? r.n || Math.max(q.days || 7, 7) : q.days || 7; }
function sideQuestState(A, prof) {
  var sq = prof.sq || {}, S = A.st, doneIds = {}, out = [];
  S.list.slice(0, S.done).forEach(function (c) { doneIds[c.id] = 1; });
  QDEFS.forEach(function (q) {
    var g = parseQGoal(q.goal);
    if (!g || !q.id || !doneIds[String(q.after)]) return;
    var r = sq[q.id] || {}, start = r.s || A.today;
    var x = { q: q, g: g, rec: r, start: start, fresh: !r.s };
    x.end = q.type === 'w' ? spanFrom(start, sideQuestDays(q, r), A.today, function (k) { return g.m.val(A, k) > 0; }).end : (r.d || A.today); // dny pauzy termín posunou
    var to = x.end < A.today ? x.end : A.today, v = 0;
    for (var k = start; k <= to; k = addDays(k, 1)) v += g.m.val(A, k);
    var closed = q.type === 'w' ? (r.done || r.fail) : r.d;
    x.v = closed && r.v !== undefined ? r.v : v;
    if (q.type === 'w') {
      x.target = g.n[0];
      x.state = r.done ? 'done' : r.fail ? 'failed' : x.v >= x.target ? 'done' : A.today > x.end ? 'failed' : 'active';
    } else {
      x.level = closed && r.m !== undefined ? r.m : g.n.filter(function (n) { return x.v >= n; }).length;
      x.next = g.n[x.level] || null;
      x.state = closed ? 'closed' : 'active';
      x.lines = String(q.miles || '').split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    out.push(x);
  });
  return out;
}
/* zapíše začátky, splnění, nesplnění a nové milníky do profilu (jednou) */
function checkSideQuests(A) {
  var p = null, msgs = [];
  var P = function () { if (!p) { p = JSON.parse(JSON.stringify(gameProfile())); p.sq = p.sq || {}; } return p; };
  (A.sq || []).forEach(function (x) {
    var id = x.q.id, r;
    if (x.fresh) { P().sq[id] = x.q.type === 'w' ? { s: x.start, n: x.q.days || 7 } : { s: x.start }; msgs.push((x.q.icon || '🗺️') + ' ' + (x.q.type === 'w' ? _t('Nový týdenní úkol') : _t('Nová výzva aktu')) + ': ' + x.q.name); }
    if (x.q.type === 'w') {
      if (x.state === 'done' && !x.rec.done) { r = P().sq[id] = P().sq[id] || { s: x.start }; r.done = A.today; r.v = x.v; msgs.push(_t('✅ Týdenní úkol splněn: ') + x.q.name); }
      else if (x.state === 'failed' && !x.rec.fail) { r = P().sq[id] = P().sq[id] || { s: x.start }; r.fail = A.today; r.v = x.v; }
    } else if (x.state === 'active' && x.level > (x.rec.ann || 0)) {
      r = P().sq[id] = P().sq[id] || { s: x.start }; r.ann = x.level;
      var ln = x.lines[x.level - 1] || ''; // 1. milník konec nemění (1. konec platí i bez něj) → jen příběhová věta
      msgs.push(_t('🏁 Výzva aktu: ') + (x.level > 1 ? _t('Dosáhl jsi ') + x.level + _t('. konce z ') + x.g.n.length + (ln ? '. ' + ln : '') : ln || _t('první milník splněn')));
    }
  });
  if (p) saveGameProfile(p);
  msgs.forEach(function (m, i) { setTimeout(function () { toast(m); }, i * 2600); });
  return !!p;
}
/* text druhé části kapitoly: u finále aktu varianta podle dosaženého milníku */
function finaleVariant(c) {
  var sq = gameProfile().sq || {}, out = null;
  QDEFS.forEach(function (q) {
    if (q.type !== 'a' || String(q.fin) !== String(c.id)) return;
    var r = sq[q.id];
    if (r && r.d) out = { n: Math.max(r.m || 0, 1), q: q };
  });
  return out;
}
function chapT2(c) { var f = finaleVariant(c), v = f && (f.q.vars || [])[f.n - 1]; return v || c.c.t2; }
/* ilustrace: kapitola = ch + číslo, finále = ch + číslo + -vN, týdenní úkol = q-ID */
function chapIluKey(c) { var f = finaleVariant(c); return String(c.id) + (f ? '-v' + f.n : ''); }
/* při dokončení finálové kapitoly se zamrazí dosažený milník */
function freezeActChallenge(c, A, p) {
  (A.sq || []).forEach(function (x) {
    if (x.q.type !== 'a' || x.state !== 'active' || String(x.q.fin) !== String(c.id)) return;
    p.sq = p.sq || {};
    var r = p.sq[x.q.id] = p.sq[x.q.id] || { s: x.start };
    r.d = A.today; r.m = x.level; r.v = x.v; r.ann = Math.max(r.ann || 0, x.level);
  });
}
function sideQuestCards(A, only) {
  var h = '', recent = addDays(A.today, -3);
  (A.sq || []).forEach(function (x) {
    var q = x.q, r = x.rec, unit = x.g.m.unit, f = function (v) { return fmtN(v, x.g.m.dec && v % 1 ? 1 : 0); };
    if (only && (q.type === 'w' ? 'w' : 'a') !== only) return;
    if (q.type === 'w') {
      var endK = r.done || r.fail;
      if (x.state !== 'active' && endK && endK < recent) return;
      h += '<div class="card gside' + (x.state === 'done' ? ' gquest done' : '') + '"><div class="rh"><span>' + (q.icon || '🗺️') + _t(' Týdenní úkol</span><span class="mut">') +
        (x.state === 'active' ? _t('do ') + fmtDateK(x.end) : x.state === 'done' ? _t('✅ splněno') : _t('nesplněno')) + '</span></div>' +
        '<div class="ln"><b>' + esc(q.name) + '</b></div>' + questIntro(q) +
        bar(x.v / x.target) + '<div class="mut">' + f(Math.min(x.v, x.target)) + ' / ' + f(x.target) + unit + ' · ' + esc(x.g.m.name) + '</div>';
      if (x.state === 'done') h += '<div id="ilu-q-' + esc(q.id) + '" data-id="q-' + esc(q.id) + '" style="display:none;margin-top:10px"></div>' +
        (q.done ? '<div class="story" style="margin-top:8px">' + esc(q.done) + '</div>' : '') +
        (q.reward && relicName(q.reward) ? '<div class="ln">🎒 ' + esc(LABELS.relics) + ': <b>' + esc(relicName(q.reward)) + '</b></div>' : '') + '<div class="mut">+' + ENERGY.side + ' ⚡</div>';
      if (x.state === 'failed' && q.fail) h += '<div class="story" style="margin-top:8px">' + esc(q.fail) + '</div>';
      h += '</div>';
    } else {
      if (x.state === 'closed' && r.d < recent) return;
      var N = x.g.n.length, end = Math.max(x.level, 1); // 0 i 1 milník = 1. konec
      h += '<div class="card"><div class="rh"><span>' + (q.icon || '🏁') + _t(' Výzva aktu</span><span class="mut">konec ') + end + ' / ' + N + '</span></div>' +
        '<div class="ln"><b>' + esc(q.name) + '</b></div>' + questIntro(q) +
        actAxis(x.g.n, x.v, f) +
        '<div class="mut"><b>' + f(x.v) + unit + '</b>' + (unit === '×' ? ' ' + esc(x.g.m.name) : '') + (x.state === 'closed' ? '' : end < N ? _t(' · do ') + (end + 1) + _t('. konce chybí ') + f(x.g.n[end] - x.v) + unit : _t(' · nejvyšší konec dosažen')) + '</div>' +
        x.lines.slice(0, x.level).map(function (l, i) { return '<div class="ln">' + (i + 1) + '. ' + esc(l) + '</div>'; }).join('') +
        '<div class="mut" style="margin-top:6px">' + (x.state === 'closed' ? _t('Výzva uzavřena. Konec aktu se odvinul od toho, kam jsi došel.') : _t('Počítá se do dokončení poslední kapitoly aktu. Podle toho, kam na ose dojdeš, se odvine konec aktu.')) + '</div></div>';
    }
  });
  return h;
}
function questIntro(q) {
  if (!q.intro) return '';
  var t = '<div class="story" style="margin:6px 0">' + esc(q.intro) + '</div>';
  return zlOn() ? '<details class="zlintro"' + (gFold['qi-' + q.id] ? ' open' : '') + ' ontoggle="foldToggle(\'qi-' + esc(q.id) + _t('\', this.open)"><summary>O co jde</summary>') + t + '</details>' : t;
}
function fmtDateK(k) { var p = String(k).split('-'); return p.length === 3 ? (+p[2]) + '. ' + (+p[1]) + '.' : k; }

/* ---------- vyhodnocení cíle ---------- */
function goalLen(g) { return kDay(g.end) - kDay(g.start) + 1; }
function evalGoal(g, A) {
  var T = GOAL_TYPES[g.type];
  if (!T) return { pct: 0, txt: _t('Neznámý typ cíle'), state: 'active' };
  var p = g.p || {}, today = A.today, yest = addDays(today, -1), saved = g.saved || [];
  var sp = spanFrom(g.start, goalLen(g), today, function (k) { var v = T.value(A, k, p); return T.kind === 'each' || T.kind === 'count' ? T.ok(v, p) : v > 0; }), keys = sp.keys, all = keys.concat(sp.skip).sort(), end = sp.end; // dny pauzy se nepočítají, termín se posune
  var unit = T.unit ? T.unit(p) : '', fmtV = T.fmt || function (v) { return fmtN(v, v % 1 ? 1 : 0); };
  var R = { strip: [], state: 'active', end: end, paused: sp.skip.length };
  if (T.kind === 'each' || T.kind === 'count') {
    var okN = 0, miss = [], open = 0;
    all.forEach(function (k2) {
      var v = T.value(A, k2, p), ok = T.ok(v, p), st;
      if (sp.skip.indexOf(k2) > -1) { R.strip.push({ k: k2, st: 'pause', v: v }); return; }
      if (ok) { okN++; st = 'ok'; }
      else if (saved.indexOf(k2) > -1) { okN++; st = 'saved'; }
      else if (k2 < yest) { st = 'miss'; miss.push(k2); }
      else if (k2 <= today) { st = k2 === today ? 'today' : 'late'; open++; }
      else { st = 'future'; open++; }
      R.strip.push({ k: k2, st: st, v: v });
    });
    var need = T.kind === 'each' ? keys.length : Math.min(p.days || 1, keys.length);
    R.pct = okN / need;
    R.txt = okN + ' / ' + need + _t(' dní');
    var tv = T.value(A, today, p);
    if (today >= g.start && today <= end && !isPaused(today) && !T.ok(tv, p)) R.next = _t('Dnes zatím ') + fmtV(tv) + unit + _t(' z ') + fmtV(p.n || 1) + unit;
    if (okN >= need) R.state = 'done';
    else if (T.kind === 'each' && miss.length) { R.state = 'failed'; R.missDays = miss; }
    else if (T.kind === 'count' && okN + open < need) R.state = 'failed';
    else if (today > addDays(end, 1)) R.state = 'failed';
  } else if (T.kind === 'sum') {
    var sum = all.reduce(function (s, k2) { return s + (k2 <= today ? T.value(A, k2, p) : 0); }, 0), tg = T.target(p);
    R.pct = sum / tg; R.txt = fmtV(sum) + ' / ' + fmtV(tg) + unit;
    var left = keys.filter(function (k2) { return k2 >= today; }).length;
    if (sum < tg && left > 0) R.next = _t('Zbývá ') + fmtV(tg - sum) + unit + ' · ' + fmtV(Math.ceil((tg - sum) / left)) + unit + _t(' denně');
    if (sum >= tg) R.state = 'done'; else if (today > addDays(end, 1)) R.state = 'failed';
  } else if (T.kind === 'once') {
    var best = 0, hit = null;
    all.forEach(function (k2) { if (k2 > today) return; var v = T.value(A, k2, p); if (T.ok(v, p)) hit = hit || k2; if (v) best = T.fmt ? (best ? Math.min(best, v) : v) : Math.max(best, v); });
    R.pct = hit ? 1 : 0; R.txt = _t('nejlépe: ') + (best ? fmtV(best) + unit : '–');
    if (hit) R.state = 'done'; else if (today > addDays(end, 1)) R.state = 'failed';
  } else if (T.kind === 'week') {
    var weeks = Math.ceil(keys.length / 7), okW = 0, failW = false;
    for (var w = 0; w < weeks; w++) {
      var wk = keys.slice(w * 7, w * 7 + 7), c = wk.reduce(function (s, k2) { return s + (k2 <= today ? T.value(A, k2, p) : 0); }, 0);
      var closed = wk[wk.length - 1] < yest, ok2 = c >= p.n;
      if (ok2) okW++; else if (closed) failW = true;
      R.strip.push({ k: wk[0], st: ok2 ? 'ok' : closed ? 'miss' : 'future', v: c, week: true });
    }
    R.pct = okW / weeks; R.txt = okW + ' / ' + weeks + _t(' týdnů');
    if (okW >= weeks) R.state = 'done'; else if (failW) R.state = 'failed';
  }
  R.pct = clamp(R.pct || 0, 0, 1);
  return R;
}
function goalReward(g, A) {
  var T = GOAL_TYPES[g.type], len = goalLen(g), b = T.baseline(A, g.p), amb = clamp(T.amb(b, g.p, len) || 1, 0.6, 3);
  var xp = Math.round(40 * Math.pow(len, 0.55) * amb / 5) * 5;
  var stars = xp < 90 ? 1 : xp < 160 ? 2 : xp < 280 ? 3 : xp < 450 ? 4 : 5;
  return { xp: xp, stars: stars, base: b };
}
function relicFor(g, A) {
  var want = g.stars >= 5 ? 'l' : g.stars >= 4 ? 'e' : g.stars >= 3 ? 'r' : 'c';
  var all = allRelics().filter(function (r) { return r.src !== 'story'; }), owned = A.relics, order = ['c', 'r', 'e', 'l'];
  var pick = all.filter(function (r) { return r.r === want && owned.indexOf(r.id) < 0; })[0];
  for (var i = order.indexOf(want); !pick && i >= 0; i--) pick = all.filter(function (r) { return r.r === order[i] && owned.indexOf(r.id) < 0; })[0];
  if (!pick) pick = all.filter(function (r) { return owned.indexOf(r.id) < 0; })[0];
  return pick ? pick.id : null;
}

/* ---------- data a ukládání ---------- */
function gameGoals() { return ((ST && ST.goals) || []).slice(); }
function gameProfile() { return (ST && ST.profile) || {}; }
function saveChallenge(g) {
  enqueue({ type: 'chal', goal: g });
  if (ST) { ST.goals = (ST.goals || []).filter(function (x) { return x.id !== g.id; }).concat([g]); stStr = JSON.stringify(ST); store('ST', stStr); }
}
function saveGameProfile(p) {
  enqueue({ type: 'profile', profile: p });
  if (ST) { ST.profile = p; stStr = JSON.stringify(ST); store('ST', stStr); }
}

/* projde aktivní cíle: splněné → odměny, zmeškaný den → amulet, jinak nesplněno */
function checkGoals(A) {
  var changed = false;
  gameGoals().forEach(function (g) {
    if (g.status !== 'active') return;
    var R = evalGoal(g, A);
    if (R.state === 'failed' && R.missDays && A.amulets >= R.missDays.length && GOAL_TYPES[g.type].kind === 'each') {
      g.saved = (g.saved || []).concat(R.missDays); A.amulets -= R.missDays.length;
      saveChallenge(g); changed = true;
      toast(_t('🧿 Amulet zachránil tvůj cíl „') + goalTitle(g) + _t('“'));
      return;
    }
    if (R.state === 'done') {
      g.status = 'done'; g.doneAt = A.today; g.relic = relicFor(g, A);
      if (g.relic) A.relics.push(g.relic);
      saveChallenge(g); changed = true;
    } else if (R.state === 'failed') {
      g.status = 'failed'; g.endedAt = A.today; saveChallenge(g); changed = true;
    }
  });
  return changed;
}
/* denní výzva */
function questDef(id) { return QUESTS.filter(function (q) { return q.id === id; })[0]; }
function hhmm(h) { return Math.floor(h) + ':' + ('0' + Math.round((h % 1) * 60)).slice(-2); }
/* vylosuje výzvu na den k (z dat, která jsou teď k dispozici) */
function rollQuest(A, k) {
  var cands = [];
  QUESTS.forEach(function (d) { var x = inCs(function () { var y = d.gen(A); if (y) y.text = d.txt(y); return y; }); if (x) { x.id = d.id; if (d.by) x.by = d.by; x.w = d.w || 1; cands.push(x); } });
  if (!cands.length) return null;
  var tw = cands.reduce(function (n, x) { return n + x.w; }, 0), r = hash01('quest' + k) * tw, q = cands[cands.length - 1];
  for (var i = 0; i < cands.length; i++) { r -= cands[i].w; if (r < 0) { q = cands[i]; break; } }
  delete q.w;
  return q;
}
/* výzva na den k: uložená v profilu (qplan), jinak se vylosuje a uloží */
function plannedQuest(A, k) {
  var plan = gameProfile().qplan || {};
  if (plan[k] && questDef(plan[k].id)) return JSON.parse(JSON.stringify(plan[k]));
  var q = rollQuest(A, k);
  if (!q) return null;
  var p = JSON.parse(JSON.stringify(gameProfile())), np = {};
  Object.keys(p.qplan || {}).forEach(function (d) { if (d >= addDays(A.today, -2)) np[d] = p.qplan[d]; }); // starší dny pryč
  np[k] = q; p.qplan = np;
  saveGameProfile(p);
  return JSON.parse(JSON.stringify(q));
}
function questLate(q, now) { if (!q || !q.by) return false; var d = now || new Date(); return d.getHours() + d.getMinutes() / 60 >= q.by; }
function dailyQuest(A) {
  var q = plannedQuest(A, A.today);
  if (!q) return null;
  q.v = questDef(q.id).val(A, q); q.done = (gameProfile().quests || []).some(function (x) { return x.k === A.today; });
  q.expired = !q.done && questLate(q); // po termínu nesplněná výzva pro dnešek propadá
  return q;
}
function tomorrowQuest(A) { return plannedQuest(A, addDays(A.today, 1)); }
function checkQuest(A) {
  var q = dailyQuest(A);
  if (!q || q.done || q.expired || q.v < q.target) return false;
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.quests = (p.quests || []).concat([{ k: A.today, id: q.id, xp: ENERGY.quest }]);
  saveGameProfile(p);
  return true;
}
function questLabel(q) { return (q.by ? _t('⏰ do ') + hhmm(q.by) + ' · ' : '') + questText(q); }
/* text výzvy ve zvoleném jazyce – v profilu je uložený česky */
function questText(q) { var d = LANG === 'cs' ? null : questDef(q.id); return d ? d.txt(q) : q.text; }

/* ---------- odemčené věci (pro oslavy) ---------- */
function badgeList(A) {
  var list = BADGES.map(function (b) {
    var r = b.test(A), got = r === true || (r && r.v >= r.n);
    return { b: b, got: got, prog: r && r.n ? clamp(r.v / r.n, 0, 1) : got ? 1 : 0, r: r };
  });
  Object.keys(A.exTot).sort(function (a, b) { return A.exTot[b].reps - A.exTot[a].reps; }).forEach(function (ex) {
    var reps = A.exTot[ex].reps; if (!reps) return;
    EX_TIERS.forEach(function (t, i) {
      if (i > 0 && reps < EX_TIERS[i - 1][0]) return; // ukaž jen další stupeň
      list.push({ b: { id: 'ex:' + ex + ':' + t[0], icon: t[1], name: ex + ' ×' + fmtN(t[0]), desc: fmtN(t[0]) + _t(' opakování celkem (vč. Light).'), title: t[0] >= 10000 ? _t('Pán cviku ') + ex : null },
        got: reps >= t[0], prog: clamp(reps / t[0], 0, 1), r: { v: reps, n: t[0] } });
    });
  });
  return list;
}
function unlockedNow(A) {
  var u = [], L = levelInfo(A);
  for (var l = 2; l <= L.lvl; l++) u.push({ key: 'L' + l, kind: 'level', lvl: l });
  badgeList(A).forEach(function (x) { if (x.got) u.push({ key: 'B:' + x.b.id, kind: 'badge', b: x.b }); });
  A.st.list.forEach(function (c, i) { if (i < A.st.avail && (i < A.st.done || (i === A.st.done && !A.st.pending))) u.push({ key: 'C:' + c.id, kind: 'chapter', c: c }); });
  A.relics.forEach(function (id) { u.push({ key: 'R:' + id, kind: 'relic', id: id }); });
  A.finds.forEach(function (f) { u.push({ key: 'F:' + f.key, kind: 'find', id: f.id }); });
  for (var pn = 1, pe = attrState(A).earned; pn <= pe; pn++) u.push({ key: 'P' + pn, kind: 'point', n: pn });
  THEMES.forEach(function (t) { if (L.lvl >= t.lvl && t.lvl > 1) u.push({ key: 'T:' + t.id, kind: 'theme', t: t }); });
  gameGoals().forEach(function (g) { if (g.status === 'done') u.push({ key: 'G:' + g.id, kind: 'goal', g: g }); });
  return u;
}
function seenSet() { try { return JSON.parse(load('seen') || 'null'); } catch (e) { return null; } }

/* ---------- vzhled ---------- */
function applyTheme() {
  var t = THEMES.filter(function (x) { return x.id === (gameProfile().theme || 'emerald'); })[0] || THEMES[0], st = document.documentElement.style;
  if (curSkin() !== 'classic') { st.removeProperty('--acc'); st.removeProperty('--ink'); } // barvy dává skin
  else { st.setProperty('--acc', t.acc); st.setProperty('--ink', t.ink); }
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', curSkin() !== 'classic' ? getComputedStyle(document.documentElement).getPropertyValue('--k-bg').trim() || '#0f1115' : '#0f1115');
}
function curSkin() { return load('skin') || 'classic'; }
/* skin je odemčený: bez act hned, jinak po dokončení první kapitoly aktu č. act */
function skinOpen(s) {
  if (!s.act) return true;
  var acts = [], first = {};
  allChapters().forEach(function (c) { if (c.act && acts.indexOf(c.act) < 0) { acts.push(c.act); first[c.act] = c.idx; } });
  var a = acts[s.act - 1];
  return a !== undefined && (gameProfile().sDone || 0) > first[a];
}
function setSkin(id) {
  var s = SKINS.filter(function (x) { return x.id === id; })[0];
  if (!s || !skinOpen(s)) return;
  store('skin', id);
  var h = document.documentElement;
  h.className = h.className.replace(/\s*\b(kr|sk-[\w-]+)\b/g, '');
  if (id !== 'classic') { h.className += ' kr sk-' + id; if (typeof skinFonts === 'function') skinFonts(); }
  applyTheme();
  zlSkinChanged();
}

/* ============================== UI ============================== */
var GTAB = { goalDraft: null, collapse: {} };

function ring(pct, label, sub) {
  var r = 42, c = 2 * Math.PI * r;
  return '<svg width="108" height="108" viewBox="0 0 108 108"><circle cx="54" cy="54" r="' + r + '" stroke="#2a2f3a" stroke-width="9" fill="none"/>' +
    '<circle cx="54" cy="54" r="' + r + '" stroke="var(--acc)" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * clamp(pct, 0, 1)) + ' ' + c + '" transform="rotate(-90 54 54)"/>' +
    '<text x="54" y="52" text-anchor="middle" font-size="30" font-weight="800" fill="#e8eaf0">' + label + '</text>' +
    '<text x="54" y="72" text-anchor="middle" font-size="11" fill="#8b93a5">' + sub + '</text></svg>';
}
function bar(pct, color) { return '<div class="gbar"><i style="width:' + Math.round(clamp(pct, 0, 1) * 100) + '%;' + (color ? 'background:' + color : '') + '"></i></div>'; }
function starsHtml(n) { var s = ''; for (var i = 0; i < 5; i++) s += i < n ? '★' : '☆'; return '<span class="stars">' + s + '</span>'; }

/* Rozbalovací legenda „Za co jsou body ⚡“ v dlaždici úrovně – generuje se z ENERGY, HABITS a STORY_E, takže sedí i po změně hodnot */
var gLegendOpen = false, gChapOpen = false, gActView = null;
function gShowAct(i) { gActView = i; gChapOpen = true; renderGame(); }
/* osa dnešní energie pro kapitoly: délka = 2. kapitola dne (STORY_E[1]), značka = 1. kapitola (STORY_E[0]) */
function storyEnergyAxis(S) {
  var max = STORY_E[1], e = S.eToday, p1 = STORY_E[0] / max * 100, pct = clamp(e / max, 0, 1) * 100;
  return '<div style="position:relative;height:8px;background:#2a2f3a;border-radius:4px;margin:12px 0 4px">' +
    '<i style="position:absolute;left:0;top:0;bottom:0;width:' + pct.toFixed(1) + '%;background:var(--acc);border-radius:4px"></i>' +
    '<i style="position:absolute;left:' + p1.toFixed(1) + '%;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:' + (e >= STORY_E[0] ? '#fff' : '#fcd34d') + ';border-radius:2px"></i></div>' +
    '<div class="mut" style="position:relative;height:16px;font-size:12px">' +
    _t('<span style="position:absolute;left:0">dnes ') + fmtN(Math.round(e)) + ' ⚡</span>' +
    '<span style="position:absolute;left:' + p1.toFixed(1) + '%;transform:translateX(-50%)">📖 1. · ' + STORY_E[0] + '</span>' +
    '<span style="position:absolute;right:0">📖 2. · ' + max + '</span></div>';
}
/* osa výzvy aktu: celá délka = nejvyšší konec, nižší konce jsou značky (1. konec platí od nuly, proto značku nemá) */
function actAxis(n, v, f) {
  var max = n[n.length - 1], pct = clamp(v / max, 0, 1) * 100;
  var pos = function (i) { return (n[i] / max * 100).toFixed(1) + '%'; };
  // vpravo 16 px místa, aby se popis koncové značky vešel vycentrovaný pod ni
  return '<div style="position:relative;height:8px;background:#2a2f3a;border-radius:4px;margin:14px 16px 6px 0">' +
    '<i style="position:absolute;left:0;top:0;bottom:0;width:' + pct.toFixed(1) + '%;background:var(--acc);border-radius:4px"></i>' +
    n.map(function (x, i) { return i ? '<i style="position:absolute;left:' + pos(i) + ';top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:' + (v >= x ? '#fff' : '#fcd34d') + ';border-radius:2px"></i>' : ''; }).join('') + '</div>' +
    '<div class="mut" style="position:relative;height:36px;margin-right:16px;font-size:12px;line-height:16px;white-space:nowrap">' +
    n.map(function (x, i) {
      var at = !i ? 'left:0' : 'left:' + pos(i) + ';transform:translateX(-50%);text-align:center';
      return '<span style="position:absolute;' + at + '">' + (i + 1) + '.' + (i ? '' : _t(' konec')) + '<br>' + (i ? f(x) : 0) + '</span>';
    }).join('') + '</div>';
}
function energyLegend(L) {
  var rows = [], add = function (ic, what, e, note) { rows.push('<tr><td>' + ic + '</td><td>' + what + (note ? '<div class="mut">' + note + '</div>' : '') + '</td><td class="ge">' + e + '</td></tr>'); };
  var pe = function (v) { return '+' + fmtN(v, v % 1 ? 1 : 0) + ' ⚡'; };
  if (ENERGY.workout) add('🏋️', 'Workout', pe(ENERGY.workout), _t('za každý zapsaný workout, k tomu body za opakování; připíše se najednou po ukončení workoutu'));
  if (ENERGY.rep) add('💪', _t('1 opakování'), pe(ENERGY.rep), _t('počítá se i Light'));
  var se = secE(keyOf(new Date()));
  if (se) add('⏱️', _t('1 s výdrže'), pe(se), '1 min = ' + fmtN(se * 60) + ' ⚡');
  if (ENERGY.steps100) add('👟', _t('1 000 kroků'), pe(ENERGY.steps100 * 10), _t('po každých 100 krocích +') + fmtN(ENERGY.steps100, 1) + _t(' ⚡ · 10 000 kroků = ') + fmtN(ENERGY.steps100 * 100) + ' ⚡');
  if (ENERGY.km) add('🏃', _t('1 km běhu'), pe(ENERGY.km));
  if (ENERGY.weighIn) add('⚖️', _t('Vážení'), pe(ENERGY.weighIn));
  Object.keys(HABITS).forEach(function (f) {
    var c = HABITS[f];
    if (c.cal) add(c.icon, esc(_t(c.btn)), pe(c.e), _t('jednou denně'));
    else add(c.icon, esc(_t(c.btn)) + ' (' + fmtN(c.step) + ' ' + unitOf(f) + ')', pe(c.e), _t('body do ') + fmtN(c.max) + ' ' + unitOf(f) + _t(' denně = max ') + fmtN(Math.floor(c.max / c.step) * c.e) + ' ⚡');
  });
  if (ENERGY.quest) add('📜', _t('Splněná denní výzva'), pe(ENERGY.quest), _t('časová výzva jen do uvedené hodiny'));
  if (ENERGY.side) add('🗺️', _t('Splněný týdenní úkol'), pe(ENERGY.side));
  add('🎯', _t('Splněný cíl'), _t('podle cíle'), _t('čím delší a náročnější (★ až ★★★★★), tím víc; přesnou odměnu vidíš při zakládání · navíc ') + esc(LABELS.relics.toLowerCase()) + _t(' a 🧿 amulet'));
  return '<details class="glegend"' + (gLegendOpen ? ' open' : '') + _t(' ontoggle="gLegendOpen=this.open"><summary>ℹ️ Za co jsou body ⚡</summary>') +
    '<table class="gleg">' + rows.join('') + '</table>' +
    _t('<div class="mut" style="margin-top:6px">Úroveň ') + (L.lvl + 1) + _t(' je na ') + fmtN(L.to) + _t(' ⚡ celkem. Každá úroveň = 1 bod pro postavu, za ') + fmtN(ATTR_STEP[0]) + _t(' ⚡ (od 3. aktu za ') + fmtN(ATTR_STEP[1]) + ' ⚡). ' +
    _t('Kapitola příběhu se odemkne za ') + STORY_E[0] + _t(' ⚡ za den, druhá za ') + STORY_E[1] + ' ⚡.</div></details>';
}

function renderGame() {
  if (!ST || !ST.act) { $('v-gm').innerHTML = _t('<div class="mut" style="padding:16px 0">Načítám… (pokud to trvá, aktualizuj Apps Script na novou verzi)</div>'); return; }
  var A = buildAgg();
  if (checkGoals(A) | checkQuest(A) | checkSideQuests(A)) A = buildAgg();
  var L = levelInfo(A), prof = gameProfile(), title = _t(prof.title || L.title);
  var h = '', P = {}, cut = 0, part = function (k) { P[k] = h.slice(cut); cut = h.length; }; // P = části pro malovaný design (zlGame)

  // 1) hrdina
  h += '<div class="card"><div class="ghero">' + ring(L.pct, L.lvl, _t('úroveň')) + '<div style="flex:1">' +
    '<div class="gtitle">' + esc(title) + '</div>' +
    '<div class="mut">⚡ ' + fmtN(A.energy) + _t(' · další úroveň za ') + fmtN(L.to - A.energy) + '</div>' +
    '<div class="gstats"><span>🔥 ' + pl(A.streak, _t('den'), _t('dny'), _t('dní')) + _t(' v řadě</span><span>⚡ dnes +') + fmtN(A.energyToday) + '</span><span>🧿 ' + pl(Math.max(0, A.amulets), 'amulet', _t('amulety'), _t('amuletů')) + '</span></div>' +
    pauseHtml(A) +
    (A.held ? '<div class="mut">⏳ +' + fmtN(A.held) + _t(' ⚡ za probíhající workout se připíše po jeho ukončení</div>') : '') +
    '</div></div>' + energyLegend(L) + '</div>';

  part('hero');
  // 1b) postava
  h += attrCardHtml(A);

  part('attr');
  // 2) denní výzva
  var q = dailyQuest(A);
  if (q) {
    var left = '';
    if (q.by && !q.done && !q.expired) { var now = new Date(), m = Math.max(1, Math.ceil(q.by * 60 - now.getHours() * 60 - now.getMinutes() - now.getSeconds() / 60)); left = _t(' · ⏳ zbývá ') + (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min'; }
    h += '<div class="card gquest' + (q.done || q.expired ? ' done' : '') + _t('"><div class="rh"><span>📜 Denní výzva</span><span class="mut">+') + ENERGY.quest + ' ⚡</span></div>' +
      '<div class="ln"><b>' + esc(questLabel(q)) + '</b></div>' + bar(q.v / q.target, q.expired ? '#5a6070' : '') +
      '<div class="mut">' + (q.done ? _t('✅ Splněno – zítra čeká nová') : q.expired ? _t('⌛ Čas vypršel v ') + hhmm(q.by) + _t(' – dnešní výzva propadla') : fmtN(Math.min(q.v, q.target), q.v % 1 ? 1 : 0) + ' / ' + fmtN(q.target) + _t(q.unit) + left) + '</div>';
  }
  var qt = tomorrowQuest(A);
  if (q || qt) {
    if (!q) h += _t('<div class="card gquest"><div class="rh"><span>📜 Denní výzva</span></div>');
    h += _t('<div class="mut" style="margin-top:8px;border-top:1px solid #2a2f3a;padding-top:8px">Zítřejší výzva: ') + (qt ? (qt.by ? '<b>' + esc(questLabel(qt)) + '</b>' : esc(questText(qt))) : '–') + '</div></div>';
  }

  part('day');
  // 2b) týdenní úkol a výzva aktu
  h += sideQuestCards(A);

  part('side');
  // 3) cíle
  var goals = gameGoals(), active = goals.filter(function (g) { return g.status === 'active'; });
  var gh = '';
  if (!active.length) gh += _t('<div class="mut">Žádný aktivní cíl. Zavaž se k něčemu – za splnění dostaneš energii, ') + esc(LABELS.relics.toLowerCase()) + _t(' a amulet.</div>');
  active.sort(function (a, b) { return a.end < b.end ? -1 : 1; }).forEach(function (g) { gh += goalCardHtml(g, A); });
  gh += _t('<div class="gbtns"><button class="btn2" data-gnew="1">＋ Nový cíl</button><button class="btn2" data-gexport="1">📋 Pro Clauda</button><button class="btn2" data-gimport="1">⬇ Import</button></div>');
  h += foldCard('goals', _t('🎯 Cíle a závazky'), pl(active.length, _t('aktivní'), _t('aktivní'), _t('aktivních')), gh);

  part('goals');
  // 4) příběh
  var S = A.st;
  if (!prof.sStart && ST.story) { var p0 = JSON.parse(JSON.stringify(prof)); p0.sStart = A.today; p0.sDone = p0.sDone || 0; saveGameProfile(p0); }
  if (!S.list.length) h += '<div class="card"><div class="rh"><span>📖 ' + esc(LABELS.story) + _t('</span></div><div class="mut">Příběh se načítá z tabulky – aktualizuj Apps Script na nejnovější verzi a spusť upgrade.</div></div>');
  else {
    var focus = S.list[Math.min(S.done, S.list.length - 1)], actName = focus.act, inAct = S.list.filter(function (c) { return c.act === actName; });
    var doneIn = inAct.filter(function (c) { return c.idx < S.done; }).length;
    h += '<div class="card"><div class="rh"><span>📖 ' + esc(actName || LABELS.story) + '</span><span class="mut">' + doneIn + ' / ' + inAct.length + '</span></div>';
    var stAt0 = h.length;
    if (!S.ready && !S.pending) h += '<div class="ln" style="margin-top:8px">' + esc(storyHint(S)) + '</div>';
    if (S.cur) h += storyEnergyAxis(S);
    var last = S.done > 0 ? S.list[S.done - 1] : null;
    if (S.pending) h += '<button class="save" style="margin-top:10px" data-chap="' + esc(S.pending.id) + '">' + (zlOn() ? '' : '⚖️ ') + _t('Čeká rozhodnutí: ') + esc(S.pending.c.name) + '</button>';
    else if (S.ready) h += '<button class="save" style="margin-top:10px" data-chap="' + esc(S.cur.id) + '">' + (zlOn() ? chNo(S.cur) : S.cur.c.icon + _t(' Číst: ')) + esc(S.cur.c.name) + '</button>';
    else if (last) h += '<button class="save read" style="margin-top:10px" data-chap="' + esc(last.id) + '">' + (zlOn() ? chNo(last) : last.c.icon + _t(' Aktuální kapitola: ')) + esc(last.c.name) + '</button>';
    P.stNow = h.slice(stAt0); P.act = actName; P.doneIn = doneIn; P.inAct = inAct.length;
    /* přepínač aktů: odemčené akty (do aktuální kapitoly), výchozí = aktuální */
    var acts = [];
    S.list.forEach(function (c) { if (c.idx <= S.done && acts.indexOf(c.act) < 0) acts.push(c.act); });
    var vi = gActView != null && gActView < acts.length ? gActView : acts.indexOf(actName);
    var viewAct = acts[vi] != null ? acts[vi] : actName, inView = S.list.filter(function (c) { return c.act === viewAct; });
    var actSw = acts.length > 1 ? '<div class="actsw">' + acts.map(function (a, i) {
      return '<button class="btn2' + (i === vi ? ' on' : '') + '" onclick="gShowAct(' + i + ')">' + esc(String(a || '').split('·')[0].trim() || (_t('Akt ') + (i + 1))) + '</button>';
    }).join('') + '</div>' : '';
    var chAt = h.length;
    h += '<details class="glegend"' + (gChapOpen ? ' open' : '') + _t(' ontoggle="gChapOpen=this.open"><summary>📚 Kapitoly aktu (') + doneIn + ' / ' + inAct.length + ')</summary>' + actSw +
      '<div class="chlist">' + inView.map(function (c) {
        var open = c.idx < S.done || (c.idx === S.done && S.ready);
        return '<button class="chb' + (open ? '' : ' locked') + '" ' + (open ? 'data-chap="' + esc(c.id) + '"' : '') + '><span>' + (open ? c.c.icon : '🔒') + '</span>' +
          '<span>' + (open ? esc(c.c.name) + (c.idx === S.done ? ' ⚔️' : '') + (S.pending === c ? ' ⚖️' : '') : _t('Kapitola ') + (c.idx + 1)) + '</span></button>';
      }).join('') + '</div></details></div>';
    P.chaps = h.slice(chAt, -6); var volAt = h.length;
    var made = S.list.filter(function (c) { return S.choices[c.id] && parseVol(c.c.vol); });
    if (made.length) h += foldCard('vol', _t('⚖️ Deník rozhodnutí'), made.length,
      '<div class="chlist">' + made.map(function (c) { return '<button class="chb" data-chap="' + esc(c.id) + '"><span>' + c.c.icon + '</span><span><b>' + esc(c.c.name) + ':</b> ' + esc(S.choices[c.id].l) + '</span></button>'; }).join('') + '</div>' +
      _t('<div class="mut">Tvé volby se projeví v dalších aktech.</div>'));
    P.vol = h.slice(volAt);
  }

  part('story');
  // 5) pohyb celkem (vč. Light)
  h += totCard(A);

  part('tot');
  // 6) odznaky
  var bl = badgeList(A), gotN = bl.filter(function (x) { return x.got; }).length;
  h += foldCard('bdg', _t('🏅 Odznaky'), gotN + ' / ' + bl.length, '<div class="bgrid">' +
    bl.map(function (x) {
      var hid = x.b.hidden && !x.got;
      return '<button class="bdg' + (x.got ? ' got' : '') + '" data-badge="' + esc(x.b.id) + '"><span class="bi">' + (hid ? '❓' : bIco(x.b)) + '</span><span class="bn">' + (hid ? _t('Skrytý') : esc(x.b.name)) + '</span>' +
        (!x.got && !hid && x.prog > 0 ? '<span class="bp"><i style="width:' + Math.round(x.prog * 100) + '%"></i></span>' : '') + '</button>';
    }).join('') + '</div>');

  part('bdg');
  // 7) sbírka
  var rel = allRelics(), owned = A.relics, fcount = {};
  A.finds.forEach(function (f) { fcount[f.id] = (fcount[f.id] || 0) + 1; });
  // inventář: nejvýš INV_MAX věcí (RR 2026-12-13), prázdná místa jen ❔, použité předměty ve vzpomínkách
  var invItems = owned.map(function (id) { return rel.filter(function (r) { return r.id === id; })[0]; }).filter(Boolean);
  var usedItems = (A.usedItems || []).map(function (id) { return rel.filter(function (r) { return r.id === id; })[0]; }).filter(Boolean);
  var relBtn = function (r, dim) { var ra = RARITY[r.r] || RARITY.c; return '<button class="bdg got" data-relic="' + r.id + '" style="--rc:' + ra.color + ';border-color:' + ra.color + (dim ? ';opacity:.55' : '') + '"><span class="bi">' + r.icon + '</span><span class="bn">' + esc(r.name) + '</span></button>'; };
  var empty = Math.max(0, INV_MAX - invItems.length);
  h += foldCard('rel', '🎒 ' + esc(LABELS.relics), invItems.length + ' / ' + INV_MAX,
    '<div class="mut" style="margin-bottom:6px">' + esc(LABELS.relics) + ' – ' + esc(LABELS.relicsHint) + _t('. Některé věci můžeš v příběhu použít.</div><div class="bgrid">') +
    invItems.map(function (r) { return relBtn(r); }).join('') +
    Array.apply(null, Array(empty)).map(function () { return '<button class="bdg"><span class="bi">❔</span><span class="bn"></span></button>'; }).join('') + '</div>' +
    (usedItems.length ? _t('<div class="mut" style="margin:10px 0 6px">🕯️ Vzpomínky – věci, které jsi v příběhu použil</div><div class="bgrid">') + usedItems.map(function (r) { return relBtn(r, true); }).join('') + '</div>' : ''));

  part('rel');
  // 8) vzhled a titul
  var titles = LEVEL_TITLES.filter(function (t) { return t[0] <= L.lvl; }).map(function (t) { return t[1]; });
  bl.forEach(function (x) { if (x.got && x.b.title) titles.push(x.b.title); });
  var sk = curSkin();
  h += _t('<div class="card"><div class="rh"><span>🎨 Vzhled a titul</span></div><div class="mut" style="margin:4px 0 6px">Design</div><div class="chips" style="flex-wrap:wrap">') +
    SKINS.map(function (s) {
      var ok = skinOpen(s);
      return '<button class="chip sm' + (s.id === sk ? ' on' : '') + '" ' + (ok ? 'data-skin="' + s.id + '"' : '') + ' style="' + (ok ? '' : 'opacity:.45') + '">' + s.icon + ' ' + esc(ok ? s.name : '???') + (ok ? '' : ' 🔒 ' + (LANG === 'cs' ? s.act + '. akt' : 'Act ' + s.act)) + '</button>';
    }).join('') + '</div>' + (sk !== 'classic' ? '' : _t('<div class="mut" style="margin:10px 0 6px">Barva</div><div class="chips" style="flex-wrap:wrap">') +
    THEMES.map(function (t) {
      var ok = L.lvl >= t.lvl, on = (prof.theme || 'emerald') === t.id;
      return '<button class="chip sm' + (on ? ' on' : '') + '" ' + (ok ? 'data-theme="' + t.id + '"' : '') + ' style="' + (ok ? '' : 'opacity:.45') + '"><span class="sw" style="background:' + t.acc + '"></span>' + esc(t.name) + (ok ? '' : ' 🔒' + t.lvl) + '</button>';
    }).join('') + '</div>') + _t('<div class="mut" style="margin:10px 0 6px">Titul</div><div class="chips" style="flex-wrap:wrap">') +
    titles.map(function (t) { return '<button class="chip sm' + (_t(t) === title ? ' on' : '') + '" data-gtitle="' + esc(t) + '">' + esc(_t(t)) + '</button>'; }).join('') + '</div></div>';

  h = h.replace(/<\/div>$/, '<div class="mut" style="margin:10px 0 6px">' + (LANG === 'cs' ? 'Jazyk / Language' : 'Language / Jazyk') + '</div><div class="chips" style="flex-wrap:wrap">' +
    [['cs', 'Čeština'], ['en', 'English']].map(function (l) { return '<button class="chip sm' + (l[0] === LANG ? ' on' : '') + '" data-lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div></div>');
  part('look');
  // 9) historie cílů
  var past = goals.filter(function (g) { return g.status !== 'active'; }).sort(function (a, b) { return (b.doneAt || b.endedAt || '') < (a.doneAt || a.endedAt || '') ? -1 : 1; });
  if (past.length) {
    h += _t('<div class="card"><div class="rh"><span>📚 Historie cílů</span><span class="mut">') + A.goalsDone + _t(' splněno</span></div>') +
      past.map(function (g) {
        var ic = g.status === 'done' ? '✅' : g.status === 'given' ? '🏳️' : '❌';
        return '<div class="it"><div>' + ic + ' <b>' + esc(goalTitle(g)) + '</b> ' + starsHtml(g.stars || 1) + '<div class="mut">' + kLbl(g.start) + ' – ' + kLbl(g.end, true) +
          (g.status === 'done' ? ' · +' + fmtN(g.xp) + ' ⚡' + (g.relic ? ' · ' + relicName(g.relic) : '') : '') + '</div></div></div>';
      }).join('') + '</div>';
  }
  part('hist');
  h += _t('<div class="mut" style="margin:6px 0 24px">⚡ energie: 1 opakování = ') + ENERGY.rep + _t(', 1 s výdrže = ') + fmtN(secE(keyOf(new Date())), 1) + _t(', 1 000 kroků = ') + fmtN(ENERGY.steps100 * 10) + _t(', 1 km běhu = ') + ENERGY.km + ', workout = ' + ENERGY.workout +
    Object.keys(HABITS).map(function (f) { var c = HABITS[f]; return c.cal ? ', ' + _t(c.btn).toLowerCase() + ' = ' + c.e + _t(' (jednou denně)') : ', ' + _t(c.btn).toLowerCase() + ' (' + fmtN(c.step) + ' ' + unitOf(f) + ') = ' + fmtN(c.e, 1) + _t(' (do ') + fmtN(c.max) + ' ' + unitOf(f) + _t(' denně)'); }).join('') + '.</div>';

  $('v-gm').innerHTML = zlOn() ? zlIcons(zlGame(P, A, L, title)) : h;
  gameLastA = A;
  (A.sq || []).forEach(function (x) { if (x.q.type === 'w' && x.state === 'done' && document.getElementById('ilu-q-' + x.q.id)) showIllustration('q-' + x.q.id, 'ilu-q-' + x.q.id); });
  if (!zlOn()) drawTotals(A);
  showUnlocks(A, true);
}
function totCard(A) { return foldCard('tot', _t('🔢 Pohyb celkem'), '', _t('<div class="mut" style="margin-bottom:6px">vč. Light</div>') + totalsHtml(A) + chartBox('g-tot', _t('Opakování za den (posledních 30 dní)'))); }

/* ---------- ZLATÁ KRONIKA (RR 2026-12-30): malovaný skin s vlastním rozložením ----------
   Spodní lišta Dnes / Zápis / Výprava / Přehled. Dnes a Výprava jsou obě záložka gm (gView říká, která část),
   Cviky, Měření, Běh a Deník jsou pod Přehledem (horní .tabs). Styly: html.sk-zlata ve skins.css, obrázky art/. */
var gView = 'dnes';
function zlOn() { return curSkin() === 'zlata'; }
function chNo(c) { return _t('Kapitola ') + (c.idx + 1) + ': '; } // tlačítko kapitoly bez emoji (RR 2026-12-30)
function zlMark() {
  var cur = tab === 'gm' ? gView : tab === 'log' ? 'log' : 'ov';
  document.body.setAttribute('data-cur', cur);
  document.querySelectorAll('#zlNav button').forEach(function (b) { b.classList.toggle('on', b.dataset.nav === cur); });
  $('zlTitle').textContent = { dnes: _t('Dnes'), log: _t('Zápis'), vyp: _t('Výprava'), ov: _t('Přehled') }[cur];
}
function zlGo(v) {
  if (v === 'dnes' || v === 'vyp') { gView = v; showTab('gm'); } else showTab(v);
}
function zlSkinChanged() {
  if (zlOn()) gView = 'vyp'; // přepínač vzhledu je tady na Výpravě
  $('v-ov').innerHTML = ''; // ať v dokumentu nezůstane druhý graf g-tot
  zlMark(); zlEmo(document.body);
  window.scrollTo(0, 0);
}
/* Přehled: Pohyb celkem se stěhuje sem z Výzev */
function zlOv() {
  if (!zlOn() || !ST.act) return;
  gameLastA = buildAgg();
  $('v-ov').querySelector('[data-cfgopen]').insertAdjacentHTML('beforebegin', zlIcons(totCard(gameLastA)));
  drawTotals(gameLastA);
}
function zlI(k) { return '<span class="zli z-' + k + '"></span>'; }
/* malované ikony (art/icons.webp) místo emoji v hlavičkách karet; ostatní emoji zůstávají */
var ZL_ICONS = [[/📜 (?=Denní výzva<)/, 'mece'], [/(<span>)[^<]* (?=Výzva aktu<)/, 'hory', 1], [/🎯 (?=Cíle a závazky<)/, 'terc'], [/📚 (?=Historie cílů<)/, 'svitek'], [/🧬 (?=Postava<)/, 'kompas'],
  [/⚖️ (?=Deník rozhodnutí<)/, 'vahy'], [/🏅 (?=Odznaky<)/, 'medaile'], [/(<summary class="rh"><span>)🎒 /, 'batoh', 1], [/🎨 (?=Vzhled a titul<)/, 'svitek'], [/📚 (?=Kapitoly aktu)/, 'kniha'], [/🔢 (?=Pohyb celkem<)/, 'graf']];
/* odznaky mají ikonu podle id (stejné emoji jinde znamená něco jiného); odznaky za cviky podle stupně */
var ZL_BADGE = { first: 'stopy', warm10: 'ohen', warm50: 'sopka', s3: 'kalendar', s7: 'hvezda', s30: 'medaile', s100: 'diamant', w10: 'kettlebell', w50: 'pancir', w150: 'sloup', reps1k: 'pocitadlo', reps10k: 'truhla', reps100k: 'hvezdna', cent: 'venec', day500: 'blesk', early: 'slunce', night: 'sova', weekend: 'rytir', triple: 'trojzubec', st10k: 'bota', st20k: 'kompas', run10: 'bezec', run21: 'okridlena', km100: 'cesta', km500: 'globus', pr1: 'sipka', pr25: 'pretrzeny', hold120: 'oblazky', variety: 'zbrane', comeback: 'fenix', weigh30: 'vaha', g1: 'terc', g10: 'pohar', g5star: 'kometa', q7: 'svitek', q50: 'svitky', relics5: 'amfora', summit: 'hory',
  '🥉': 'bronz', '🥈': 'stribro', '🥇': 'zlato', '👑': 'koruna' };
function bIco(b) { var k = zlOn() && (ZL_BADGE[b.id] || ZL_BADGE[b.icon]); return k ? '<span class="zli zle z-' + k + '">' + b.icon + '</span>' : b.icon; }
/* emoji → malovaná ikona. Hlídá celou stránku, takže platí i pro dialogy a hlášky. Emoji bez ikony (kapitoly, předměty) zůstanou. */
var ZL_EMO = {}, ZL_RX;
(function (m) {
  Object.keys(m).forEach(function (k) { Array.from(m[k]).forEach(function (e) { ZL_EMO[e] = k; }); });
  ZL_RX = new RegExp('(' + Object.keys(ZL_EMO).join('|') + ')\\uFE0F?(?:\\u200D[♂♀]\\uFE0F?)?(?!\\u200D)', 'gu');
})({ blesk: '⚡', ohen: '🔥', stopky: '⏱', terc: '🎯', kniha: '📖📚ℹ', vahy: '⚖', svitek: '📜🎨', batoh: '🎒🏺', paze: '💪', hodiny: '⏳⌛', caj: '⏸🤒🍵', okridlena: '🏃', pohar: '🏆', brk: '📋', vlajka: '🏁', amulet: '🧿', zvon: '⚠🔔', medaile: '🏅', sipka: '⬆📈', hul: '✨', kompas: '🧬👉', stopy: '👣🗺', pecet: '✅', kriz: '❌', zamek: '🔒❓', hvezda: '🎉⭐🌟', diamant: '💎', koruna: '👑', sova: '🦉', sopka: '🌋', globus: '🌍', trojzubec: '🔱', stit: '🛡', kettlebell: '🏋', graf: '🔢📊', dopis: '⬇', ruce: '🤝', kolo: '⚙📱', bota: '🚶👟🥿🥾', cesta: '🛣', mece: '⚔', svicka: '🕯', led: '🧊', dzban: '🥛', kalendar: '📅🗓📆', slunce: '⏰🔁🌅', kameny: '🧱', luk: '🏹', plast: '🌒', hlava: '🧠', loutna: '🗣', bila: '🏳', hory: '🏔⛰',
  mesec: '🎁', mec: '🗡', dyka: '🔪', hrad: '🏰', postel: '🛏', kmen: '🪵', maso: '🥓', obvaz: '🩹🤕', lano: '🪢', pivo: '🍺', dest: '🌧', pest: '🥊', krev: '🩸', bylina: '🌿', mesic: '🌌🌙', pes: '🐕', tlapa: '🐾', balvan: '🪨', dalekohled: '🔭', bublina: '😶', vlna: '🌊', srdce: '💋', most: '🌉', zricenina: '🏚', lezec: '🧗', strom: '🌳', tunika: '🥋', kozesina: '🧥', koule: '🔮', kost: '🦴', rukavice: '🧤', broz: '🎗', prilba: '⛑', vlk: '🐺', retez: '⛓', prsten: '💍', roh: '📯', noha: '🦵', les: '🌲', vlocka: '❄', maska: '🎭', lod: '⛵', stan: '⛺', klic: '🔑🗝', lektvar: '🧪', kun: '🐎', medved: '🐻', sekera: '🪓', chleba: '🍞', chalupa: '🏡', polstar: '😴' });
function zlEmo(root) {
  if (!zlOn() || !root) return;
  var list = [], w, n;
  if (root.nodeType === 3) list.push(root);
  else if (root.nodeType === 1) { w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while ((n = w.nextNode())) list.push(n); }
  list.forEach(function (t) {
    ZL_RX.lastIndex = 0;
    if (!ZL_RX.test(t.data) || !t.parentElement || t.parentElement.closest('.zle,.confetti,svg,textarea,option,script,style')) return;
    var f = document.createDocumentFragment(), at = 0;
    t.data.replace(ZL_RX, function (m, e, i) {
      f.appendChild(document.createTextNode(t.data.slice(at, i)));
      var s = document.createElement('span'); s.className = 'zli zle z-' + ZL_EMO[e]; s.textContent = m; f.appendChild(s);
      at = i + m.length;
    });
    f.appendChild(document.createTextNode(t.data.slice(at)));
    t.parentNode.replaceChild(f, t);
  });
}
new MutationObserver(function (ms) {
  if (!zlOn()) return;
  ms.forEach(function (m) { if (m.type === 'characterData') zlEmo(m.target); else m.addedNodes.forEach(zlEmo); });
}).observe(document.body, { childList: true, characterData: true, subtree: true });
zlEmo(document.body);
if (LANG !== 'cs') ZL_ICONS.forEach(function (r) { r[0] = new RegExp(r[0].source.replace(/(\(\?=)([^<)]+)/, function (m, a, t) { return a + _t(t); })); });
function zlIcons(h) {
  ZL_ICONS.forEach(function (r) { h = h.replace(r[0], (r[2] ? '$1' : '') + zlI(r[1])); });
  return h.split(/(?=<div class="card gside)/).map(function (c) { // týdenní úkol: chůze a běh stopy, jinak meče
    return c.replace(new RegExp('(<span>)[^<]* (?=' + _t('Týdenní úkol') + '<)'), '$1' + zlI(/ (kroků|steps|km)( |<)/.test(c) ? 'stopy' : 'mece'));
  }).join('');
}
function zlGame(P, A, L, title) {
  var st = function (k, n, w) { return '<div class="zlst">' + zlI(k) + '<span><b>' + n + '</b> ' + w + '</span></div>'; };
  var num = function (n, a, b, c) { return pl(n, a, b, c).replace(/^\S+\s/, ''); }, am = Math.max(0, A.amulets);
  if (gView === 'vyp') {
    var an = String(P.act || LABELS.story).split('·'), sub = an.length > 1 ? an.slice(1).join('·').trim() : '';
    return '<div class="zl zl-vyp"><div class="zlact">' + (sub ? '<span class="zlplq">' + esc(an[0].trim()) + '</span>' : '') + '<h1>' + esc(sub || an[0].trim()) + '</h1>' +
      (P.inAct ? _t('<div class="zlchap">Přečteno ') + P.doneIn + _t(' z ') + P.inAct + _t(' kapitol</div>') : '') + '</div>' +
      (P.stNow ? '<div class="card zlfr">' + P.stNow + P.chaps + '</div>' : P.story) +
      sideQuestCards(A, 'a') + P.attr + P.rel + (P.vol || '') + P.bdg + P.look + '</div>';
  }
  var pz = A.pause;
  return '<div class="zl zl-dnes"><div class="zlhero"><img src="art/hero.webp" alt="" width="520" height="656"><div class="zlinfo">' +
    '<div class="zlrib' + (title.length > 16 ? ' xs' : title.length > 10 ? ' s' : '') + '"><span>' + esc(title) + '</span></div>' +
    _t('<div class="zllvl">Úroveň <b>') + L.lvl + '</b></div>' + bar(L.pct) + _t('<div class="zlnx">další za ') + fmtN(L.to - A.energy) + ' ⚡</div>' +
    st('blesk', fmtN(A.energy), _t('energie')) + st('kalendar', A.streak, num(A.streak, _t('den'), _t('dny'), _t('dní')) + _t(' v řadě')) + st('amulet', am, num(am, 'amulet', _t('amulety'), _t('amuletů'))) + '</div></div>' +
    (pz ? '<div class="zlember"><span>' + zlI('list') + _t('Regenerace · ') + pauseDays(pz) + _t('. den</span></div><div class="zlpz"><button class="chip sm" data-pend="1">✓ Jsem zdravý</button></div>') : '') +
    _t('<div class="zltoday">Dnes <b>+') + fmtN(A.energyToday) + ' ⚡</b>' + (A.held ? _t(' · po ukončení workoutu dalších +') + fmtN(A.held) + ' ⚡' : '') + '</div>' +
    _t('<h2 class="zlh">Kniha úkolů</h2>') + P.day + sideQuestCards(A, 'w') +
    _t('<h2 class="zlh">Příběh</h2>') + (P.stNow ? '<div class="card zlfr">' + P.stNow + '</div>' : P.story) +
    P.goals + P.hist + '<div class="card">' + energyLegend(L).replace('class="glegend"', 'class="glegend zl0"') + (pz ? '' : pauseHtml(A)) + '</div></div>';
}
function relicName(id) { var r = allRelics().filter(function (x) { return x.id === id; })[0]; return r ? r.icon + ' ' + r.name : ''; }

/* ---------- pauza – nemoc: dlaždice v kartě hrdiny, zahájení a ukončení ---------- */
function pauseHtml(A) {
  var p = A.pause;
  if (!p) return _t('<div style="text-align:right;margin-top:6px"><button class="chip sm" data-psick="1" style="font-size:13px;padding:6px 10px">🤒 Pauza – nemoc</button></div>');
  return _t('<div class="gpause"><div><b>⏸ Pauza – nemoc</b> od ') + kLbl(p.s) + ' (' + pl(pauseDays(p), _t('den'), _t('dny'), _t('dní')) + ')</div>' +
    _t('<div class="mut">Série, cíle i týdenní úkoly stojí. Uzdrav se. 🍵</div>') +
    _t('<button class="chip sm on" data-pend="1" style="margin-top:6px">✓ Jsem zdravý</button></div>');
}
function openPauseStart() {
  GTAB.pauseFrom = 0;
  var today = keyOf(new Date()), last = pauseList().reduce(function (m, p) { return p.e && p.e > m ? p.e : m; }, ''), btns = '';
  for (var i = 0; i <= PAUSE_BACK; i++) {
    var k = addDays(today, -i);
    if (last && k <= last) break; // nepřekrývat předchozí pauzu
    btns += '<button class="chip sm' + (i ? '' : ' on') + '" data-pfrom="' + i + '">' + (i === 0 ? _t('od dneška') : i === 1 ? _t('od včerejška') : _t('od ') + kLbl(k)) + '</button>';
  }
  openModal(_t('<h2>🤒 Pauza kvůli nemoci</h2>') +
    _t('<div class="ln">Když jsi nemocný, nic tě nemá trestat. Během pauzy:</div>') +
    _t('<div class="ln">🔥 série pohybu, kroků a sprchy se nepřeruší (dny pauzy se jen přeskočí),</div>') +
    _t('<div class="ln">🎯 cíle a 🗺️ týdenní úkoly se o dny pauzy prodlouží, nic nepropadne,</div>') +
    _t('<div class="ln">🧬 stropy postavy počítají okno 6 týdnů bez dnů pauzy, Magie je nemá ve jmenovateli.</div>') +
    _t('<div class="mut" style="margin:6px 0">Co během pauzy přesto uděláš, se počítá normálně. Energie a úroveň se nikdy neztrácí. Pauzu ukončíš tlačítkem „Jsem zdravý“.</div>') +
    _t('<div class="mut" style="margin-top:10px">Začátek pauzy (lze až ') + PAUSE_BACK + _t(' dny zpětně):</div><div class="chips" style="margin-top:6px">') + btns + '</div>' +
    _t('<div class="mbtns"><button class="save" data-pgo="1">⏸ Zahájit pauzu</button><button class="btn2" data-close="1">Zrušit</button></div>'));
}
function startPause(back) {
  if (pauseOpen()) { closeModal(); return; }
  var today = keyOf(new Date()), s = addDays(today, -Math.max(0, Math.min(PAUSE_BACK, back || 0)));
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.pauses = (p.pauses || []).concat([{ s: s, e: null, why: 'nemoc' }]);
  // zpětný začátek: obnovit, co kvůli těm dnům mezitím propadlo, a vrátit amulety použité na dny pauzy
  Object.keys(p.sq || {}).forEach(function (id) { var r = p.sq[id]; if (r.fail && r.fail >= s) { delete r.fail; delete r.v; } });
  saveGameProfile(p);
  gameGoals().forEach(function (g) {
    var ch = false;
    if (g.status === 'failed' && g.endedAt && g.endedAt >= s) { g.status = 'active'; delete g.endedAt; ch = true; }
    if (g.status === 'active' && (g.saved || []).some(function (k) { return k >= s; })) { g.saved = g.saved.filter(function (k) { return k < s; }); ch = true; }
    if (ch) saveChallenge(g);
  });
  closeModal(); toast(_t('⏸ Pauza zahájena – brzké uzdravení!'));
  renderGame();
}
function endPause() {
  var op = pauseOpen(); if (!op) return;
  var today = keyOf(new Date()), yest = addDays(today, -1);
  if (!confirm(_t('Ukončit pauzu? Od dneška se zase vše počítá normálně.'))) return;
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.pauses = (p.pauses || []).map(function (x) { return x.e ? x : { s: x.s, e: yest, why: x.why }; }).filter(function (x) { return x.e >= x.s; }); // pauza jen od dneška = zrušit
  saveGameProfile(p);
  toast(_t('💪 Vítej zpátky! Pauza trvala ') + pl(Math.max(0, kDay(yest) - kDay(op.s) + 1), _t('den'), _t('dny'), _t('dní')) + '.');
  renderGame();
}
function goalCardHtml(g, A) {
  var R = evalGoal(g, A), T = GOAL_TYPES[g.type] || {};
  var left = kDay(R.end) - kDay(A.today);
  var h = '<div class="gcard"><div class="rh"><span>' + (T.icon || '🎯') + ' ' + esc(goalTitle(g)) + '</span>' + starsHtml(g.stars || 1) + '</div>' +
    (g.story ? '<div class="gstory">' + esc(g.story) + '</div>' : '') +
    bar(R.pct) + '<div class="mut">' + esc(R.txt) + ' · ' + (left > 0 ? _t('zbývá ') + pl(left + 1, _t('den'), _t('dny'), _t('dní')) : left === 0 ? _t('poslední den!') : _t('vyhodnocuji')) + ' · +' + fmtN(g.xp) + ' ⚡' +
    (R.paused ? _t(' · ⏸ posunuto o ') + pl(R.paused, _t('den'), _t('dny'), _t('dní')) : '') + '</div>';
  if (R.next) h += '<div class="ln">👉 ' + esc(R.next) + '</div>';
  if (R.strip.length && R.strip.length <= 35) {
    h += '<div class="strip">' + R.strip.map(function (s) {
      var c = { ok: '✓', saved: '🧿', miss: '✕', today: '•', late: '•', future: '', pause: '⏸' }[s.st];
      return '<span class="sd ' + s.st + '" title="' + s.k + '">' + c + '</span>';
    }).join('') + '</div>';
  }
  return h + '<div style="text-align:right"><button class="back" data-ggive="' + esc(g.id) + _t('" style="font-size:13px;color:var(--mut)">Vzdát</button></div></div>');
}

function totalsHtml(A) {
  var t7 = {}, td = {};
  lastKeys(A, 7).forEach(function (k) { var d = A.days[k]; if (d) for (var e in d.ex) { var v = isTimedEx(e) ? d.ex[e][2] : d.ex[e][0]; t7[e] = (t7[e] || 0) + v; if (k === A.today) td[e] = (td[e] || 0) + v; } });
  var exs = Object.keys(t7).sort(function (a, b) { return t7[b] - t7[a]; });
  if (!exs.length) return _t('<div class="mut">Za posledních 7 dní zatím nic.</div>');
  return _t('<table><tr><th>Cvik</th><th>Dnes</th><th>7 dní</th><th>Celkem</th></tr>') + exs.map(function (e) {
    var u = isTimedEx(e) ? ' s' : '';
    return '<tr><td>' + esc(e) + '</td><td>' + (td[e] ? fmtN(td[e]) + u : '–') + '</td><td>' + fmtN(t7[e]) + u + '</td><td>' + fmtN(isTimedEx(e) ? A.exTot[e].secs : A.exTot[e].reps) + u + '</td></tr>';
  }).join('') + '</table>';
}
function drawTotals(A) {
  var labels = [], vals = [];
  lastKeys(A, 30).forEach(function (k) {
    var d = A.days[k], t = 0; if (d) for (var e in d.ex) t += d.ex[e][0];
    labels.push(kLbl(k)); vals.push(t || null);
  });
  drawBars('g-tot', labels, vals, _t('opak.'), 0);
}

/* ---------- oslavy odemčených věcí ---------- */
function confetti() {
  var box = document.createElement('div'); box.className = 'confetti';
  var em = ['🎉', '✨', '⭐', '🔥', '💪', '🏆'];
  for (var i = 0; i < 28; i++) {
    var s = document.createElement('span');
    s.textContent = em[i % em.length];
    s.style.left = (Math.random() * 100) + '%'; s.style.animationDelay = (Math.random() * 0.6) + 's'; s.style.fontSize = (16 + Math.random() * 16) + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(function () { box.remove(); }, 2600);
}
function unlockLine(u) {
  if (u.kind === 'level') return _t('⬆️ <b>Úroveň ') + u.lvl + '</b>';
  if (u.kind === 'badge') return bIco(u.b) + _t(' Odznak <b>') + esc(u.b.name) + '</b>' + (u.b.title ? _t(' · titul „') + esc(_t(u.b.title)) + _t('“') : '');
  if (u.kind === 'chapter') return u.c.c.icon + _t(' Kapitola <b>') + esc(u.c.c.name) + '</b> <button class="chip sm" data-chap="' + u.c.id + _t('">📖 Číst</button>');
  if (u.kind === 'relic') return '🎒 ' + esc(LABELS.relics) + ': <b>' + esc(relicName(u.id)) + '</b>';
  if (u.kind === 'find') { var f = FINDS.filter(function (x) { return x.id === u.id; })[0]; return f ? f.icon + ' ' + esc(LABELS.finds) + ': <b>' + esc(f.name) + '</b>' : ''; }
  if (u.kind === 'point') return '🧬 <b>' + pl(u.n, _t('bod'), _t('body'), _t('bodů')) + _t(' rozvoje postavy</b> – rozděl ') + (u.n > 1 ? _t('je') : _t('ho')) + _t(' v kartě Postava');
  if (u.kind === 'theme') return _t('🎨 Téma <b>') + esc(u.t.name) + '</b>';
  if (u.kind === 'goal') return _t('🎯 Cíl splněn: <b>') + esc(goalTitle(u.g)) + '</b> · +' + fmtN(u.g.xp) + ' ⚡';
  return '';
}
function showUnlocks(A, modal) {
  var now = unlockedNow(A), seen = seenSet();
  if (!seen) { // první otevření Výzev: shrnutí dosavadní historie
    if (!modal) { setTabDot(true); return; }
    store('seen', JSON.stringify(now.map(function (u) { return u.key; })));
    var L = levelInfo(A);
    if (modal) {
      openModal(_t('<h2>🏔️ Vítej ve Výzvách!</h2><div class="ln">Za dosavadní pohyb sis už vysloužil:</div>') +
        _t('<div class="ln">⬆️ <b>Úroveň ') + L.lvl + '</b> – ' + esc(_t(L.title)) + '</div>' +
        '<div class="ln">⚡ <b>' + fmtN(A.energy) + _t('</b> energie</div>') +
        '<div class="ln">🏅 <b>' + now.filter(function (u) { return u.kind === 'badge'; }).length + _t('</b> odznaků</div>') +
        _t('<div class="mut" style="margin-top:8px">Příběh začíná teď: kapitolu odemkne ') + STORY_E[0] + _t(' ⚡ za den, druhou ') + STORY_E[1] + _t(' ⚡. Ta první čeká už dnes.</div>') +
        '<div class="mbtns">' + (allChapters()[0] ? '<button class="save" data-chap="' + allChapters()[0].id + _t('">📖 Číst první kapitolu</button>') : '') + _t('<button class="btn2" data-close="1">Později</button></div>'));
      confetti();
    }
    return;
  }
  var fresh = now.filter(function (u) { return seen.indexOf(u.key) < 0; });
  if (!fresh.length) { setTabDot(false); return; }
  if (!modal) { setTabDot(true); return; }
  var mo = document.getElementById('modal');
  if (mo && mo.className.indexOf('on') > -1) { setTabDot(true); return; } // nepřebíjet otevřenou kapitolu – ukáže se příště
  store('seen', JSON.stringify(seen.concat(fresh.map(function (u) { return u.key; }))));
  setTabDot(false);
  var lv = fresh.filter(function (u) { return u.kind === 'level'; }).pop();
  var pts = fresh.filter(function (u) { return u.kind === 'point'; });
  openModal('<h2>' + (lv ? _t('⬆️ Úroveň ') + lv.lvl + '!' : _t('✨ Nové odměny')) + '</h2>' +
    (pts.length ? [{ kind: 'point', n: pts.length }] : []).concat(fresh.filter(function (u) { return u.kind !== 'point' && (u.kind !== 'level' || u === lv); })).slice(0, 20).map(function (u) { return '<div class="ln">' + unlockLine(u) + '</div>'; }).join('') +
    _t('<div class="mbtns"><button class="save" data-close="1">Paráda</button></div>'));
  confetti();
}
function setTabDot(on) { document.querySelectorAll('[data-tab="gm"],[data-nav="dnes"]').forEach(function (b) { b.classList.toggle('dot', !!on); }); }
/* volá se po uložení setu nebo denního záznamu (mimo záložku Výzvy) */
function gameAfterSave() {
  if (!ST || !ST.act) return;
  setTimeout(function () {
    var A = buildAgg(), q = dailyQuest(A);
    if (q && !q.done && !q.expired && q.v >= q.target) { checkQuest(A); toast(_t('📜 Denní výzva splněna! +') + ENERGY.quest + ' ⚡'); }
    var before = gameGoals().filter(function (g) { return g.status === 'active'; }).length;
    checkGoals(A);
    var after = gameGoals().filter(function (g) { return g.status === 'active'; }).length;
    if (after < before) toast(_t('🎯 Cíl vyhodnocen – mrkni ') + (zlOn() ? _t('na Dnes') : _t('do Výzev')) + '!');
    checkSideQuests(A);
    showUnlocks(buildAgg(), false);
  }, 50);
}

/* ---------- modální okna ---------- */
function openChapter(id, justDone, justChose) {
  var A = buildAgg(), S = A.st, c = S.list.filter(function (x) { return x.id === String(id); })[0];
  if (!c) return;
  var i = c.idx;
  if (i > S.done || (i === S.done && !S.ready)) return;
  if (i === S.done && S.pending) { c = S.pending; i = c.idx; }
  var done = i < S.done, h = '<div class="mut">' + esc(c.act) + _t(' · kapitola ') + (i + 1) + '</div><h2>' + c.c.icon + ' ' + esc(c.c.name) + '</h2>' +
    '<div class="story">' + esc(c.c.t1) + '</div>';
  var pv = i > 0 ? S.list[i - 1] : null, prevBtn = pv ? '<button class="btn2" data-chap="' + esc(pv.id) + _t('">‹ Předchozí kapitola</button>') : '';
  if (!done) {
    var opts = parseChal(c.c.ch);
    h += _t('<div class="card" style="margin:14px 0 4px;border:1px solid var(--acc)"><div class="rh"><span>⚔️ Výzva</span></div>') +
      _t('<div class="mut" style="margin-bottom:8px">Splň jednu možnost a potvrď. Zeptám se na obtížnost, set zapíšu a odkryje se pokračování.</div>') +
      (opts.length ? opts.map(function (o, k) {
        var ex = resolveEx(o.ex), sec = o.sec || isTimedEx(ex);
        if (sec) return '<button class="save" style="margin-top:6px" data-chtimer="' + i + '|' + k + _t('">▶ Spustit časovač: ') + o.n + ' s ' + esc(ex) + '</button>' +
          '<button class="btn2" style="margin-top:6px" data-chdone="' + i + '|' + k + _t('">✔ Hotovo bez časovače</button>');
        return '<button class="save" style="margin-top:6px" data-chdone="' + i + '|' + k + _t('">✔ Hotovo: ') + o.n + '× ' + esc(ex) + '</button>';
      }).join('') : '<button class="save" data-chdone="' + i + _t('|0">✔ Pokračovat</button>')) + '</div>' +
      '<div class="mbtns">' + prevBtn + _t('<button class="btn2" data-close="1">Později</button></div>');
  } else {
    h += '<div class="story" style="border-top:1px solid #2a2f3a;padding-top:12px">' + esc(chapT2(c)) + '</div>';
    h += '<div id="iluBox" data-id="' + esc(chapIluKey(c)) + '" style="display:none;margin-top:14px"></div>';
    if (c.c.reward && relicName(c.c.reward)) h += '<div class="ln">🎒 ' + esc(LABELS.relics) + ': <b>' + esc(relicName(c.c.reward)) + '</b></div>';
    var vol = parseVol(c.c.vol), mine = S.choices[c.id];
    if (vol) {
      h += _t('<div class="card" id="volCard" style="margin:14px 0 4px;border:1px solid var(--acc)"><div class="rh"><span>⚖️ Rozhodnutí</span></div>') +
        '<div class="story" style="margin-bottom:8px">' + esc(vol.q) + '</div>';
      var mo = mine && vol.opts[mine.k];
      if (mo) h += _t('<div class="ln">Tvá volba: <b>') + esc(mo.label) + '</b></div>' +
        (mo.react ? '<div class="story" style="margin-top:8px">' + esc(mo.react) + '</div>' : '') +
        mo.tags.use.map(function (id) { return _t('<div class="mut" style="margin-top:6px">🕯️ Použito: ') + esc(relicName(id)) + _t(' (přesunuto do vzpomínek)</div>'); }).join('') +
        mo.tags.get.map(function (id) { return '<div class="ln" style="margin-top:6px">🎒 ' + esc(LABELS.relics) + ': <b>' + esc(relicName(id)) + '</b></div>'; }).join('');
      else h += _t('<div class="mut" style="margin-bottom:6px">Volba je nevratná a projeví se v dalších aktech.</div>') +
        vol.opts.map(function (o, k) {
          var os = optState(o, A);
          if (os.hidden) return '';
          var tag = o.tags.use.length ? '🎒 ' : o.tags.attr.length ? o.tags.attr.map(function (a) { return a.icon; }).join('') + ' ' : '';
          return os.lock ? '<button class="btn2" style="margin-top:6px;width:100%;opacity:.5" disabled>' + o.letter + ': ' + tag + esc(o.label) + '<br><span class="mut">🔒 ' + esc(os.lock) + '</span></button>'
            : '<button class="save" style="margin-top:6px" data-choice="' + i + '|' + k + '">' + o.letter + ': ' + tag + esc(o.label) + '</button>';
        }).join('');
      h += '</div>';
    }
    var nx = S.list[i + 1], canNext = nx && (!vol || mine) && (nx.idx < S.done || (nx.idx === S.done && S.ready && !S.pending));
    h += '<div class="mbtns">' + prevBtn + (canNext ? '<button class="save" data-chap="' + esc(nx.id) + _t('">Další kapitola ›</button>') : '') + _t('<button class="btn2" data-close="1">Zavřít</button></div>') +
      (!canNext && i === S.done - 1 ? '<div class="mut" style="margin-top:10px;text-align:center">' + esc(vol && !mine ? _t('⚖️ Rozhodni se a pak můžeš pokračovat.') : storyHint(S)) + '</div>' : '');
  }
  openModal(h);
  if (done) showIllustration(chapIluKey(c));
  if (justDone) { var m = document.querySelector('#mbox .story + .story'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  if (justChose) { var vc = document.getElementById('volCard'); if (vc) vc.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
/* ---------- ilustrace kapitol (z Disku přes server, v telefonu se uloží) ---------- */
var ILU = {}, ILU_CACHE = 'ilu-v2'; // v2: obnovené obrázky (oprava kap. 11)
if (window.caches) caches.delete('ilu-v1').catch(function () {});
function showIllustration(id, boxId) {
  id = String(id);
  var put = function (src) {
    var b = document.getElementById(boxId || 'iluBox');
    if (!src || !b || b.getAttribute('data-id') !== id) return;
    b.innerHTML = '<img src="' + src + '" alt="" style="width:100%;height:auto;border-radius:12px;display:block">';
    b.style.display = '';
  };
  if (ILU[id] !== undefined) { put(ILU[id]); return; }
  var fetchSrv = function () {
    google.script.run.withSuccessHandler(function (src) {
      ILU[id] = src || '';
      if (src && window.caches) caches.open(ILU_CACHE).then(function (c) { return c.put('ilu/' + id, new Response(src)); }).catch(function () {});
      put(src);
    }).withFailureHandler(function () {}).getIllustration(id);
  };
  if (!window.caches) { fetchSrv(); return; }
  caches.open(ILU_CACHE).then(function (c) { return c.match('ilu/' + id); })
    .then(function (r) { return r ? r.text() : null; })
    .then(function (src) { if (src) { ILU[id] = src; put(src); } else fetchSrv(); })
    .catch(fetchSrv);
}
function openBadge(id) {
  var x = badgeList(buildAgg()).filter(function (y) { return y.b.id === id; })[0]; if (!x) return;
  var hid = x.b.hidden && !x.got;
  openModal('<h2>' + (hid ? _t('❓ Skrytý odznak') : bIco(x.b) + ' ' + esc(x.b.name)) + '</h2><div class="ln">' + (hid ? _t('Zjisti sám, co ho odemkne. 😉') : esc(x.b.desc)) + '</div>' +
    (!hid && x.r && x.r.n ? bar(x.prog) + '<div class="mut">' + fmtN(Math.min(x.r.v, x.r.n), x.r.v % 1 ? 1 : 0) + ' / ' + fmtN(x.r.n, x.r.n % 1 ? 1 : 0) + '</div>' : '') +
    (x.b.title && !hid ? _t('<div class="mut" style="margin-top:6px">Odemkne titul „') + esc(_t(x.b.title)) + _t('“</div>') : '') +
    _t('<div class="mbtns"><button class="btn2" data-close="1">Zavřít</button></div>'));
}
function openLore(item, kind) {
  var rar = kind === 'relic' ? RARITY[item.r] || RARITY.c : null;
  openModal('<h2>' + item.icon + ' ' + esc(item.name) + '</h2>' + (rar ? '<div style="color:' + rar.color + ';font-weight:600">' + rar.name + (item.slot ? ' · ' + esc(item.slot) : '') + '</div>' : '') +
    '<div class="story">' + esc(item.lore) + _t('</div><div class="mbtns"><button class="btn2" data-close="1">Zavřít</button></div>'));
}

/* nový cíl: 1) typ 2) parametry s živým výpočtem odměny */
function openGoalTypes() {
  var cats = {};
  Object.keys(GOAL_TYPES).forEach(function (id) { var t = GOAL_TYPES[id]; (cats[t.cat] = cats[t.cat] || []).push(id); });
  openModal(_t('<h2>🎯 Nový cíl</h2>') + Object.keys(cats).map(function (c) {
    return '<div class="mut" style="margin:10px 0 6px">' + esc(c) + '</div>' + cats[c].map(function (id) {
      var t = GOAL_TYPES[id];
      return '<button class="gtype" data-gtype="' + id + '"><span class="bi">' + t.icon + '</span><span><b>' + esc(t.name) + '</b><br><span class="mut">' + esc(t.desc) + '</span></span></button>';
    }).join('');
  }).join('') + _t('<div class="mbtns"><button class="btn2" data-close="1">Zrušit</button></div>'));
}
function exOptions(timedOnly) {
  var list = typeof allEx === 'function' && S ? allEx() : [];
  if (timedOnly) list = list.filter(isTimedEx);
  return list;
}
function openGoalForm(type) {
  var T = GOAL_TYPES[type], A = buildAgg(), p = {};
  T.fields.forEach(function (f) { p[f.k] = f.def; });
  var exs = [];
  if (T.fields.some(function (f) { return f.t === 'ex'; })) {
    exs = exOptions(T.fields.some(function (f) { return f.timed; }));
    if (!exs.length) { toast(_t('Nejdřív zapiš aspoň jeden takový cvik'), true); return; }
    p.ex = A.topEx14 && exs.indexOf(A.topEx14) > -1 ? A.topEx14 : exs[0];
  }
  GTAB.goalDraft = { type: type, p: p, len: 7, start: A.today };
  var h = '<h2>' + T.icon + ' ' + esc(T.name) + '</h2><div class="mut">' + esc(T.desc) + '</div>';
  T.fields.forEach(function (f) {
    if (f.t === 'ex') h += _t('<div class="fld"><span class="lbl">Cvik</span><select class="sel" id="gf_ex" style="max-width:200px">') + exs.map(function (e) { return '<option' + (e === p.ex ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select></div>';
    else if (f.t === 'choice') h += '<div class="seg" id="gf_' + f.k + '">' + f.opts.map(function (o) { return '<button data-gchoice="' + f.k + ':' + o[0] + '" class="' + (o[0] === f.def ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    else if (f.t === 'pace') h += '<div class="fld"><span class="lbl">' + esc(f.label) + '</span><input class="big" id="gf_' + f.k + '" value="' + fmtPace(f.def) + '" inputmode="numeric" style="width:120px"></div>';
    else h += stepper('gf_' + f.k, f.def, f.step || 1, esc(f.label));
  });
  h += _t('<div class="mut" style="margin:10px 0 6px">Délka</div><div class="chips" style="flex-wrap:wrap">') + [3, 7, 14, 21, 30].map(function (d) {
    return '<button class="chip sm' + (d === 7 ? ' on' : '') + '" data-glen="' + d + '">' + pl(d, _t('den'), _t('dny'), _t('dní')) + '</button>';
  }).join('') + _t('</div><div class="chips" style="margin-top:6px"><button class="chip sm on" data-gstart="0">od dneška</button><button class="chip sm" data-gstart="1">od zítřka</button></div>') +
    '<div class="card" id="gPrev" style="margin:12px 0 0"></div>' +
    _t('<div class="mbtns"><button class="save" data-gcommit="1">🤝 Zavázat se</button><button class="btn2" data-close="1">Zrušit</button></div>');
  openModal(h);
  goalPreview();
}
function readGoalForm() {
  var d = GTAB.goalDraft, T = GOAL_TYPES[d.type];
  T.fields.forEach(function (f) {
    if (f.t === 'ex') d.p.ex = $('gf_ex').value;
    else if (f.t === 'pace') { var s = durSec($('gf_pace').value); if (s) d.p.pace = s / 60; }
    else if (f.t === 'num') d.p[f.k] = parseFloat(($('gf_' + f.k).value || '0').replace(',', '.')) || 0;
  });
  var g = { id: 'g' + Date.now().toString(36), type: d.type, p: JSON.parse(JSON.stringify(d.p)), start: d.start, end: addDays(d.start, d.len - 1), status: 'active', created: keyOf(new Date()), src: 'user' };
  g.title = inCs(function () { return T.title(g.p); });
  return g;
}
function goalPreview() {
  if (!$('gPrev')) return;
  var g = readGoalForm(), A = buildAgg(), T = GOAL_TYPES[g.type], r = goalReward(g, A);
  $('gPrev').innerHTML = '<b>' + esc(goalTitle(g)) + '</b><div class="mut">' + kLbl(g.start) + ' – ' + kLbl(g.end, true) + '</div>' +
    '<div class="ln">' + starsHtml(r.stars) + _t(' · odměna <b>+') + fmtN(r.xp) + ' ⚡</b> + ' + esc(LABELS.relics.toLowerCase()) + ' + 🧿 amulet</div>' +
    '<div class="mut">📊 ' + esc(r.base.txt) + '</div>' + (T.kind === 'each' ? _t('<div class="mut">Zmeškaný den = nesplněno (pokud nemáš amulet).</div>') : '');
}
function commitGoal(g, extra) {
  var A = buildAgg(), r = goalReward(g, A);
  g.xp = extra && extra.xp ? extra.xp : r.xp; g.stars = extra && extra.stars ? extra.stars : r.stars;
  if (extra && extra.story) g.story = extra.story;
  saveChallenge(g);
}

/* ---------- spolupráce s Claudem ---------- */
/* detailní data pro trenérskou analýzu (celá historie, kompaktně) */
function exportDetail(A) {
  var out = [], prof = gameProfile(), r1 = function (x) { return Math.round(x * 10) / 10; };
  var DOW = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'], dow = function (k) { return DOW[new Date(kDay(k) * 864e5).getUTCDay()]; };
  var hm = function (s) { s = Math.round(s || 0); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + x).slice(-2); };
  var qByDay = {}; (prof.quests || []).forEach(function (q) { qByDay[q.k] = q.id; });
  var exNames = Object.keys(A.exTot).sort(function (a, b) { return (A.exTot[b].reps + A.exTot[b].secs) - (A.exTot[a].reps + A.exTot[a].secs); });
  var timed = function (e) { return isTimedEx(e); };
  var bodyRows = (ST.body && ST.body.rows) || [], metrics = (ST.body && ST.body.metrics) || [];
  var runs = (ST.run && ST.run.all) || [];
  out.push('', '==== DETAILNÍ DATA (celá historie) – pro trenérskou analýzu ====');
  var pf = ST.perf || {}, pk = Object.keys(pf);
  if (pk.length) out.push('Rychlost serveru (ms, poslední / průměr / max, počet): ' + pk.map(function (f) { var o = pf[f]; return f + ' ' + o.last + '/' + o.avg + '/' + o.max + ' (' + o.n + ')'; }).join(', ') + '. Historie: ' + A.keys.length + ' dní.');
  out.push('Od ' + (A.keys[0] || '–') + ' do ' + A.today + '. Celkem: ' + A.tot.workouts + ' workoutů, ' + A.tot.reps + ' opakování (z toho Light ' + A.tot.warm + '), ' + Math.round(A.tot.secs) + ' s výdrží, ' + A.tot.steps + ' kroků, ' + r1(A.tot.km) + ' km běhu (' + A.tot.runs + ' běhů), ' + A.tot.weighIns + ' vážení, splněných denních výzev ' + A.questsDone + '.');

  // měsíční vývoj
  var M = {};
  A.keys.forEach(function (k) {
    var m = k.slice(0, 7), d = A.days[k], o = (M[m] = M[m] || { days: 0, act: 0, w: 0, reps: 0, warm: 0, secs: 0, s: 0, sd: 0, km: 0, rn: 0, wat: 0, wd: 0, ice: 0, e: 0, q: 0, ex: {} });
    o.days++; if (isActive(d)) o.act++; o.w += d.w || 0; o.km += d.km || 0; o.rn += d.rn || 0; o.e += A.eDay[k] || 0;
    if (d.s) { o.s += d.s; o.sd++; }
    var hb = d.hb || {}; if (hb['Voda (ml)']) { o.wat += hb['Voda (ml)']; o.wd++; } if (hb['Ledová sprcha']) o.ice++;
    if (qByDay[k]) o.q++;
    for (var e in d.ex) { var x = d.ex[e]; o.reps += x[0]; o.warm += x[1]; o.secs += x[2]; var t = (o.ex[e] = o.ex[e] || { v: 0, d: 0 }); t.v += timed(e) ? x[2] : x[0]; t.d++; }
  });
  var wByM = {}; bodyRows.forEach(function (b) { var v = parseFloat(String(b.v && b.v[0]).replace(',', '.')); if (b.k && !isNaN(v)) { var w = (wByM[b.k.slice(0, 7)] = wByM[b.k.slice(0, 7)] || []); w.push(v); } });
  out.push('', 'MĚSÍCE (měsíc: dní se záznamem / aktivních dní | workouty | opakování (rozcv.) | výdrž s | Ø kroky (dní se zápisem) | běh km (počet) | Ø hmotnost min–max | voda Ø ml (dní) | ledové sprchy | denní výzvy | ⚡ z pohybu+bonusy):');
  Object.keys(M).sort().forEach(function (m) {
    var o = M[m], w = wByM[m];
    out.push(m + ': ' + o.days + '/' + o.act + ' | ' + o.w + ' | ' + o.reps + ' (' + o.warm + ') | ' + Math.round(o.secs) + ' | ' + (o.sd ? Math.round(o.s / o.sd) + ' (' + o.sd + ')' : '–') + ' | ' + r1(o.km) + ' (' + o.rn + ') | ' +
      (w ? r1(w.reduce(function (a, b) { return a + b; }, 0) / w.length) + ' ' + Math.min.apply(null, w) + '–' + Math.max.apply(null, w) : '–') + ' | ' + (o.wd ? Math.round(o.wat / o.wd) + ' (' + o.wd + ')' : '–') + ' | ' + o.ice + ' | ' + o.q + ' | ' + Math.round(o.e));
  });

  // cviky po měsících
  out.push('', 'CVIKY PO MĚSÍCÍCH (měsíc objem/dní/max v setu/max kg/max výdrž s; objem = opakování, u cviků na čas sekundy; vč. Light, maxima bez nich):');
  exNames.forEach(function (e) {
    var parts = Object.keys(M).sort().filter(function (m) { return M[m].ex[e]; }).map(function (m) {
      var mx = { r: 0, w: 0, s: 0 }; Object.keys(A.exDay[e] || {}).forEach(function (k) { if (k.slice(0, 7) === m) { var o = A.exDay[e][k]; mx.r = Math.max(mx.r, o.maxReps); mx.w = Math.max(mx.w, o.maxW); mx.s = Math.max(mx.s, o.maxSec); } });
      return m + ' ' + M[m].ex[e].v + '/' + M[m].ex[e].d + '/' + mx.r + '/' + mx.w + '/' + mx.s;
    });
    out.push('- ' + e + (timed(e) ? ' (na čas)' : '') + ': ' + parts.join(' · '));
  });

  // rekordy
  if ((ST.records || []).length) {
    out.push('', 'REKORDY (cvik: nejlepší série [datum] | max kg | e1RM | max opak. | max výdrž s | počet setů celkem | poslední [datum]):');
    ST.records.forEach(function (r) { out.push('- ' + r.ex + ': ' + r.best + ' [' + r.bestD + '] | ' + (r.maxW || 0) + ' | ' + (r.e1 || '–') + ' | ' + (r.maxReps || 0) + ' | ' + (r.maxSec || 0) + ' | ' + (r.sets || 0) + ' | ' + r.last + ' [' + r.lastD + ']'); });
  }

  // tréninky po dnech (sety)
  var T = {};
  Object.keys(ST.exDays || {}).forEach(function (e) {
    (ST.exDays[e] || []).forEach(function (a) {
      var k = dlKey(a[1]); if (!k) return; var t = (T[k] = T[k] || []);
      if (a[7]) t.push(e + ' ' + String(a[7]).replace(/ \+ /g, ',')); if (a[14]) t.push('lehké ' + e + ' ' + String(a[14]).replace(/ \+ /g, ','));
    });
  });
  var WO = {}; A.wo.forEach(function (w) { (WO[w[0]] = WO[w[0]] || []).push(w[1] + 'h ' + w[2] + 'min ' + w[3] + ' setů ' + w[4] + 'kg'); });
  var NOTE = {}; (ST.diary || []).forEach(function (w) { var k = dlKey(String(w.d).replace(/^\S+\s/, '').replace(/\s/g, '')); if (k && w.notes) NOTE[k] = (NOTE[k] ? NOTE[k] + ' | ' : '') + w.notes; });
  out.push('', 'TRÉNINKY PO DNECH (datum den | workout: začátek, délka, sety, objem kg | cvik sety; „10x20“ = 10 opak. × 20 kg, čas = výdrž; písmeno za setem = obtížnost: F Failure, L Light, D Drop, B přerušovaný, bez písmene Heavy; „lehké“ = sety mimo rekordy, bez písmene Light; neg = negativní (excentrický), [název] = guma | poznámky):');
  Object.keys(T).concat(Object.keys(WO)).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort().forEach(function (k) {
    out.push(k + ' ' + dow(k) + (WO[k] ? ' | W ' + WO[k].join(' + ') : '') + ' | ' + (T[k] || []).join('; ') + (NOTE[k] ? ' | pozn: ' + NOTE[k] : ''));
  });

  // denní záznamy
  out.push('', 'DNY (datum den | k=kroky, v=voda ml, 🧊=ledová sprcha, b=běh km, o=opakování vč. Light, s=výdrž s, w=workouty, ⚡=energie dne, q=splněná denní výzva; jen dny s nějakým záznamem):');
  A.keys.forEach(function (k) {
    var d = A.days[k], hb = d.hb || {}, o = 0, s = 0, p = [];
    for (var e in d.ex) { o += d.ex[e][0]; s += d.ex[e][2]; }
    if (d.s) p.push('k' + d.s); if (hb['Voda (ml)']) p.push('v' + hb['Voda (ml)']); if (hb['Ledová sprcha']) p.push('🧊');
    Object.keys(hb).forEach(function (f) { if (f !== 'Voda (ml)' && f !== 'Ledová sprcha' && hb[f]) p.push(f + ' ' + hb[f]); });
    if (d.km) p.push('b' + r1(d.km)); if (o) p.push('o' + o); if (s) p.push('s' + Math.round(s)); if (d.w) p.push('w' + d.w);
    if (A.eDay[k]) p.push('⚡' + Math.round(A.eDay[k])); if (qByDay[k]) p.push('q:' + qByDay[k]);
    if (p.length) out.push(k + ' ' + dow(k) + ' ' + p.join(' '));
  });

  // běhy
  if (runs.length) {
    out.push('', 'BĚHY (datum | km | čas | tempo min/km | převýšení m | poznámka):');
    runs.forEach(function (r) { out.push(r[0] + ' | ' + r[1] + ' | ' + (r[2] ? hm(r[2]) : '–') + ' | ' + (r[1] > 0 && r[2] ? fmtPace(r[2] / 60 / r[1]) : '–') + ' | ' + (r[3] == null || r[3] === '' ? '–' : r[3]) + (r[5] ? ' | ' + r[5] : '')); });
  }

  // měření
  if (bodyRows.length) {
    out.push('', 'MĚŘENÍ (datum | ' + metrics.join(' | ') + ' | 7denní Ø hmotnosti):');
    bodyRows.forEach(function (b) { if (!b.k) return; out.push(b.k + ' | ' + (b.v || []).map(function (v) { return v === '' || v == null ? '–' : v; }).join(' | ') + ' | ' + (b.a === '' || b.a == null ? '–' : r1(b.a))); });
  }

  // cíle (detail)
  var gl = gameGoals();
  if (gl.length) {
    out.push('', 'CÍLE – detail (název | typ | od–do | stav | hvězdy | ⚡):');
    gl.sort(function (a, b) { return a.start < b.start ? -1 : 1; }).forEach(function (g) { out.push('- ' + g.title + ' | ' + g.type + ' ' + JSON.stringify(g.p || {}) + ' | ' + g.start + '–' + g.end + ' | ' + g.status + (g.doneAt || g.endedAt ? ' ' + (g.doneAt || g.endedAt) : '') + ' | ' + (g.stars || '–') + ' | ' + (g.xp || 0)); });
  }

  // denní výzvy a kapitoly
  if ((prof.quests || []).length) out.push('', 'SPLNĚNÉ DENNÍ VÝZVY (datum výzva): ' + prof.quests.map(function (q) { var d = questDef(q.id); return q.k + ' ' + q.id + (d && d.by ? '(do ' + hhmm(d.by) + ')' : ''); }).join(', '));
  var S = A.st, sd = prof.sDates || {};
  out.push('', 'KAPITOLY – kdy dokončeny (data se ukládají od 13. 12. 2026; u voleb datum rozhodnutí): ' + S.list.slice(0, S.done).map(function (c) {
    var ch = S.choices[c.id]; return (c.idx + 1) + ':' + (sd[c.id] || '?') + (ch && ch.d ? ' volba ' + ch.d : '');
  }).join(', '));
  out.push('Start příběhu: ' + S.start + '. Týdenní úkoly a výzva aktu (záznamy): ' + (Object.keys(prof.sq || {}).map(function (id) { var r = prof.sq[id]; return id + ' od ' + (r.s || '?') + (r.done ? ' splněno ' + r.done : '') + (r.fail ? ' nesplněno ' + r.fail : '') + (r.v != null ? ' (' + r.v + ')' : ''); }).join('; ') || '–'));
  out.push('==== KONEC DETAILNÍCH DAT ====');
  return out;
}
function exportForClaude() {
  var A = buildAgg(), L = levelInfo(A), lines = [];
  lines.push('FITNESS DATA pro Clauda (trenér, poradce a vypravěč příběhu) – ' + kLbl(A.today, true));
  lines.push('Pro Clauda: analyzuj moje tréninky, pohyb, návyky a měření jako trenér a poradce (pokrok, slabá místa, regenerace, doporučení a cíle). Na konci je osnova příběhu se spoilery – o ní se mnou nemluv, jen ji použij pro další kapitoly.');
  lines.push('Úroveň ' + L.lvl + ' (' + L.title + '), energie ' + fmtN(A.energy) + ', série ' + A.streak + ' dní (nejdelší ' + A.bestStreak + '), amulety ' + Math.max(0, A.amulets));
  var pz = pauseList();
  if (pz.length) lines.push('Pauzy (nemoc, dny se nepočítají do sérií ani cílů): ' + pz.map(function (p) { return kLbl(p.s) + '–' + (p.e ? kLbl(p.e) : 'trvá') + ' (' + pl(pauseDays(p), 'den', 'dny', 'dní') + ')'; }).join('; '));
  lines.push('', 'CVIKY – posledních 28 dní (opakování vč. Light / aktivní dny / průměr na aktivní den / max v setu / max váha / max výdrž):');
  Object.keys(A.exTot).forEach(function (e) {
    var t = sumEx(A, e, 28), d = daysWithEx(A, e, 28, 1); if (!t) return;
    lines.push('- ' + e + (isTimedEx(e) ? ' (na čas, s)' : '') + ': ' + fmtN(t) + ' / ' + d + ' / ' + Math.round(t / Math.max(d, 1)) + ' / ' + bestEx(A, e, 'maxReps', 90) + ' / ' + fmtW(bestEx(A, e, 'maxW', 90)) + ' kg / ' + bestEx(A, e, 'maxSec', 90) + ' s');
  });
  lines.push('', 'Workouty: ' + fmtN(sumDays(A, 28, function (d) { return d.w || 0; }) / 4, 1) + ' týdně (28 dní), celkem ' + A.tot.workouts);
  lines.push('Kroky: průměr ' + fmtN(Math.round(A.avgSteps28)) + ' denně, dní nad 5 000: ' + stepDays(A, 28, 5000) + '/28, max ' + fmtN(A.maxSteps));
  var km28 = sumDays(A, 28, function (d) { return d.km || 0; });
  lines.push('Běh: ' + fmtN(km28, 1) + ' km za 28 dní, nejdelší ' + fmtN(A.maxRun, 1) + ' km, nejlepší tempo na 5 km: ' + (A.bestPace(4.75) ? fmtPace(A.bestPace(4.75)) : '–'));
  var bg = ST.body && ST.body.goal;
  lines.push('Hmotnost: ' + (ST.body && ST.body.avg7 ? fmtN(ST.body.avg7, 1) + ' kg (7denní Ø)' : '–') + (bg ? ', cíl ' + bg.weight + ' kg do ' + bg.date : ''));
  lines.push('', 'Aktivní cíle: ' + (gameGoals().filter(function (g) { return g.status === 'active'; }).map(function (g) { return g.title + ' (do ' + evalGoal(g, A).end + ')'; }).join('; ') || 'žádné'));
  var hist = gameGoals().filter(function (g) { return g.status !== 'active'; });
  lines.push('Historie: splněno ' + hist.filter(function (g) { return g.status === 'done'; }).length + ', nesplněno ' + hist.filter(function (g) { return g.status === 'failed'; }).length + ', vzdáno ' + hist.filter(function (g) { return g.status === 'given'; }).length);
  var S = A.st, last = S.list.slice(Math.max(0, S.done - 3), S.done);
  lines.push('', 'PŘÍBĚH: dokončeno ' + S.done + ' z ' + S.list.length + ' napsaných kapitol (zbývá ' + (S.list.length - S.done) + '). Aktuální akt: ' + (S.cur ? S.cur.act : (S.list[S.list.length - 1] || {}).act || '–') + '. Tempo: ' + fmtN(S.done / Math.max(1, (kDay(A.today) - kDay(S.start) + 1)), 1) + ' kapitoly denně.');
  lines.push('Poslední dokončené: ' + (last.map(function (c) { return (c.idx + 1) + '. ' + c.c.name + ' – ' + String(chapT2(c)).slice(-220).replace(/\s+/g, ' '); }).join(' | ') || '–'));
  if ((A.sq || []).length) lines.push('TÝDENNÍ ÚKOLY A VÝZVA AKTU (zohlednit v dalším aktu): ' + A.sq.map(function (x) {
    var f = function (v) { return fmtN(v, v % 1 ? 1 : 0); };
    return x.q.id + ' „' + x.q.name + '“ – ' + (x.q.type === 'w' ? (x.state === 'done' ? 'splněno' : x.state === 'failed' ? 'nesplněno' : 'běží') + ' (' + f(x.v) + ' / ' + f(x.target) + ' ' + x.g.m.name + ')'
      : 'milník ' + x.level + ' / ' + x.g.n.length + (x.state === 'closed' ? ', uzavřeno, finále ve variantě ' + Math.max(x.level, 1) : ', běží') + ' (' + f(x.v) + ' ' + x.g.m.name + ', milníky ' + x.g.n.join('/') + ')');
  }).join(' | '));
  var AS = attrState(A);
  lines.push('POSTAVA – parametry hrdiny 0–12 (body rozvoje; projevit v dalších aktech: scény, myšlenky, podmíněné volby, max 2–3 na akt; tempo těla dál podle reálných dat): ' +
    ATTRS.map(function (a) { return a.name + ' ' + (AS.vals[a.k] || 0) + ' (strop ' + AS.caps[a.k] + ')'; }).join(', ') +
    '. Volné body ' + AS.free + ', získáno ' + AS.earned + ', další za ' + fmtN(AS.toNext) + ' ⚡. Strop Síla: ' + AS.str.groups.map(function (g) { return g.name + ' ' + g.lvl; }).join(', ') +
    '; Odolnost: ' + AS.odo.groups.map(function (g) { return g.name + ' ' + g.lvl; }).join(', ') +
    '; Rychlost: ' + (AS.speed.t5 ? '5 km za ' + fmtMS(AS.speed.t5) : 'bez běhu ≥ 3 km') + '; Magie: ' + fmtN(AS.magic.pct * 100, 1) + ' % dní; strop knihy ' + AS.book + '.' +
    (AS.log.length ? ' Přidělení: ' + AS.log.map(function (x) { var a = ATTRS.filter(function (y) { return y.k === x[0]; })[0]; return (a ? a.name : x[0]) + ' ' + x[1]; }).join(', ') : ''));
  lines.push('Výbava hrdiny: ' + (A.relics.map(relicName).join(', ') || 'zatím nic'));
  if ((A.usedItems || []).length) lines.push('Použité předměty (vzpomínky): ' + A.usedItems.map(relicName).join(', '));
  var vols = S.list.filter(function (c) { return parseVol(c.c.vol); });
  if (vols.length) lines.push('ROZHODNUTÍ HRÁČE (zohlednit v dalších aktech): ' + vols.map(function (c) {
    var v = parseVol(c.c.vol), m = S.choices[c.id];
    return (c.idx + 1) + '. ' + c.c.name + ' – ' + v.q + ' → ' + (m ? m.l : 'zatím nerozhodnuto');
  }).join(' | '));
  try { lines = lines.concat(exportDetail(A)); } catch (e) { lines.push('', '(detailní data se nepodařilo sestavit: ' + e.message + ')'); }
  if (OUTLINE.length) lines.push('', 'OSNOVA PŘÍBĚHU:', OUTLINE.map(function (r) { return '## ' + r[0] + '\n' + r[1]; }).join('\n'));
  lines.push('', 'ILUSTRACE: ke každé nové kapitole dodej i soubor s prompty pro ChatGPT podle oddílu ILUSTRACE v osnově.');
  lines.push('', 'TÝDENNÍ ÚKOLY A VÝZVA AKTU: dodej i řádky pro list Questy (formát a pravidla v osnově, oddíl TÝDENNÍ ÚKOLY A VÝZVA AKTU).');
  lines.push('', 'NOVÉ KAPITOLY: dodej jako .xlsx se sloupci Č. | Akt | Ikona | Název | Text 1 | Výzva (např. Dřep 30 / Kliky 10; jen cviky bez náčiní, žádná hrazda, kruhy ani činky) | Text 2 | Odměna (ID předmětu) | Volba (otázka, pak řádky „A: možnost | reakce“ a „B: možnost | reakce“; jen u některých kapitol), k připojení na konec listu Příběh; nové předměty pro list Předměty (Typ | ID | Ikona | Název | Popis | Vzácnost | Slot | Váha | Úroveň | Zdroj).');
  lines.push('', 'FORMÁT IMPORTU (pro Clauda): FIT1:<base64 JSON>, JSON = {"goals":[{"type":…,"p":{…},"days":7,"start":"yyyy-mm-dd"(nepovinné),"title":"…"(nepovinné),"story":"…","xp":… (nepovinné)}],"acts":[{"id","name","km","chapters":[{"km","icon","name","text"}]}],"relics":[{"id","icon","r":"c|r|e|l","name","lore"}]}');
  lines.push('Typy cílů: ' + Object.keys(GOAL_TYPES).map(function (id) { return id + '{' + GOAL_TYPES[id].fields.map(function (f) { return f.k; }).join(',') + '}'; }).join(' ') + ' (pace = min/km desetinně, what = w|r)');
  return lines.join('\n');
}
function decodeImport(txt) {
  txt = String(txt || '').trim();
  var m = txt.match(/FIT1:([A-Za-z0-9+/=_-]+)/);
  var json = m ? decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))) : txt;
  var a = json.indexOf('{'), b = json.lastIndexOf('}');
  return JSON.parse(json.slice(a, b + 1));
}
function importPackage(pk) {
  var A = buildAgg(), added = [];
  (pk.goals || []).forEach(function (x, i) {
    if (!GOAL_TYPES[x.type]) return;
    var start = x.start && x.start >= A.today ? x.start : A.today, len = x.days || (x.end ? kDay(x.end) - kDay(start) + 1 : 7);
    var g = { id: 'g' + Date.now().toString(36) + i, type: x.type, p: x.p || {}, start: start, end: addDays(start, Math.max(1, len) - 1), status: 'active', created: A.today, src: 'claude' };
    g.title = x.title || inCs(function () { return GOAL_TYPES[x.type].title(g.p); });
    commitGoal(g, x); added.push(goalTitle(g));
  });
  if ((pk.acts && pk.acts.length) || (pk.relics && pk.relics.length)) {
    var p = JSON.parse(JSON.stringify(gameProfile())), c = (p.content = p.content || {});
    c.acts = (c.acts || []).filter(function (a) { return !(pk.acts || []).some(function (n) { return n.id === a.id; }); }).concat(pk.acts || []);
    c.relics = (c.relics || []).filter(function (r) { return !(pk.relics || []).some(function (n) { return n.id === r.id; }); }).concat(pk.relics || []);
    saveGameProfile(p);
    if (pk.acts && pk.acts.length) added.push('📖 ' + pk.acts.length + _t(' nový akt příběhu'));
    if (pk.relics && pk.relics.length) added.push('🏺 ' + pk.relics.length + _t(' nových relikvií'));
  }
  return added;
}

/* ---------- ovládání záložky Výzvy ---------- */
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('button');
  if (!b) return;
  var d = b.dataset;
  if (d.nav) { zlGo(d.nav); return; }
  if (d.chap) { openChapter(d.chap); return; }
  if (d.chtimer) { var pt = d.chtimer.split('|'); startChapterTimer(+pt[0], +pt[1]); return; }
  if (d.chdone) { var pr = d.chdone.split('|'); if (TF) closeModal(); askChapterEffort(+pr[0], +pr[1]); return; }
  if (d.cheff) { var pe = d.cheff.split('|'); closeModal(); completeChapter(+pe[0], +pe[1], pe[2]); return; }
  if (d.attr) { addAttrPoint(d.attr); return; }
  if (d.choice) { var pc = d.choice.split('|'); chooseVol(+pc[0], +pc[1]); return; }
  if (d.badge) { openBadge(d.badge); return; }
  if (d.relic) { openLore(allRelics().filter(function (r) { return r.id === d.relic; })[0], 'relic'); return; }
  if (d.find) { openLore(FINDS.filter(function (f) { return f.id === d.find; })[0], 'find'); return; }
  if (d.psick) { openPauseStart(); return; }
  if (d.pfrom) { GTAB.pauseFrom = +d.pfrom; b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
  if (d.pgo) { startPause(GTAB.pauseFrom || 0); return; }
  if (d.pend) { endPause(); return; }
  if (d.gnew) { openGoalTypes(); return; }
  if (d.gtype) { openGoalForm(d.gtype); return; }
  if (d.glen) { GTAB.goalDraft.len = +d.glen; b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gstart) { GTAB.goalDraft.start = addDays(keyOf(new Date()), +d.gstart); b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gchoice) { var kv = d.gchoice.split(':'); GTAB.goalDraft.p[kv[0]] = kv[1]; b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gcommit) {
    var g = readGoalForm();
    if (!confirm(_t('Zavázat se k cíli „') + goalTitle(g) + _t('“?\n\nPo potvrzení už ho nepůjde změnit – jen splnit, nebo vzdát.'))) return;
    commitGoal(g); closeModal(); toast(_t('🤝 Závazek přijat')); renderGame(); return;
  }
  if (d.ggive) {
    var gg = gameGoals().filter(function (x) { return x.id === d.ggive; })[0];
    if (gg && confirm(_t('Opravdu vzdát cíl „') + goalTitle(gg) + _t('“? Zůstane v historii jako vzdaný.'))) { gg.status = 'given'; gg.endedAt = keyOf(new Date()); saveChallenge(gg); renderGame(); }
    return;
  }
  if (d.gexport) {
    var txt = inCs(exportForClaude);
    openModal(_t('<h2>📋 Statistiky pro Clauda</h2><div class="mut">Zkopíruj text a pošli ho Claudovi: rozebere tvoje tréninky a návyky, poradí a navrhne cíle (dostaneš kód k importu). Konec textu obsahuje spoilery příběhu.</div>') +
      '<textarea id="gExp" class="noteIn" style="height:220px;font-size:12px" readonly>' + esc(txt) + '</textarea>' +
      _t('<div class="mbtns"><button class="save" data-gcopy="1">Kopírovat</button><button class="btn2" data-close="1">Zavřít</button></div>'));
    return;
  }
  if (d.gcopy) {
    var t = $('gExp').value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(_t('Zkopírováno ✔')); }, function () { $('gExp').select(); document.execCommand('copy'); toast(_t('Zkopírováno ✔')); });
    return;
  }
  if (d.gimport) {
    openModal(_t('<h2>⬇ Import od Clauda</h2><div class="mut">Vlož kód, který ti poslal Claude (začíná FIT1:).</div><textarea id="gImp" class="noteIn" style="height:140px;font-size:12px" placeholder="FIT1:…"></textarea>') +
      _t('<div class="mbtns"><button class="save" data-gimpgo="1">Načíst</button><button class="btn2" data-close="1">Zrušit</button></div>'));
    return;
  }
  if (d.gimpgo) {
    var pk;
    try { pk = decodeImport($('gImp').value); } catch (e) { toast(_t('Kód se nepodařilo přečíst'), true); return; }
    var gl = (pk.goals || []).filter(function (x) { return GOAL_TYPES[x.type]; });
    GTAB.pkg = pk;
    openModal(_t('<h2>⬇ Co přijde</h2>') + gl.map(function (x) {
      var T = GOAL_TYPES[x.type];
      return '<div class="gcard"><b>' + T.icon + ' ' + esc(x.title || T.title(x.p || {})) + '</b><div class="mut">' + pl(x.days || 7, _t('den'), _t('dny'), _t('dní')) + '</div>' + (x.story ? '<div class="gstory">' + esc(x.story) + '</div>' : '') + '</div>';
    }).join('') + ((pk.acts || []).length ? _t('<div class="ln">📖 Nový obsah příběhu: ') + pk.acts.map(function (a) { return esc(a.name); }).join(', ') + '</div>' : '') +
      ((pk.relics || []).length ? _t('<div class="ln">🏺 Nové relikvie: ') + pk.relics.length + '</div>' : '') +
      _t('<div class="mbtns"><button class="save" data-gimpok="1">🤝 Přijmout') + (gl.length ? _t(' a zavázat se') : '') + _t('</button><button class="btn2" data-close="1">Zrušit</button></div>'));
    return;
  }
  if (d.gimpok) { var added = importPackage(GTAB.pkg); closeModal(); toast(_t('Přidáno: ') + added.length); renderGame(); return; }
  if (d.lang) { if (d.lang !== LANG) { store('lang', d.lang); location.reload(); } return; } // texty se skládají při načtení → znovu načíst
  if (d.skin) { setSkin(d.skin); renderGame(); return; }
  if (d.theme) { var p = JSON.parse(JSON.stringify(gameProfile())); p.theme = d.theme; saveGameProfile(p); applyTheme(); renderGame(); return; }
  if (d.gtitle) { var p2 = JSON.parse(JSON.stringify(gameProfile())); p2.title = d.gtitle; saveGameProfile(p2); renderGame(); return; }
});
document.addEventListener('input', function (ev) { if (ev.target.id && ev.target.id.indexOf('gf_') === 0) goalPreview(); });
document.addEventListener('change', function (ev) { if (ev.target.id === 'gf_ex') goalPreview(); });
document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-st]'); if (b && b.dataset.st.indexOf('gf_') === 0) setTimeout(goalPreview, 0); });
