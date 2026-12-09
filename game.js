/* =====================================================================
   HERNÍ SYSTÉM – Výzvy, cíle, úrovně, výprava, odznaky, odměny
   ---------------------------------------------------------------------
   Vše se počítá z tvých dat (tabulky), takže nové odznaky/kapitoly
   přidané později se udělí i zpětně – překvapení zaručeno.

   JAK ROZŠIŘOVAT (vše v sekci OBSAH níže):
   - nový odznak     → přidej položku do BADGES
   - nová kapitola   → přidej do ACTS (nebo pošli kódem od Clauda)
   - nová relikvie   → RELICS · nový nález → FINDS
   - nový typ cíle   → GOAL_TYPES (name, fields, title, baseline, eval)
   - nové téma       → THEMES · nová denní výzva → QUESTS
   ===================================================================== */

/* ============================== OBSAH ============================== */

/* Energie ⚡ – kolik bodů dává který pohyb (rozcvičky se počítají stejně) */
var ENERGY = { rep: 1, sec: 0.5, steps100: 1, km: 50, workout: 25, weighIn: 5, quest: 40 };
/* Výprava: 100 ⚡ = 1 km cesty */
var KM_PER_ENERGY = 0.01;

/* Úrovně a tituly (titul se odemkne dosažením úrovně) */
var LEVEL_TITLES = [
  [1, 'Nováček'], [3, 'Učeň stezky'], [6, 'Poutník'], [10, 'Strážce brodu'], [15, 'Horal'],
  [20, 'Železný poutník'], [27, 'Mistr pohybu'], [35, 'Nezdolný'], [45, 'Legenda hřebene'], [60, 'Mýtus'],
];

/* Barevná témata – odemykají se úrovní */
var THEMES = [
  { id: 'emerald', name: 'Smaragd', lvl: 1, acc: '#4ade80', ink: '#06210f' },
  { id: 'ocean', name: 'Oceán', lvl: 4, acc: '#38bdf8', ink: '#04202e' },
  { id: 'amethyst', name: 'Ametyst', lvl: 8, acc: '#c084fc', ink: '#24083a' },
  { id: 'lava', name: 'Láva', lvl: 12, acc: '#fb923c', ink: '#2e1203' },
  { id: 'gold', name: 'Zlato', lvl: 18, acc: '#facc15', ink: '#2b2203' },
  { id: 'aurora', name: 'Polární záře', lvl: 25, acc: '#5eead4', ink: '#032622' },
  { id: 'rose', name: 'Růže svítání', lvl: 35, acc: '#fb7185', ink: '#2e0710' },
];

/* VÝPRAVA – příběh. km = kde se kapitola odemkne (od začátku aktu). */
var ACTS = [
  {
    id: 'a1', name: 'Akt I · Kronika Železného hřebene', km: 300,
    chapters: [
      { km: 0, icon: '🏚️', name: 'Tichý dvůr', text: 'Země Klidu usnula. Lidé zapomněli, že nohy nejsou jen na cestu k lednici, a nad údolími se rozlila Mlha Pohodlí – měkká, teplá a nebezpečně příjemná. Jen ty ses jednoho rána probudil s divným pocitem v lýtkách. Na plotě sedí kos a kriticky si tě prohlíží. „Vojtěch,“ představí se. „A ty jsi podle všeho ten, kdo konečně vstal. Na Železném hřebeni mlčí zvony. Dokud znovu nezazní, nikdo se neprobudí. Jdeme?“' },
      { km: 2, icon: '🌾', name: 'Brána u mlýna', text: 'Starý mlýn stojí, kolo zarostlé mechem. Vojtěch ti přistane na rameni: „Vidíš to? Kolo se točí, jen když teče voda. S tebou je to stejné.“ Opřeš se do lopatek a kolo s vrzáním povolí. Někde v dálce, sotva slyšitelně, cinkne první zvon. Mlynářka vyběhne ven, zamžourá do slunce a poprvé po letech se protáhne. „To jsi udělal ty?“ Pokrčíš rameny. Tvoje svaly už vědí odpověď.' },
      { km: 6, icon: '🌊', name: 'Brod přes Studenou', text: 'Řeka Studená je přesně tak studená, jak zní. Most odnesla jarní voda a jediná cesta vede brodem. „Kdo se bojí vody, nechodí do hor,“ prohlásí Vojtěch z bezpečí tvého batohu. Kameny kloužou, proud tlačí, ale každý krok je jistější než ten předchozí. Na druhém břehu ti cvakají zuby – a přesto se směješ. Pod hladinou se zablýskne hladký kamínek. Někdo tudy kdysi prošel před tebou.' },
      { km: 12, icon: '🍺', name: 'Hostinec U Zlomené činky', text: 'Hostinský leští půllitry a nad výčepem visí obří rezavá činka zlomená v půli. „Tu zlomil poslední Strážce hřebene,“ vypráví. „Říkal, že síla se neměří tím, co zvedneš jednou, ale tím, co zvedáš každý den.“ Pak se odmlčí. „Od té doby sem chodí jen lidi z Mlhy. Sedí, kývají a čekají na zítřek.“ Vojtěch si ukradne drobek chleba a zašeptá: „Zítřek nepřijde. Jdeme dneska.“' },
      { km: 20, icon: '🪨', name: 'Kamenný les', text: 'Stromy tu zkameněly uprostřed pohybu – větve napůl zdvižené, kořeny napůl vytažené ze země. „Mlha Pohodlí,“ zašeptá Vojtěch. „Zastavily se, protože bylo pohodlnější nerůst.“ Když procházíš mezi nimi, slyšíš tiché praskání. Kde šlápneš, kámen se rozpouští zpátky v kůru a z jedné větve vyrazí zelený lístek. Ohlédneš se: za tebou vede pruh živého lesa. Tvoje stopa léčí.' },
      { km: 30, icon: '😴', name: 'Vesnice spáčů', text: 'Celá vesnice spí. Kovář spí u kovadliny, pekař v díži, starosta na lavičce s rozepsaným projevem „O zítřejším začátku“. Vojtěch je neúnavně budí zpěvem, ale nic. Pak si všimneš: kdykoli uděláš dřep, některý spáč se v polospánku protáhne. Uděláš deset. Dvacet. U padesátého se kovář posadí, zívne a řekne: „Hm. Asi bych mohl jít kovat.“ Pohyb je nakažlivý. Pamatuj si to.' },
      { km: 45, icon: '🌉', name: 'Most nad Šedou roklí', text: 'Visutý most přes Šedou rokli má víc děr než prken. Uprostřed sedí troll s cedulí: MÝTNÉ – JEDNA VÝMLUVA. „Každý, kdo tu chce projít, mi musí dát jednu výmluvu,“ zabručí. „Mám jich už plnou sbírku. ‚Nemám čas.‘ ‚Začnu v pondělí.‘ ‚Bolí mě koleno, asi.‘“ Prohledáš kapsy. Žádnou nemáš. Troll se zamračí, pak se poprvé za sto let usměje a ustoupí. „Takového jsem tu ještě neměl.“' },
      { km: 60, icon: '🔔', name: 'Klášter Ranních zvonů', text: 'Mniši tu kdysi zvonili každé ráno, aby probudili celé údolí. Teď je zvonice prázdná a provazy ztuhlé. Nejstarší mnich ti podá kartáč a kbelík: „Zvon se nerozezní silou. Rozezní se rytmem.“ Celý den taháš provaz – nahoru, dolů, nahoru, dolů. Ruce pálí. Večer zvon poprvé odpoví hlubokým tónem, který ti projede až do kostí. Mlha v údolí ucukne o kus zpátky.' },
      { km: 80, icon: '🫧', name: 'Bažiny Pohodlí', text: 'Tady je Mlha nejhustší. Bažina je teplá jako vana, mech měkký jako polštář a ze všech stran šeptá: „Odpočiň si. Zasloužíš si to. Jen pět minut. Jen jeden díl.“ Vojtěch ti klove do ucha, ale i on zívá. Tvoje nohy těžknou. Pak si vzpomeneš na kováře, na trolla, na zvon. Uděláš krok. Pak další. Bažina zklamaně zabublá. Odpočinek si zasloužíš – ale až nahoře.' },
      { km: 105, icon: '⚒️', name: 'Kovárna pod skálou', text: 'Kovář z vesnice spáčů tě předběhl zkratkou a čeká u výhně. „Slyšel jsem, že jdeš na hřeben. Bez pořádného vybavení tě vítr sfoukne.“ Místo meče ti ale ukove obyčejnou železnou tyč. „Zvedej ji,“ řekne. „Každý den. Až ti přijde lehká, přijď si pro těžší.“ Vojtěch se chechtá. Ty ne. Chápeš, že tohle je ta nejdůležitější zbraň.' },
      { km: 135, icon: '🌬️', name: 'Sedlo větrů', text: 'Vítr v sedle je tak silný, že Vojtěch letí pozpátku. Jediná cesta vede po hřebínku širokém jako lavička. Krok – výdrž – krok. Uprostřed potkáš poutnici, která se vrací. „Otočila jsem to,“ přizná. „Bylo to moc těžké.“ Dlouho se díváš na vrchol. Pak jí podáš ruku. „Pojď. Ve dvou to fouká míň.“ Nahoře na konci sedla se rozezní druhý zvon.' },
      { km: 170, icon: '🧊', name: 'Ledová jeskyně', text: 'Uvnitř hory je ticho tak hluboké, že slyšíš vlastní tep. Na ledových stěnách jsou vyryta jména všech Strážců, kteří tudy prošli. Pod posledním je volné místo. Vojtěch nervózně čechrá peří: „Nepiš tam nic. Jestli to vzdáš, bude to trapné.“ Vezmeš kámen a vyryješ do ledu první písmeno svého jména. Zbytek dopíšeš, až se vrátíš z vrcholu.' },
      { km: 210, icon: '🛖', name: 'Pastýřská chata', text: 'Stará pastýřka ti nalije horký čaj a dlouho tě pozoruje. „Víš, proč hřeben ztichl?“ zeptá se. „Strážci nezemřeli. Jen jednoho dne řekli ‚dneska ne‘. A pak zítra taky. A tak to šlo, až zapomněli, jak se chodí.“ Podá ti hůl s vyřezanými zářezy. „Každý zářez je den, kdy někdo řekl ‚dneska ano‘. Přidej svůj.“ Hůl je těžká. Je jich na ní tisíce.' },
      { km: 255, icon: '🧗', name: 'Poslední stěna', text: 'Před vrcholem se tyčí kolmá stěna. Žádná zkratka, žádný výtah, žádné „ještě pět minut“. Jen ty, skála a všechno, co jsi cestou nasbíral: síla z mlýna, vytrvalost z brodu, rytmus ze zvonice, tvrdost z kovárny. Vojtěch tentokrát mlčí a jen ti sedí na rameni. Chyt. Krok. Dech. Chyt. Když se přehoupneš přes hranu, slyšíš, jak se pod tebou probouzí celé údolí.' },
      { km: 300, icon: '⛰️', name: 'Vrchol Železného hřebene', text: 'Na vrcholu stojí Velký zvon. Rozhoupeš ho – a jeho hlas se rozlije přes celou Zemi Klidu. Mlha Pohodlí se trhá na cáry, lidé v údolích vstávají, protahují se, vybíhají ven. Vojtěch tančí ve vzduchu. Pak si všimneš, že za hřebenem se táhne další, vyšší pohoří, které na žádné mapě není. Nad ním visí jiná, temnější mlha. „No,“ řekne Vojtěch, „aspoň se nebudeme nudit.“ — Konec prvního aktu. Pokračování si vyžádej u Clauda.' },
    ],
  },
];

/* Relikvie – odměna za splněné cíle (podle obtížnosti). Každá jen jednou. */
var RARITY = { c: { name: 'běžná', color: '#cbd5e1' }, r: { name: 'vzácná', color: '#60a5fa' }, e: { name: 'epická', color: '#c084fc' }, l: { name: 'legendární', color: '#facc15' } };
var RELICS = [
  { id: 'kamen', icon: '🪨', r: 'c', name: 'Kamínek z brodu', lore: 'Hladký od tisíců kroků. Připomíná, že i řeka se prosadí vytrvalostí, ne silou.' },
  { id: 'kompas', icon: '🧭', r: 'c', name: 'Kompas bez střelky', lore: 'Ukazuje vždy směrem k tomu, čemu ses dnes chtěl vyhnout.' },
  { id: 'lahev', icon: '🫙', r: 'c', name: 'Lahvička ranní rosy', lore: 'Nasbíraná v pět ráno. Kdo ji vypije, už nikdy nezmáčkne „odložit budík“.' },
  { id: 'pirko', icon: '🪶', r: 'c', name: 'Vojtěchovo pírko', lore: 'Kos tvrdí, že mu vypadlo náhodou. Ve skutečnosti ti ho dal, protože jsi ho dojal.' },
  { id: 'svicka', icon: '🕯️', r: 'c', name: 'Svíčka z hostince', lore: 'Hoří přesně tak dlouho, jako trvá jedna pořádná rozcvička.' },
  { id: 'ostruha', icon: '⚙️', r: 'r', name: 'Ozubené kolo mlýna', lore: 'Malý díl, který rozhýbal velký stroj. Jako jeden set, který rozhýbe celý den.' },
  { id: 'zvonek', icon: '🔔', r: 'r', name: 'Zvoneček novice', lore: 'Zazvoní sám pokaždé, když místo „zítra“ řekneš „teď“.' },
  { id: 'mapa', icon: '🗺️', r: 'r', name: 'Mapa nakreslená krokem', lore: 'Neukazuje cestu dopředu. Ukazuje, kolik už jsi ušel. Je překvapivě dlouhá.' },
  { id: 'hul', icon: '🦯', r: 'r', name: 'Pastýřská hůl se zářezy', lore: 'Tisíce zářezů od lidí, kteří řekli „dneska ano“. Jeden z nich je tvůj.' },
  { id: 'kladivo', icon: '🔨', r: 'e', name: 'Kladivo kováře spáčů', lore: 'Kovář ho prý nepoužil dvacet let. Pak jsi přišel ty a vzbudil ho dřepy.' },
  { id: 'tyc', icon: '🏋️', r: 'e', name: 'Železná tyč z kovárny', lore: 'Až ti přijde lehká, přijď si pro těžší. To je celé tajemství síly.' },
  { id: 'vymluva', icon: '📜', r: 'e', name: 'Trollova sbírka výmluv', lore: 'Stovky výmluv svázaných provázkem. Troll ti ji věnoval – tobě už nebude k ničemu.' },
  { id: 'led', icon: '❄️', r: 'e', name: 'Úlomek ledové jeskyně', lore: 'Nikdy neroztaje. Jako odhodlání, které se jednou opravdu rozhodne.' },
  { id: 'srdce', icon: '❤️‍🔥', r: 'l', name: 'Srdce hory', lore: 'Bije v rytmu tvých kroků. Když se zastavíš, bije pomaleji – a smutně.' },
  { id: 'zvon', icon: '🛎️', r: 'l', name: 'Srdce Velkého zvonu', lore: 'Jeho tón probouzí celá údolí. Teď zní i v tobě.' },
  { id: 'koruna', icon: '👑', r: 'l', name: 'Koruna Strážců', lore: 'Nenosí ji ten nejsilnější, ale ten, kdo se nejčastěji vrátil na cestu.' },
];

/* Nálezy – náhodná kořist z dokončených workoutů (w = váha šance) */
var FINDS = [
  { id: 'ponozka', icon: '🧦', w: 10, name: 'Ponožka hrdiny', lore: 'Jen jedna. Druhá je prý pořád na vrcholu hřebene.' },
  { id: 'protein', icon: '🥤', w: 10, name: 'Prošlý proteinový sáček', lore: 'Datum spotřeby: 1987. Nejez. Ale je to krásná připomínka.' },
  { id: 'gumicka', icon: '🎗️', w: 9, name: 'Ztracená gumička do vlasů', lore: 'Každá posilovna jich má tisíce. Tuhle jsi našel ty.' },
  { id: 'jablko', icon: '🍎', w: 9, name: 'Jablko poutníka', lore: 'Jedno denně a doktor se nestačí divit.' },
  { id: 'lahev', icon: '🧴', w: 8, name: 'Zapomenutá láhev', lore: 'Pořád napůl plná. Optimistická láhev.' },
  { id: 'rucnik', icon: '🧻', w: 8, name: 'Ručník se jménem „Pepa“', lore: 'Pepo, jestli tohle čteš, máme ho.' },
  { id: 'lano', icon: '🪢', w: 6, name: 'Švihadlo s uzlem', lore: 'Uzel zůstal po jedné odvážné kombinaci dvojšvihů.' },
  { id: 'medaile', icon: '🥉', w: 5, name: 'Bronzová medaile z roku nula', lore: 'Za třetí místo v závodě, který nikdo nepamatuje.' },
  { id: 'ploutev', icon: '🧤', w: 5, name: 'Rukavice bez prstů', lore: 'Vypadají drsně. Funkce: vypadat drsně.' },
  { id: 'zvoncek', icon: '🎐', w: 4, name: 'Větrná zvonkohra', lore: 'Zvoní, jen když se hýbeš. Nikdy nezvoní na gauči.' },
  { id: 'kniha', icon: '📕', w: 4, name: '„Jak začít v pondělí“', lore: 'Kniha má 300 stran. Všechny jsou prázdné.' },
  { id: 'kotouc', icon: '💿', w: 3, name: 'Kotouč 1,25 kg', lore: 'Nejmenší kotouč, největší pokrok.' },
  { id: 'kristal', icon: '🔮', w: 2, name: 'Křišťál vytrvalosti', lore: 'Svítí slabě. S každým workoutem o kousek víc.' },
  { id: 'pero', icon: '🪽', w: 2, name: 'Pírko z křídla Vojtěchova dědy', lore: 'Legendární kos, který prý jednou přeletěl hřeben bez zastávky.' },
  { id: 'hodinky', icon: '⌚', w: 1, name: 'Hodinky, které jdou jen při pohybu', lore: 'Na gauči se zastaví. Logicky.' },
  { id: 'drak', icon: '🐉', w: 1, name: 'Dračí šupina', lore: 'Nikdo neví, odkud se vzala. Vojtěch tvrdí, že o tom nechce mluvit.' },
];
var FIND_CHANCE = 0.3; // šance na nález za každý workout

/* ODZNAKY – test(A) vrací true/false nebo { v: hodnota, n: cíl } pro průběh. hidden = skrytý, dokud ho nezískáš. */
var BADGES = [
  { id: 'first', icon: '👣', name: 'První krok', desc: 'Zapiš první set.', test: function (A) { return { v: A.tot.reps + A.tot.secs > 0 ? 1 : 0, n: 1 }; } },
  { id: 'warm10', icon: '🔥', name: 'Rozehřátý', desc: 'Rozcvičku ve 10 různých dnech.', test: function (A) { return { v: A.warmDays, n: 10 }; } },
  { id: 'warm50', icon: '🌋', name: 'Věčný plamen', desc: 'Rozcvičku v 50 dnech.', test: function (A) { return { v: A.warmDays, n: 50 }; } },
  { id: 's3', icon: '📅', name: 'Tři v řadě', desc: 'Pohyb 3 dny po sobě.', test: function (A) { return { v: A.bestStreak, n: 3 }; } },
  { id: 's7', icon: '🗓️', name: 'Týden bez přestávky', desc: 'Pohyb 7 dní po sobě.', test: function (A) { return { v: A.bestStreak, n: 7 }; } },
  { id: 's30', icon: '🏅', name: 'Měsíc železné vůle', desc: 'Pohyb 30 dní po sobě.', title: 'Neúnavný', test: function (A) { return { v: A.bestStreak, n: 30 }; } },
  { id: 's100', icon: '💎', name: 'Stovka', desc: 'Pohyb 100 dní po sobě.', title: 'Diamantový', hidden: true, test: function (A) { return { v: A.bestStreak, n: 100 }; } },
  { id: 'w10', icon: '🏋️', name: 'Pravidelný', desc: '10 workoutů.', test: function (A) { return { v: A.tot.workouts, n: 10 }; } },
  { id: 'w50', icon: '🦾', name: 'Stálice', desc: '50 workoutů.', test: function (A) { return { v: A.tot.workouts, n: 50 }; } },
  { id: 'w150', icon: '🏛️', name: 'Pilíř posilovny', desc: '150 workoutů.', title: 'Pilíř', test: function (A) { return { v: A.tot.workouts, n: 150 }; } },
  { id: 'reps1k', icon: '🔢', name: 'Tisícovka', desc: '1 000 opakování celkem.', test: function (A) { return { v: A.tot.reps, n: 1000 }; } },
  { id: 'reps10k', icon: '🧮', name: 'Deset tisíc', desc: '10 000 opakování celkem.', test: function (A) { return { v: A.tot.reps, n: 10000 }; } },
  { id: 'reps100k', icon: '🌌', name: 'Sto tisíc', desc: '100 000 opakování celkem.', title: 'Nekonečný', hidden: true, test: function (A) { return { v: A.tot.reps, n: 100000 }; } },
  { id: 'cent', icon: '💯', name: 'Stovkař', desc: '100 opakování jednoho cviku za den.', test: function (A) { return { v: A.maxDayEx, n: 100 }; } },
  { id: 'day500', icon: '⚡', name: 'Nabitý den', desc: '500 opakování za jeden den.', hidden: true, test: function (A) { return { v: A.maxDayReps, n: 500 }; } },
  { id: 'early', icon: '🌅', name: 'Ranní ptáče', desc: 'Workout začatý před 7. hodinou.', hidden: true, test: function (A) { return A.wo.some(function (w) { return w[1] < 7; }); } },
  { id: 'night', icon: '🦉', name: 'Noční sova', desc: 'Workout začatý po 21. hodině.', hidden: true, test: function (A) { return A.wo.some(function (w) { return w[1] >= 21; }); } },
  { id: 'weekend', icon: '🎉', name: 'Víkendový válečník', desc: 'Workout v sobotu i v neděli stejného víkendu.', test: function (A) { return A.weekendWarrior; } },
  { id: 'triple', icon: '🔱', name: 'Trojboj dne', desc: 'Workout, běh a 8 000 kroků v jeden den.', hidden: true, test: function (A) { return A.tripleDay; } },
  { id: 'st10k', icon: '🚶', name: 'Desetitisícovka', desc: '10 000 kroků za den.', test: function (A) { return { v: A.maxSteps, n: 10000 }; } },
  { id: 'st20k', icon: '🥾', name: 'Toulavé boty', desc: '20 000 kroků za den.', hidden: true, test: function (A) { return { v: A.maxSteps, n: 20000 }; } },
  { id: 'run10', icon: '🏃', name: 'Desítka', desc: 'Běh dlouhý aspoň 10 km.', test: function (A) { return { v: A.maxRun, n: 10 }; } },
  { id: 'run21', icon: '🏃‍♂️', name: 'Půlmaraton', desc: 'Běh dlouhý aspoň 21,1 km.', title: 'Vytrvalec', hidden: true, test: function (A) { return { v: A.maxRun, n: 21.1 }; } },
  { id: 'km100', icon: '🛣️', name: 'Sto kilometrů', desc: 'Naběhat celkem 100 km.', test: function (A) { return { v: A.tot.km, n: 100 }; } },
  { id: 'km500', icon: '🌍', name: 'Pět set kilometrů', desc: 'Naběhat celkem 500 km.', test: function (A) { return { v: A.tot.km, n: 500 }; } },
  { id: 'pr1', icon: '📈', name: 'Nový rekord', desc: 'Překonej svůj osobní rekord.', test: function (A) { return { v: A.prs.length, n: 1 }; } },
  { id: 'pr25', icon: '🚀', name: 'Lamač rekordů', desc: '25 osobních rekordů.', title: 'Lamač rekordů', test: function (A) { return { v: A.prs.length, n: 25 }; } },
  { id: 'hold120', icon: '🧘', name: 'Kamenná výdrž', desc: 'Výdrž aspoň 2 minuty v jednom setu.', test: function (A) { return { v: A.maxHold, n: 120 }; } },
  { id: 'variety', icon: '🎨', name: 'Všestranný', desc: '10 různých cviků.', test: function (A) { return { v: A.exCount, n: 10 }; } },
  { id: 'comeback', icon: '🔄', name: 'Návrat', desc: 'Vrať se k pohybu po aspoň 14 dnech pauzy.', hidden: true, test: function (A) { return A.comeback; } },
  { id: 'weigh30', icon: '⚖️', name: 'Pravidelné vážení', desc: 'Zvaž se ve 30 dnech.', test: function (A) { return { v: A.tot.weighIns, n: 30 }; } },
  { id: 'g1', icon: '🎯', name: 'Slovo platí', desc: 'Splň první cíl.', test: function (A) { return { v: A.goalsDone, n: 1 }; } },
  { id: 'g10', icon: '🏆', name: 'Muž (či žena) slova', desc: 'Splň 10 cílů.', title: 'Muž slova', test: function (A) { return { v: A.goalsDone, n: 10 }; } },
  { id: 'g5star', icon: '🌟', name: 'Odvážný závazek', desc: 'Splň cíl s 5 hvězdičkami.', hidden: true, test: function (A) { return A.hardDone; } },
  { id: 'q7', icon: '📜', name: 'Plnič úkolů', desc: 'Splň 7 denních výzev.', test: function (A) { return { v: A.questsDone, n: 7 }; } },
  { id: 'q50', icon: '🗞️', name: 'Spolehlivý', desc: 'Splň 50 denních výzev.', test: function (A) { return { v: A.questsDone, n: 50 }; } },
  { id: 'relics5', icon: '🏺', name: 'Sběratel', desc: 'Získej 5 relikvií.', test: function (A) { return { v: A.relics.length, n: 5 }; } },
  { id: 'finds10', icon: '🎒', name: 'Plný batoh', desc: 'Najdi 10 předmětů.', test: function (A) { return { v: A.findsCount, n: 10 }; } },
  { id: 'summit', icon: '⛰️', name: 'Na vrcholu', desc: 'Dokonči první akt výpravy.', title: 'Strážce zvonu', test: function (A) { return { v: A.expKm, n: 300 }; } },
];
/* Odznaky za každý cvik zvlášť (vytvoří se automaticky): opakování celkem vč. rozcviček */
var EX_TIERS = [[100, '🥉'], [1000, '🥈'], [5000, '🥇'], [10000, '👑']];

/* DENNÍ VÝZVA – každý den jedna podle tvých dat (gen vrací null, když se nehodí) */
var QUESTS = [
  { id: 'topex', gen: function (A) {
    var ex = A.topEx14; if (!ex) return null;
    var n = Math.max(20, round5(A.avgEx14[ex] * 1.2));
    return { text: 'Dnes ' + n + '× ' + ex + ' (počítá se i rozcvička)', target: n, unit: '×', val: function (A2) { return dayEx(A2, A2.today, ex); } };
  } },
  { id: 'warm', gen: function (A) {
    if (!A.topEx14) return null;
    return { text: 'Rozcvička: aspoň 30 lehkých opakování', target: 30, unit: '×', val: function (A2) { return dayWarm(A2, A2.today); } };
  } },
  { id: 'steps', gen: function (A) {
    if (!A.avgSteps14) return null;
    var n = Math.max(6000, Math.round(A.avgSteps14 * 1.15 / 500) * 500);
    return { text: 'Dnes aspoň ' + fmtN(n) + ' kroků', target: n, unit: ' kroků', val: function (A2) { return (A2.days[A2.today] || {}).s || 0; } };
  } },
  { id: 'weigh', gen: function (A) {
    if (!A.tot.weighIns) return null;
    return { text: 'Zvaž se a zapiš hmotnost', target: 1, unit: '', val: function (A2) { return (A2.days[A2.today] || {}).wk ? 1 : 0; } };
  } },
  { id: 'run', gen: function (A) {
    if (!A.runRecent || A.runLast3) return null;
    return { text: 'Vyběhni aspoň 3 km', target: 3, unit: ' km', val: function (A2) { return (A2.days[A2.today] || {}).km || 0; } };
  } },
];

/* TYPY CÍLŮ ---------------------------------------------------------------
   fields: ex = cvik, n/days/km/pace/kg/sec = čísla; kind:
   - 'each'  každý den v období musí platit ok(den)      (fail hned po zmeškaném dni, amulet zachrání)
   - 'count' aspoň p.days dní, kdy platí ok(den)
   - 'sum'   součet value(den) za období ≥ cíl
   - 'once'  aspoň jednou v období platí ok(den)
   - 'week'  každý týden období (po 7 dnech od začátku) součet ≥ p.n                                  */
var GOAL_TYPES = {
  daily_reps: { icon: '🔁', name: 'Denní dávka', cat: 'Návyk', desc: 'Každý den aspoň N opakování cviku (vč. rozcviček).', kind: 'each',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: 'Opakování (u výdrží sekund) denně', def: 50, step: 5 }],
    title: function (p) { return p.n + (isTimedEx(p.ex) ? ' s ' : '× ') + p.ex + ' každý den'; },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, ok: function (v, p) { return v >= p.n; },
    unit: function (p) { return isTimedEx(p.ex) ? ' s' : '×'; },
    baseline: function (A, p) { return { v: avgExOnDays(A, p.ex, 28), txt: 'teď průměrně ' + Math.round(avgExOnDays(A, p.ex, 28)) + ' denně (ve dnech, kdy ho děláš)' }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 5) * 1.3; } },
  days_reps: { icon: '📆', name: 'X dní z období', cat: 'Návyk', desc: 'Aspoň v N dnech udělat M opakování cviku.', kind: 'count',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: 'Opakování za den', def: 30, step: 5 }, { k: 'days', t: 'num', label: 'Kolik dní', def: 5, step: 1 }],
    title: function (p) { return p.n + '× ' + p.ex + ' v ' + p.days + ' dnech'; },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, ok: function (v, p) { return v >= p.n; },
    unit: function () { return '×'; },
    baseline: function (A, p) { var d = daysWithEx(A, p.ex, 28, p.n); return { v: d, txt: 'za posledních 28 dní ' + d + ' takových dní' }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1) * 1.2; } },
  total_reps: { icon: '🧱', name: 'Objem za období', cat: 'Objem', desc: 'Celkem N opakování cviku za celé období.', kind: 'sum',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: 'Celkem opakování', def: 1000, step: 50 }],
    title: function (p) { return fmtN(p.n) + '× ' + p.ex + ' celkem'; },
    value: function (A, k, p) { return dayEx(A, k, p.ex); }, target: function (p) { return p.n; }, unit: function () { return '×'; },
    baseline: function (A, p) { var t = sumEx(A, p.ex, 28); return { v: t, txt: 'za posledních 28 dní ' + fmtN(t) + '×' }; },
    amb: function (b, p, len) { return p.n / Math.max(b.v * len / 28, 20) * 1.2; } },
  set_reps: { icon: '💪', name: 'Rekord v sérii', cat: 'Výkon', desc: 'Aspoň N opakování v jednom setu (bez rozcviček).', kind: 'once',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'n', t: 'num', label: 'Opakování v jednom setu', def: 10, step: 1 }],
    title: function (p) { return p.n + '× ' + p.ex + ' v jednom setu'; },
    value: function (A, k, p) { return ((A.exDay[p.ex] || {})[k] || {}).maxReps || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return '×'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxReps', 120); return { v: b, txt: 'tvé maximum: ' + b + '×' }; },
    amb: function (b, p) { return 1 + (p.n / Math.max(b.v, 1) - 1) * 4; } },
  weight_lift: { icon: '🏋️', name: 'Těžší váha', cat: 'Výkon', desc: 'Zvednout aspoň N kg (bez gumy, bez rozcviček).', kind: 'once',
    fields: [{ k: 'ex', t: 'ex' }, { k: 'kg', t: 'num', label: 'Váha (kg)', def: 50, step: 2.5 }],
    title: function (p) { return p.ex + ' ' + fmtW(p.kg) + ' kg'; },
    value: function (A, k, p) { return ((A.exDay[p.ex] || {})[k] || {}).maxW || 0; }, ok: function (v, p) { return v >= p.kg; }, unit: function () { return ' kg'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxW', 180); return { v: b, txt: 'tvé maximum: ' + fmtW(b) + ' kg' }; },
    amb: function (b, p) { return 1 + (p.kg / Math.max(b.v, 1) - 1) * 6; } },
  hold: { icon: '⏱️', name: 'Delší výdrž', cat: 'Výkon', desc: 'Výdrž aspoň N sekund v jednom setu.', kind: 'once',
    fields: [{ k: 'ex', t: 'ex', timed: true }, { k: 'sec', t: 'num', label: 'Sekund', def: 60, step: 5 }],
    title: function (p) { return p.ex + ' ' + p.sec + ' s v kuse'; },
    value: function (A, k, p) { return ((A.exDay[p.ex] || {})[k] || {}).maxSec || 0; }, ok: function (v, p) { return v >= p.sec; }, unit: function () { return ' s'; },
    baseline: function (A, p) { var b = bestEx(A, p.ex, 'maxSec', 120); return { v: b, txt: 'tvé maximum: ' + b + ' s' }; },
    amb: function (b, p) { return 1 + (p.sec / Math.max(b.v, 5) - 1) * 3; } },
  steps_daily: { icon: '👟', name: 'Kroky každý den', cat: 'Návyk', desc: 'Každý den aspoň N kroků.', kind: 'each',
    fields: [{ k: 'n', t: 'num', label: 'Kroků denně', def: 6000, step: 500 }],
    title: function (p) { return fmtN(p.n) + ' kroků každý den'; },
    value: function (A, k) { return (A.days[k] || {}).s || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return ' kroků'; },
    baseline: function (A) { var a = A.avgSteps28; return { v: a, txt: 'teď průměrně ' + fmtN(Math.round(a)) + ' kroků' }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 2000) * 1.4; } },
  steps_days: { icon: '🚶', name: 'Kroky X dní', cat: 'Návyk', desc: 'Aspoň v N dnech období M kroků.', kind: 'count',
    fields: [{ k: 'n', t: 'num', label: 'Kroků za den', def: 8000, step: 500 }, { k: 'days', t: 'num', label: 'Kolik dní', def: 5, step: 1 }],
    title: function (p) { return fmtN(p.n) + ' kroků v ' + p.days + ' dnech'; },
    value: function (A, k) { return (A.days[k] || {}).s || 0; }, ok: function (v, p) { return v >= p.n; }, unit: function () { return ' kroků'; },
    baseline: function (A, p) { var d = stepDays(A, 28, p.n); return { v: d, txt: 'za 28 dní ' + d + ' takových dní' }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1) * 1.2; } },
  run_km: { icon: '🛣️', name: 'Kilometry', cat: 'Objem', desc: 'Naběhat celkem N km za období.', kind: 'sum',
    fields: [{ k: 'km', t: 'num', label: 'Kilometrů celkem', def: 30, step: 5 }],
    title: function (p) { return fmtN(p.km) + ' km běhu'; },
    value: function (A, k) { return (A.days[k] || {}).km || 0; }, target: function (p) { return p.km; }, unit: function () { return ' km'; },
    baseline: function (A) { var t = sumDays(A, 28, function (d) { return d.km || 0; }); return { v: t, txt: 'za 28 dní ' + fmtN(t, 1) + ' km' }; },
    amb: function (b, p, len) { return p.km / Math.max(b.v * len / 28, 3) * 1.2; } },
  run_pace: { icon: '⚡', name: 'Rychlejší běh', cat: 'Výkon', desc: 'Běh aspoň N km tempem lepším než T min/km.', kind: 'once',
    fields: [{ k: 'km', t: 'num', label: 'Vzdálenost aspoň (km)', def: 5, step: 0.5 }, { k: 'pace', t: 'pace', label: 'Tempo (min:s /km)', def: 6 }],
    title: function (p) { return fmtN(p.km, 1) + ' km pod ' + fmtPace(p.pace) + ' /km'; },
    value: function (A, k, p) { var best = 0; (A.runsByDay[k] || []).forEach(function (r) { if (r.km >= p.km && r.pace) best = best ? Math.min(best, r.pace) : r.pace; }); return best; },
    ok: function (v, p) { return v > 0 && v <= p.pace; }, unit: function () { return ' /km'; }, fmt: function (v) { return v ? fmtPace(v) : '–'; },
    baseline: function (A, p) { var b = A.bestPace(p.km * 0.95); return { v: b, txt: b ? 'tvé nejlepší tempo na této délce: ' + fmtPace(b) : 'na této délce zatím žádný běh' }; },
    amb: function (b, p) { return b.v ? 1 + (b.v / p.pace - 1) * 10 : 1.5; } },
  freq: { icon: '📊', name: 'Pravidelnost', cat: 'Frekvence', desc: 'Každý týden aspoň N workoutů nebo běhů.', kind: 'week',
    fields: [{ k: 'what', t: 'choice', label: 'Co', opts: [['w', 'workouty'], ['r', 'běhy']], def: 'w' }, { k: 'n', t: 'num', label: 'Kolikrát týdně', def: 3, step: 1 }],
    title: function (p) { return p.n + '× ' + (p.what === 'r' ? 'běh' : 'workout') + ' každý týden'; },
    value: function (A, k, p) { var d = A.days[k] || {}; return p.what === 'r' ? d.rn || 0 : d.w || 0; }, unit: function () { return '×'; },
    baseline: function (A, p) { var t = sumDays(A, 28, function (d) { return p.what === 'r' ? d.rn || 0 : d.w || 0; }) / 4; return { v: t, txt: 'teď průměrně ' + fmtN(t, 1) + '× týdně' }; },
    amb: function (b, p) { return p.n / Math.max(b.v, 0.5) * 1.2; } },
  weigh_days: { icon: '⚖️', name: 'Pravidelné vážení', cat: 'Tělo', desc: 'Zvážit se aspoň v N dnech.', kind: 'count',
    fields: [{ k: 'days', t: 'num', label: 'Kolik dní', def: 7, step: 1 }],
    title: function (p) { return 'Vážení v ' + p.days + ' dnech'; },
    value: function (A, k) { return (A.days[k] || {}).wk ? 1 : 0; }, ok: function (v) { return v >= 1; }, unit: function () { return ''; },
    baseline: function (A) { var d = sumDays(A, 28, function (x) { return x.wk ? 1 : 0; }); return { v: d, txt: 'za 28 dní ' + d + '×' }; },
    amb: function (b, p, len) { return (p.days / len) / Math.max(b.v / 28, 0.1); } },
  active_streak: { icon: '🔥', name: 'Série pohybu', cat: 'Návyk', desc: 'Každý den nějaký pohyb (aspoň 20 opakování, 5 000 kroků nebo běh).', kind: 'each',
    fields: [],
    title: function () { return 'Pohyb každý den'; },
    value: function (A, k) { return isActive(A.days[k]) ? 1 : 0; }, ok: function (v) { return v >= 1; }, unit: function () { return ''; },
    baseline: function (A) { var d = sumDays(A, 28, function (x) { return isActive(x) ? 1 : 0; }); return { v: d, txt: 'za 28 dní ' + d + ' aktivních dní' }; },
    amb: function (b) { return 28 / Math.max(b.v, 3) * 0.9; } },
};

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
function bestEx(A, ex, f, n) { var b = 0, from = addDays(A.today, -n); Object.keys(A.exDay[ex] || {}).forEach(function (k) { if (k >= from) b = Math.max(b, A.exDay[ex][k][f] || 0); }); return b; }
function dlKey(dl) { var p = String(dl).split('.'); return p.length >= 3 ? p[2].trim() + '-' + ('0' + p[1].trim()).slice(-2) + '-' + ('0' + p[0].trim()).slice(-2) : ''; }

/* Souhrn všech dat pro hru (server + neodeslané záznamy z fronty) */
function buildAgg() {
  var A = { today: keyOf(new Date()), days: {}, exDay: {}, runsByDay: {}, wo: [], prs: [] };
  var src = (ST && ST.act && ST.act.days) || {};
  Object.keys(src).forEach(function (k) { A.days[k] = JSON.parse(JSON.stringify(src[k])); A.days[k].ex = A.days[k].ex || {}; });
  var D = function (k) { return (A.days[k] = A.days[k] || { ex: {} }); };
  A.wo = ((ST && ST.act && ST.act.wo) || []).slice();
  // neodeslané záznamy, ať je vše vidět hned
  var pendW = false;
  (typeof OB !== 'undefined' ? OB : []).forEach(function (it) {
    if (it.type === 'set') {
      var k = keyOf(new Date(it.t)), e = (D(k).ex[it.ex] = D(k).ex[it.ex] || [0, 0, 0, 0]);
      e[0] += it.reps || 0; if (it.warm) e[1] += it.reps || 0; e[2] += it.sec || 0; e[3]++;
      if (!it.warm) pendW = k;
    }
    if (it.type === 'daily') {
      var d = D(it.date), v = it.values || {};
      if (it.kind === 'STEPS' && v['Počet kroků']) d.s = parseFloat(v['Počet kroků']) || d.s;
      if (it.kind === 'BODY' && v['Hmotnost (kg)']) d.wk = 1;
      if (it.kind === 'RUN' && v['Vzdálenost (km)']) { d.km = (d.km || 0) + (parseFloat(v['Vzdálenost (km)']) || 0); d.rn = (d.rn || 0) + 1; }
    }
  });
  if (pendW && !A.wo.some(function (w) { return w[0] === pendW; })) { A.wo.push([pendW, new Date().getHours(), 0, 1, 0]); D(pendW).w = (D(pendW).w || 0) + 1; }
  A.keys = Object.keys(A.days).sort();

  // maxima po dnech z detailu cviků (bez rozcviček) + rekordy
  var exDays = (ST && ST.exDays) || {};
  Object.keys(exDays).forEach(function (ex) {
    var m = (A.exDay[ex] = {}), best = { w: 0, e1: 0, r: 0, s: 0 };
    exDays[ex].forEach(function (a) {
      var k = dlKey(a[1]); if (!k) return;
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
      e += x[0] * ENERGY.rep + x[2] * ENERGY.sec;
    }
    if (Object.keys(d.ex).some(function (q) { return d.ex[q][1] > 0; })) A.warmDays++;
    A.maxDayReps = Math.max(A.maxDayReps, dr);
    tot.steps += d.s || 0; tot.km += d.km || 0; tot.runs += d.rn || 0; tot.workouts += d.w || 0; tot.weighIns += d.wk ? 1 : 0;
    A.maxSteps = Math.max(A.maxSteps, d.s || 0);
    e += Math.floor((d.s || 0) / 100) * ENERGY.steps100 + (d.km || 0) * ENERGY.km + (d.w || 0) * ENERGY.workout + (d.wk ? ENERGY.weighIn : 0);
    A.energyDay[k] = Math.round(e);
  });
  A.tot = tot; A.exTot = exTot; A.exCount = Object.keys(exTot).length;
  A.maxRun = runs.reduce(function (m, r) { return Math.max(m, r.km || 0); }, 0);
  A.maxHold = 0; Object.keys(A.exDay).forEach(function (ex) { for (var k in A.exDay[ex]) A.maxHold = Math.max(A.maxHold, A.exDay[ex][k].maxSec || 0); });

  // série aktivních dní
  var best = 0, cur = 0, prev = null, gapMax = 0;
  A.comeback = false;
  A.keys.filter(function (k) { return isActive(A.days[k]); }).forEach(function (k) {
    var gap = prev ? kDay(k) - kDay(prev) : 1;
    if (gap > 14 && prev) A.comeback = true;
    cur = gap === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = k; gapMax = Math.max(gapMax, gap);
  });
  A.bestStreak = best;
  var s = 0, k0 = isActive(A.days[A.today]) ? A.today : addDays(A.today, -1);
  while (isActive(A.days[k0])) { s++; k0 = addDays(k0, -1); }
  A.streak = s;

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
  A.energy = Math.round(A.keys.reduce(function (n, k) { return n + A.energyDay[k]; }, 0) + eGoals + eQuests);
  A.energyToday = (A.energyDay[A.today] || 0) + (prof.quests || []).filter(function (q) { return q.k === A.today; }).reduce(function (n, q) { return n + (q.xp || ENERGY.quest); }, 0) +
    goals.filter(function (g) { return g.doneAt === A.today; }).reduce(function (n, g) { return n + (g.xp || 0); }, 0);
  A.expKm = A.energy * KM_PER_ENERGY;

  // nálezy z workoutů (náhoda daná daty – stejná na všech zařízeních)
  var tw = FINDS.reduce(function (n, f) { return n + f.w; }, 0);
  A.finds = [];
  A.wo.forEach(function (w) {
    var key = w[0] + '|' + w[1] + '|' + w[3];
    if (hash01('find' + key) >= FIND_CHANCE) return;
    var r = hash01('item' + key) * tw, f = null;
    for (var i = 0; i < FINDS.length; i++) { r -= FINDS[i].w; if (r < 0) { f = FINDS[i]; break; } }
    if (f) A.finds.push({ id: f.id, k: w[0], key: key });
  });
  A.findsCount = A.finds.length;
  return A;
}

/* energie potřebná pro úroveň: rychlý start, pak čím dál náročnější (Ú5 ≈ týden, Ú10 ≈ 1,5 měsíce, Ú20 ≈ půl roku) */
function needFor(lvl) { return Math.round(150 * Math.pow(lvl - 1, 1.9)); }
function levelInfo(E) {
  var l = 1; while (needFor(l + 1) <= E) l++;
  var a = needFor(l), b = needFor(l + 1);
  var title = LEVEL_TITLES.filter(function (t) { return t[0] <= l; }).pop()[1];
  return { lvl: l, from: a, to: b, pct: (E - a) / (b - a), title: title };
}
function allChapters() {
  var acts = ACTS.concat(((gameProfile().content || {}).acts) || []), out = [], base = 0;
  acts.forEach(function (act, ai) {
    act.chapters.forEach(function (c, ci) { out.push({ act: act, ai: ai, ci: ci, km: base + c.km, c: c, id: act.id + ':' + ci }); });
    base += act.km;
  });
  return out;
}
function allRelics() { return RELICS.concat(((gameProfile().content || {}).relics) || []); }

/* ---------- vyhodnocení cíle ---------- */
function goalLen(g) { return kDay(g.end) - kDay(g.start) + 1; }
function evalGoal(g, A) {
  var T = GOAL_TYPES[g.type];
  if (!T) return { pct: 0, txt: 'Neznámý typ cíle', state: 'active' };
  var p = g.p || {}, keys = [], k;
  for (k = g.start; k <= g.end; k = addDays(k, 1)) keys.push(k);
  var today = A.today, yest = addDays(today, -1), saved = g.saved || [];
  var unit = T.unit ? T.unit(p) : '', fmtV = T.fmt || function (v) { return fmtN(v, v % 1 ? 1 : 0); };
  var R = { strip: [], state: 'active' };
  if (T.kind === 'each' || T.kind === 'count') {
    var okN = 0, miss = [], open = 0;
    keys.forEach(function (k2) {
      var v = T.value(A, k2, p), ok = T.ok(v, p), st;
      if (ok) { okN++; st = 'ok'; }
      else if (saved.indexOf(k2) > -1) { okN++; st = 'saved'; }
      else if (k2 < yest) { st = 'miss'; miss.push(k2); }
      else if (k2 <= today) { st = k2 === today ? 'today' : 'late'; open++; }
      else { st = 'future'; open++; }
      R.strip.push({ k: k2, st: st, v: v });
    });
    var need = T.kind === 'each' ? keys.length : Math.min(p.days || 1, keys.length);
    R.pct = okN / need;
    R.txt = okN + ' / ' + need + ' dní';
    var tv = T.value(A, today, p);
    if (today >= g.start && today <= g.end && !T.ok(tv, p)) R.next = 'Dnes zatím ' + fmtV(tv) + unit + ' z ' + fmtV(p.n || 1) + unit;
    if (okN >= need) R.state = 'done';
    else if (T.kind === 'each' && miss.length) { R.state = 'failed'; R.missDays = miss; }
    else if (T.kind === 'count' && okN + open < need) R.state = 'failed';
    else if (today > addDays(g.end, 1)) R.state = 'failed';
  } else if (T.kind === 'sum') {
    var sum = keys.reduce(function (s, k2) { return s + (k2 <= today ? T.value(A, k2, p) : 0); }, 0), tg = T.target(p);
    R.pct = sum / tg; R.txt = fmtV(sum) + ' / ' + fmtV(tg) + unit;
    var left = keys.filter(function (k2) { return k2 >= today; }).length;
    if (sum < tg && left > 0) R.next = 'Zbývá ' + fmtV(tg - sum) + unit + ' · ' + fmtV(Math.ceil((tg - sum) / left)) + unit + ' denně';
    if (sum >= tg) R.state = 'done'; else if (today > addDays(g.end, 1)) R.state = 'failed';
  } else if (T.kind === 'once') {
    var best = 0, hit = null;
    keys.forEach(function (k2) { if (k2 > today) return; var v = T.value(A, k2, p); if (T.ok(v, p)) hit = hit || k2; if (v) best = T.fmt ? (best ? Math.min(best, v) : v) : Math.max(best, v); });
    R.pct = hit ? 1 : 0; R.txt = 'nejlépe: ' + (best ? fmtV(best) + unit : '–');
    if (hit) R.state = 'done'; else if (today > addDays(g.end, 1)) R.state = 'failed';
  } else if (T.kind === 'week') {
    var weeks = Math.ceil(keys.length / 7), okW = 0, failW = false;
    for (var w = 0; w < weeks; w++) {
      var wk = keys.slice(w * 7, w * 7 + 7), c = wk.reduce(function (s, k2) { return s + (k2 <= today ? T.value(A, k2, p) : 0); }, 0);
      var closed = wk[wk.length - 1] < yest, ok2 = c >= p.n;
      if (ok2) okW++; else if (closed) failW = true;
      R.strip.push({ k: wk[0], st: ok2 ? 'ok' : closed ? 'miss' : 'future', v: c, week: true });
    }
    R.pct = okW / weeks; R.txt = okW + ' / ' + weeks + ' týdnů';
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
  var all = allRelics(), owned = A.relics, order = ['c', 'r', 'e', 'l'];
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
      toast('🧿 Amulet zachránil tvůj cíl „' + g.title + '“');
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
function dailyQuest(A) {
  var cands = QUESTS.map(function (q) { var x = q.gen(A); if (x) x.id = q.id; return x; }).filter(Boolean);
  if (!cands.length) return null;
  var q = cands[Math.floor(hash01('quest' + A.today) * cands.length)];
  q.v = q.val(A); q.done = (gameProfile().quests || []).some(function (x) { return x.k === A.today; });
  return q;
}
function checkQuest(A) {
  var q = dailyQuest(A);
  if (!q || q.done || q.v < q.target) return false;
  var p = JSON.parse(JSON.stringify(gameProfile()));
  p.quests = (p.quests || []).concat([{ k: A.today, id: q.id, xp: ENERGY.quest }]);
  saveGameProfile(p);
  return true;
}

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
      list.push({ b: { id: 'ex:' + ex + ':' + t[0], icon: t[1], name: ex + ' ×' + fmtN(t[0]), desc: fmtN(t[0]) + ' opakování celkem (vč. rozcviček).', title: t[0] >= 10000 ? 'Pán cviku ' + ex : null },
        got: reps >= t[0], prog: clamp(reps / t[0], 0, 1), r: { v: reps, n: t[0] } });
    });
  });
  return list;
}
function unlockedNow(A) {
  var u = [], L = levelInfo(A.energy);
  for (var l = 2; l <= L.lvl; l++) u.push({ key: 'L' + l, kind: 'level', lvl: l });
  badgeList(A).forEach(function (x) { if (x.got) u.push({ key: 'B:' + x.b.id, kind: 'badge', b: x.b }); });
  allChapters().forEach(function (c) { if (A.expKm >= c.km) u.push({ key: 'C:' + c.id, kind: 'chapter', c: c }); });
  A.relics.forEach(function (id) { u.push({ key: 'R:' + id, kind: 'relic', id: id }); });
  A.finds.forEach(function (f) { u.push({ key: 'F:' + f.key, kind: 'find', id: f.id }); });
  THEMES.forEach(function (t) { if (L.lvl >= t.lvl && t.lvl > 1) u.push({ key: 'T:' + t.id, kind: 'theme', t: t }); });
  gameGoals().forEach(function (g) { if (g.status === 'done') u.push({ key: 'G:' + g.id, kind: 'goal', g: g }); });
  return u;
}
function seenSet() { try { return JSON.parse(load('seen') || 'null'); } catch (e) { return null; } }

/* ---------- vzhled ---------- */
function applyTheme() {
  var t = THEMES.filter(function (x) { return x.id === (gameProfile().theme || 'emerald'); })[0] || THEMES[0];
  document.documentElement.style.setProperty('--acc', t.acc);
  document.documentElement.style.setProperty('--ink', t.ink);
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', '#0f1115');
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

function renderGame() {
  if (!ST || !ST.act) { $('v-gm').innerHTML = '<div class="mut" style="padding:16px 0">Načítám… (pokud to trvá, aktualizuj Apps Script na novou verzi)</div>'; return; }
  var A = buildAgg();
  if (checkGoals(A) || checkQuest(A)) A = buildAgg();
  var L = levelInfo(A.energy), prof = gameProfile(), title = prof.title || L.title;
  var h = '';

  // 1) hrdina
  h += '<div class="card ghero">' + ring(L.pct, L.lvl, 'úroveň') + '<div style="flex:1">' +
    '<div class="gtitle">' + esc(title) + '</div>' +
    '<div class="mut">⚡ ' + fmtN(A.energy) + ' · další úroveň za ' + fmtN(L.to - A.energy) + '</div>' +
    '<div class="gstats"><span>🔥 ' + pl(A.streak, 'den', 'dny', 'dní') + ' v řadě</span><span>⚡ dnes +' + fmtN(A.energyToday) + '</span><span>🧿 ' + pl(Math.max(0, A.amulets), 'amulet', 'amulety', 'amuletů') + '</span></div>' +
    '</div></div>';

  // 2) denní výzva
  var q = dailyQuest(A);
  if (q) {
    h += '<div class="card gquest' + (q.done ? ' done' : '') + '"><div class="rh"><span>📜 Denní výzva</span><span class="mut">+' + ENERGY.quest + ' ⚡</span></div>' +
      '<div class="ln"><b>' + esc(q.text) + '</b></div>' + bar(q.v / q.target) +
      '<div class="mut">' + (q.done ? '✅ Splněno – zítra čeká nová' : fmtN(Math.min(q.v, q.target), q.v % 1 ? 1 : 0) + ' / ' + fmtN(q.target) + q.unit) + '</div></div>';
  }

  // 3) cíle
  var goals = gameGoals(), active = goals.filter(function (g) { return g.status === 'active'; });
  h += '<div class="card"><div class="rh"><span>🎯 Cíle a závazky</span><span class="mut">' + pl(active.length, 'aktivní', 'aktivní', 'aktivních') + '</span></div>';
  if (!active.length) h += '<div class="mut">Žádný aktivní cíl. Zavaž se k něčemu – za splnění dostaneš energii, relikvii a amulet.</div>';
  active.sort(function (a, b) { return a.end < b.end ? -1 : 1; }).forEach(function (g) { h += goalCardHtml(g, A); });
  h += '<div class="gbtns"><button class="btn2" data-gnew="1">＋ Nový cíl</button><button class="btn2" data-gexport="1">📋 Pro Clauda</button><button class="btn2" data-gimport="1">⬇ Import</button></div></div>';

  // 4) výprava
  var chs = allChapters(), cur = null, next = null;
  chs.forEach(function (c) { if (A.expKm >= c.km) cur = c; else if (!next) next = c; });
  var actNow = cur ? cur.act : ACTS[0], actStart = 0;
  chs.some(function (c) { if (c.act === actNow) { actStart = c.km - c.c.km; return true; } return false; });
  var inAct = A.expKm - actStart;
  h += '<div class="card"><div class="rh"><span>🗺️ ' + esc(actNow.name) + '</span><span class="mut">' + fmtN(Math.min(inAct, actNow.km), 1) + ' / ' + actNow.km + ' km</span></div>' +
    '<div class="route">' + bar(inAct / actNow.km) + chs.filter(function (c) { return c.act === actNow; }).map(function (c) {
      return '<span class="wp' + (A.expKm >= c.km ? ' on' : '') + '" style="left:' + (c.c.km / actNow.km * 100) + '%"></span>';
    }).join('') + '</div>' +
    '<div class="ln">📍 ' + (cur ? esc(cur.c.name) : 'Na začátku cesty') + (next ? ' · další zastávka za <b>' + fmtN(next.km - A.expKm, 1) + ' km</b>' : ' · cíl aktu dosažen!') + '</div>' +
    '<div class="mut">Každých 100 ⚡ = 1 km cesty. Pohyb pohání příběh.</div>' +
    '<div class="chlist">' + chs.filter(function (c) { return c.act === actNow; }).map(function (c) {
      var open = A.expKm >= c.km;
      return '<button class="chb' + (open ? '' : ' locked') + '" ' + (open ? 'data-chap="' + c.id + '"' : '') + '><span>' + (open ? c.c.icon : '🔒') + '</span>' +
        '<span>' + (open ? esc(c.c.name) : '??? · ' + fmtN(c.km - A.expKm, 1) + ' km') + '</span></button>';
    }).join('') + '</div></div>';

  // 5) pohyb celkem (vč. rozcviček)
  h += '<div class="card"><div class="rh"><span>🔢 Pohyb celkem</span><span class="mut">vč. rozcviček</span></div>' + totalsHtml(A) + '</div>' + chartBox('g-tot', 'Opakování za den (posledních 30 dní)');

  // 6) odznaky
  var bl = badgeList(A), gotN = bl.filter(function (x) { return x.got; }).length;
  h += '<div class="card"><div class="rh"><span>🏅 Odznaky</span><span class="mut">' + gotN + ' / ' + bl.length + '</span></div><div class="bgrid">' +
    bl.map(function (x) {
      var hid = x.b.hidden && !x.got;
      return '<button class="bdg' + (x.got ? ' got' : '') + '" data-badge="' + esc(x.b.id) + '"><span class="bi">' + (hid ? '❓' : x.b.icon) + '</span><span class="bn">' + (hid ? 'Skrytý' : esc(x.b.name)) + '</span>' +
        (!x.got && !hid && x.prog > 0 ? '<span class="bp"><i style="width:' + Math.round(x.prog * 100) + '%"></i></span>' : '') + '</button>';
    }).join('') + '</div></div>';

  // 7) sbírka
  var rel = allRelics(), owned = A.relics, fcount = {};
  A.finds.forEach(function (f) { fcount[f.id] = (fcount[f.id] || 0) + 1; });
  h += '<div class="card"><div class="rh"><span>🏺 Sbírka</span><span class="mut">' + owned.length + ' / ' + rel.length + ' relikvií · ' + A.findsCount + ' nálezů</span></div>' +
    '<div class="mut" style="margin-bottom:6px">Relikvie – za splněné cíle (podle obtížnosti)</div><div class="bgrid">' +
    rel.map(function (r) { var o = owned.indexOf(r.id) > -1; return '<button class="bdg' + (o ? ' got' : '') + '" ' + (o ? 'data-relic="' + r.id + '"' : '') + ' style="' + (o ? 'border-color:' + RARITY[r.r].color : '') + '"><span class="bi">' + (o ? r.icon : '❔') + '</span><span class="bn">' + (o ? esc(r.name) : RARITY[r.r].name) + '</span></button>'; }).join('') +
    '</div><div class="mut" style="margin:10px 0 6px">Nálezy – občas najdeš něco po workoutu</div><div class="bgrid">' +
    FINDS.map(function (f) { var n = fcount[f.id] || 0; return '<button class="bdg' + (n ? ' got' : '') + '" ' + (n ? 'data-find="' + f.id + '"' : '') + '><span class="bi">' + (n ? f.icon : '❔') + '</span><span class="bn">' + (n ? esc(f.name) + (n > 1 ? ' ×' + n : '') : '???') + '</span></button>'; }).join('') +
    '</div></div>';

  // 8) vzhled a titul
  var titles = LEVEL_TITLES.filter(function (t) { return t[0] <= L.lvl; }).map(function (t) { return t[1]; });
  bl.forEach(function (x) { if (x.got && x.b.title) titles.push(x.b.title); });
  h += '<div class="card"><div class="rh"><span>🎨 Vzhled a titul</span></div><div class="chips" style="flex-wrap:wrap">' +
    THEMES.map(function (t) {
      var ok = L.lvl >= t.lvl, on = (prof.theme || 'emerald') === t.id;
      return '<button class="chip sm' + (on ? ' on' : '') + '" ' + (ok ? 'data-theme="' + t.id + '"' : '') + ' style="' + (ok ? '' : 'opacity:.45') + '"><span class="sw" style="background:' + t.acc + '"></span>' + esc(t.name) + (ok ? '' : ' 🔒' + t.lvl) + '</button>';
    }).join('') + '</div><div class="mut" style="margin:10px 0 6px">Titul</div><div class="chips" style="flex-wrap:wrap">' +
    titles.map(function (t) { return '<button class="chip sm' + (t === title ? ' on' : '') + '" data-gtitle="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';

  // 9) historie cílů
  var past = goals.filter(function (g) { return g.status !== 'active'; }).sort(function (a, b) { return (b.doneAt || b.endedAt || '') < (a.doneAt || a.endedAt || '') ? -1 : 1; });
  if (past.length) {
    h += '<div class="card"><div class="rh"><span>📚 Historie cílů</span><span class="mut">' + A.goalsDone + ' splněno</span></div>' +
      past.map(function (g) {
        var ic = g.status === 'done' ? '✅' : g.status === 'given' ? '🏳️' : '❌';
        return '<div class="it"><div>' + ic + ' <b>' + esc(g.title) + '</b> ' + starsHtml(g.stars || 1) + '<div class="mut">' + kLbl(g.start) + ' – ' + kLbl(g.end, true) +
          (g.status === 'done' ? ' · +' + fmtN(g.xp) + ' ⚡' + (g.relic ? ' · ' + relicName(g.relic) : '') : '') + '</div></div></div>';
      }).join('') + '</div>';
  }
  h += '<div class="mut" style="margin:6px 0 24px">⚡ energie: 1 opakování = ' + ENERGY.rep + ', 1 s výdrže = ' + ENERGY.sec + ', 100 kroků = ' + ENERGY.steps100 + ', 1 km běhu = ' + ENERGY.km + ', workout = ' + ENERGY.workout + ', vážení = ' + ENERGY.weighIn + '.</div>';

  $('v-gm').innerHTML = h;
  drawTotals(A);
  showUnlocks(A, true);
}
function relicName(id) { var r = allRelics().filter(function (x) { return x.id === id; })[0]; return r ? r.icon + ' ' + r.name : ''; }

function goalCardHtml(g, A) {
  var R = evalGoal(g, A), T = GOAL_TYPES[g.type] || {};
  var left = kDay(g.end) - kDay(A.today);
  var h = '<div class="gcard"><div class="rh"><span>' + (T.icon || '🎯') + ' ' + esc(g.title) + '</span>' + starsHtml(g.stars || 1) + '</div>' +
    (g.story ? '<div class="gstory">' + esc(g.story) + '</div>' : '') +
    bar(R.pct) + '<div class="mut">' + esc(R.txt) + ' · ' + (left > 0 ? 'zbývá ' + pl(left + 1, 'den', 'dny', 'dní') : left === 0 ? 'poslední den!' : 'vyhodnocuji') + ' · +' + fmtN(g.xp) + ' ⚡</div>';
  if (R.next) h += '<div class="ln">👉 ' + esc(R.next) + '</div>';
  if (R.strip.length && R.strip.length <= 35) {
    h += '<div class="strip">' + R.strip.map(function (s) {
      var c = { ok: '✓', saved: '🧿', miss: '✕', today: '•', late: '•', future: '' }[s.st];
      return '<span class="sd ' + s.st + '" title="' + s.k + '">' + c + '</span>';
    }).join('') + '</div>';
  }
  return h + '<div style="text-align:right"><button class="back" data-ggive="' + esc(g.id) + '" style="font-size:13px;color:var(--mut)">Vzdát</button></div></div>';
}

function totalsHtml(A) {
  var t7 = {}, td = {};
  lastKeys(A, 7).forEach(function (k) { var d = A.days[k]; if (d) for (var e in d.ex) { var v = isTimedEx(e) ? d.ex[e][2] : d.ex[e][0]; t7[e] = (t7[e] || 0) + v; if (k === A.today) td[e] = (td[e] || 0) + v; } });
  var exs = Object.keys(t7).sort(function (a, b) { return t7[b] - t7[a]; });
  if (!exs.length) return '<div class="mut">Za posledních 7 dní zatím nic.</div>';
  return '<table><tr><th>Cvik</th><th>Dnes</th><th>7 dní</th><th>Celkem</th></tr>' + exs.map(function (e) {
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
  drawBars('g-tot', labels, vals, 'opak.', 0);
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
  if (u.kind === 'level') return '⬆️ <b>Úroveň ' + u.lvl + '</b>';
  if (u.kind === 'badge') return u.b.icon + ' Odznak <b>' + esc(u.b.name) + '</b>' + (u.b.title ? ' · titul „' + esc(u.b.title) + '“' : '');
  if (u.kind === 'chapter') return u.c.c.icon + ' Kapitola <b>' + esc(u.c.c.name) + '</b> <button class="chip sm" data-chap="' + u.c.id + '">📖 Číst</button>';
  if (u.kind === 'relic') return '🏺 Relikvie <b>' + esc(relicName(u.id)) + '</b>';
  if (u.kind === 'find') { var f = FINDS.filter(function (x) { return x.id === u.id; })[0]; return f ? f.icon + ' Nález <b>' + esc(f.name) + '</b>' : ''; }
  if (u.kind === 'theme') return '🎨 Téma <b>' + esc(u.t.name) + '</b>';
  if (u.kind === 'goal') return '🎯 Cíl splněn: <b>' + esc(u.g.title) + '</b> · +' + fmtN(u.g.xp) + ' ⚡';
  return '';
}
function showUnlocks(A, modal) {
  var now = unlockedNow(A), seen = seenSet();
  if (!seen) { // první otevření Výzev: shrnutí dosavadní historie
    if (!modal) { setTabDot(true); return; }
    store('seen', JSON.stringify(now.map(function (u) { return u.key; })));
    var L = levelInfo(A.energy);
    if (modal) {
      openModal('<h2>🏔️ Vítej ve Výzvách!</h2><div class="ln">Za dosavadní pohyb sis už vysloužil:</div>' +
        '<div class="ln">⬆️ <b>Úroveň ' + L.lvl + '</b> – ' + esc(L.title) + '</div>' +
        '<div class="ln">⚡ <b>' + fmtN(A.energy) + '</b> energie = ' + fmtN(A.expKm, 1) + ' km výpravy</div>' +
        '<div class="ln">🏅 <b>' + now.filter(function (u) { return u.kind === 'badge'; }).length + '</b> odznaků · 🎒 <b>' + A.findsCount + '</b> nálezů</div>' +
        '<div class="ln">📖 <b>' + now.filter(function (u) { return u.kind === 'chapter'; }).length + '</b> kapitol příběhu</div>' +
        '<div class="mut" style="margin-top:8px">Začni prologem – Vojtěch už čeká.</div>' +
        '<div class="mbtns"><button class="save" data-chap="a1:0">📖 Číst prolog</button><button class="btn2" data-close="1">Později</button></div>');
      confetti();
    }
    return;
  }
  var fresh = now.filter(function (u) { return seen.indexOf(u.key) < 0; });
  if (!fresh.length) { setTabDot(false); return; }
  if (!modal) { setTabDot(true); return; }
  store('seen', JSON.stringify(seen.concat(fresh.map(function (u) { return u.key; }))));
  setTabDot(false);
  var lv = fresh.filter(function (u) { return u.kind === 'level'; }).pop();
  openModal('<h2>' + (lv ? '⬆️ Úroveň ' + lv.lvl + '!' : '✨ Nové odměny') + '</h2>' +
    fresh.filter(function (u) { return u.kind !== 'level' || u === lv; }).slice(0, 20).map(function (u) { return '<div class="ln">' + unlockLine(u) + '</div>'; }).join('') +
    '<div class="mbtns"><button class="save" data-close="1">Paráda</button></div>');
  confetti();
}
function setTabDot(on) { var b = document.querySelector('[data-tab="gm"]'); if (b) b.classList.toggle('dot', !!on); }
/* volá se po uložení setu nebo denního záznamu (mimo záložku Výzvy) */
function gameAfterSave() {
  if (!ST || !ST.act) return;
  setTimeout(function () {
    var A = buildAgg(), q = dailyQuest(A);
    if (q && !q.done && q.v >= q.target) { checkQuest(A); toast('📜 Denní výzva splněna! +' + ENERGY.quest + ' ⚡'); }
    var before = gameGoals().filter(function (g) { return g.status === 'active'; }).length;
    checkGoals(A);
    var after = gameGoals().filter(function (g) { return g.status === 'active'; }).length;
    if (after < before) toast('🎯 Cíl vyhodnocen – mrkni do Výzev!');
    showUnlocks(buildAgg(), false);
  }, 50);
}

/* ---------- modální okna ---------- */
function openChapter(id) {
  var c = allChapters().filter(function (x) { return x.id === id; })[0];
  if (!c) return;
  var all = allChapters(), i = all.indexOf(c), nx = all[i + 1], A = buildAgg();
  openModal('<div class="mut">' + esc(c.act.name) + ' · ' + fmtN(c.km) + '. km</div><h2>' + c.c.icon + ' ' + esc(c.c.name) + '</h2><div class="story">' + esc(c.c.text) + '</div>' +
    '<div class="mbtns">' + (nx && A.expKm >= nx.km ? '<button class="save" data-chap="' + nx.id + '">Další kapitola ›</button>' : '') +
    '<button class="btn2" data-close="1">Zavřít</button></div>' + (nx && A.expKm < nx.km ? '<div class="mut" style="margin-top:10px;text-align:center">Další kapitola za ' + fmtN(nx.km - A.expKm, 1) + ' km cesty</div>' : ''));
}
function openBadge(id) {
  var x = badgeList(buildAgg()).filter(function (y) { return y.b.id === id; })[0]; if (!x) return;
  var hid = x.b.hidden && !x.got;
  openModal('<h2>' + (hid ? '❓ Skrytý odznak' : x.b.icon + ' ' + esc(x.b.name)) + '</h2><div class="ln">' + (hid ? 'Zjisti sám, co ho odemkne. 😉' : esc(x.b.desc)) + '</div>' +
    (!hid && x.r && x.r.n ? bar(x.prog) + '<div class="mut">' + fmtN(Math.min(x.r.v, x.r.n), x.r.v % 1 ? 1 : 0) + ' / ' + fmtN(x.r.n, x.r.n % 1 ? 1 : 0) + '</div>' : '') +
    (x.b.title && !hid ? '<div class="mut" style="margin-top:6px">Odemkne titul „' + esc(x.b.title) + '“</div>' : '') +
    '<div class="mbtns"><button class="btn2" data-close="1">Zavřít</button></div>');
}
function openLore(item, kind) {
  var rar = kind === 'relic' ? RARITY[item.r] : null;
  openModal('<h2>' + item.icon + ' ' + esc(item.name) + '</h2>' + (rar ? '<div style="color:' + rar.color + ';font-weight:600">' + rar.name + ' relikvie</div>' : '') +
    '<div class="story">' + esc(item.lore) + '</div><div class="mbtns"><button class="btn2" data-close="1">Zavřít</button></div>');
}

/* nový cíl: 1) typ 2) parametry s živým výpočtem odměny */
function openGoalTypes() {
  var cats = {};
  Object.keys(GOAL_TYPES).forEach(function (id) { var t = GOAL_TYPES[id]; (cats[t.cat] = cats[t.cat] || []).push(id); });
  openModal('<h2>🎯 Nový cíl</h2>' + Object.keys(cats).map(function (c) {
    return '<div class="mut" style="margin:10px 0 6px">' + esc(c) + '</div>' + cats[c].map(function (id) {
      var t = GOAL_TYPES[id];
      return '<button class="gtype" data-gtype="' + id + '"><span class="bi">' + t.icon + '</span><span><b>' + esc(t.name) + '</b><br><span class="mut">' + esc(t.desc) + '</span></span></button>';
    }).join('');
  }).join('') + '<div class="mbtns"><button class="btn2" data-close="1">Zrušit</button></div>');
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
    if (!exs.length) { toast('Nejdřív zapiš aspoň jeden takový cvik', true); return; }
    p.ex = A.topEx14 && exs.indexOf(A.topEx14) > -1 ? A.topEx14 : exs[0];
  }
  GTAB.goalDraft = { type: type, p: p, len: 7, start: A.today };
  var h = '<h2>' + T.icon + ' ' + esc(T.name) + '</h2><div class="mut">' + esc(T.desc) + '</div>';
  T.fields.forEach(function (f) {
    if (f.t === 'ex') h += '<div class="fld"><span class="lbl">Cvik</span><select class="sel" id="gf_ex" style="max-width:200px">' + exs.map(function (e) { return '<option' + (e === p.ex ? ' selected' : '') + '>' + esc(e) + '</option>'; }).join('') + '</select></div>';
    else if (f.t === 'choice') h += '<div class="seg" id="gf_' + f.k + '">' + f.opts.map(function (o) { return '<button data-gchoice="' + f.k + ':' + o[0] + '" class="' + (o[0] === f.def ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    else if (f.t === 'pace') h += '<div class="fld"><span class="lbl">' + esc(f.label) + '</span><input class="big" id="gf_' + f.k + '" value="' + fmtPace(f.def) + '" inputmode="numeric" style="width:120px"></div>';
    else h += stepper('gf_' + f.k, f.def, f.step || 1, esc(f.label));
  });
  h += '<div class="mut" style="margin:10px 0 6px">Délka</div><div class="chips" style="flex-wrap:wrap">' + [3, 7, 14, 21, 30].map(function (d) {
    return '<button class="chip sm' + (d === 7 ? ' on' : '') + '" data-glen="' + d + '">' + pl(d, 'den', 'dny', 'dní') + '</button>';
  }).join('') + '</div><div class="chips" style="margin-top:6px"><button class="chip sm on" data-gstart="0">od dneška</button><button class="chip sm" data-gstart="1">od zítřka</button></div>' +
    '<div class="card" id="gPrev" style="margin:12px 0 0"></div>' +
    '<div class="mbtns"><button class="save" data-gcommit="1">🤝 Zavázat se</button><button class="btn2" data-close="1">Zrušit</button></div>';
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
  g.title = T.title(g.p);
  return g;
}
function goalPreview() {
  if (!$('gPrev')) return;
  var g = readGoalForm(), A = buildAgg(), T = GOAL_TYPES[g.type], r = goalReward(g, A);
  $('gPrev').innerHTML = '<b>' + esc(g.title) + '</b><div class="mut">' + kLbl(g.start) + ' – ' + kLbl(g.end, true) + '</div>' +
    '<div class="ln">' + starsHtml(r.stars) + ' · odměna <b>+' + fmtN(r.xp) + ' ⚡</b> + relikvie + 🧿 amulet</div>' +
    '<div class="mut">📊 ' + esc(r.base.txt) + '</div>' + (T.kind === 'each' ? '<div class="mut">Zmeškaný den = nesplněno (pokud nemáš amulet).</div>' : '');
}
function commitGoal(g, extra) {
  var A = buildAgg(), r = goalReward(g, A);
  g.xp = extra && extra.xp ? extra.xp : r.xp; g.stars = extra && extra.stars ? extra.stars : r.stars;
  if (extra && extra.story) g.story = extra.story;
  saveChallenge(g);
}

/* ---------- spolupráce s Claudem ---------- */
function exportForClaude() {
  var A = buildAgg(), L = levelInfo(A.energy), lines = [];
  lines.push('FITNESS STATISTIKY pro návrh cílů – ' + kLbl(A.today, true));
  lines.push('Úroveň ' + L.lvl + ' (' + L.title + '), energie ' + fmtN(A.energy) + ', série ' + A.streak + ' dní (nejdelší ' + A.bestStreak + '), amulety ' + Math.max(0, A.amulets));
  lines.push('', 'CVIKY – posledních 28 dní (opakování vč. rozcviček / aktivní dny / průměr na aktivní den / max v setu / max váha / max výdrž):');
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
  lines.push('', 'Aktivní cíle: ' + (gameGoals().filter(function (g) { return g.status === 'active'; }).map(function (g) { return g.title + ' (do ' + g.end + ')'; }).join('; ') || 'žádné'));
  var hist = gameGoals().filter(function (g) { return g.status !== 'active'; });
  lines.push('Historie: splněno ' + hist.filter(function (g) { return g.status === 'done'; }).length + ', nesplněno ' + hist.filter(function (g) { return g.status === 'failed'; }).length + ', vzdáno ' + hist.filter(function (g) { return g.status === 'given'; }).length);
  lines.push('', 'Odemčené kapitoly výpravy: ' + allChapters().filter(function (c) { return A.expKm >= c.km; }).length + ' / ' + allChapters().length + ' (' + fmtN(A.expKm, 1) + ' km)');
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
    g.title = x.title || GOAL_TYPES[x.type].title(g.p);
    commitGoal(g, x); added.push(g.title);
  });
  if ((pk.acts && pk.acts.length) || (pk.relics && pk.relics.length)) {
    var p = JSON.parse(JSON.stringify(gameProfile())), c = (p.content = p.content || {});
    c.acts = (c.acts || []).filter(function (a) { return !(pk.acts || []).some(function (n) { return n.id === a.id; }); }).concat(pk.acts || []);
    c.relics = (c.relics || []).filter(function (r) { return !(pk.relics || []).some(function (n) { return n.id === r.id; }); }).concat(pk.relics || []);
    saveGameProfile(p);
    if (pk.acts && pk.acts.length) added.push('📖 ' + pk.acts.length + ' nový akt příběhu');
    if (pk.relics && pk.relics.length) added.push('🏺 ' + pk.relics.length + ' nových relikvií');
  }
  return added;
}

/* ---------- ovládání záložky Výzvy ---------- */
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('button');
  if (!b) return;
  var d = b.dataset;
  if (d.chap) { openChapter(d.chap); return; }
  if (d.badge) { openBadge(d.badge); return; }
  if (d.relic) { openLore(allRelics().filter(function (r) { return r.id === d.relic; })[0], 'relic'); return; }
  if (d.find) { openLore(FINDS.filter(function (f) { return f.id === d.find; })[0], 'find'); return; }
  if (d.gnew) { openGoalTypes(); return; }
  if (d.gtype) { openGoalForm(d.gtype); return; }
  if (d.glen) { GTAB.goalDraft.len = +d.glen; b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gstart) { GTAB.goalDraft.start = addDays(keyOf(new Date()), +d.gstart); b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gchoice) { var kv = d.gchoice.split(':'); GTAB.goalDraft.p[kv[0]] = kv[1]; b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); goalPreview(); return; }
  if (d.gcommit) {
    var g = readGoalForm();
    if (!confirm('Zavázat se k cíli „' + g.title + '“?\n\nPo potvrzení už ho nepůjde změnit – jen splnit, nebo vzdát.')) return;
    commitGoal(g); closeModal(); toast('🤝 Závazek přijat'); renderGame(); return;
  }
  if (d.ggive) {
    var gg = gameGoals().filter(function (x) { return x.id === d.ggive; })[0];
    if (gg && confirm('Opravdu vzdát cíl „' + gg.title + '“? Zůstane v historii jako vzdaný.')) { gg.status = 'given'; gg.endedAt = keyOf(new Date()); saveChallenge(gg); renderGame(); }
    return;
  }
  if (d.gexport) {
    var txt = exportForClaude();
    openModal('<h2>📋 Statistiky pro Clauda</h2><div class="mut">Zkopíruj text, pošli ho Claudovi a požádej o návrh cílů. Dostaneš kód k importu.</div>' +
      '<textarea id="gExp" class="noteIn" style="height:220px;font-size:12px" readonly>' + esc(txt) + '</textarea>' +
      '<div class="mbtns"><button class="save" data-gcopy="1">Kopírovat</button><button class="btn2" data-close="1">Zavřít</button></div>');
    return;
  }
  if (d.gcopy) {
    var t = $('gExp').value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Zkopírováno ✔'); }, function () { $('gExp').select(); document.execCommand('copy'); toast('Zkopírováno ✔'); });
    return;
  }
  if (d.gimport) {
    openModal('<h2>⬇ Import od Clauda</h2><div class="mut">Vlož kód, který ti poslal Claude (začíná FIT1:).</div><textarea id="gImp" class="noteIn" style="height:140px;font-size:12px" placeholder="FIT1:…"></textarea>' +
      '<div class="mbtns"><button class="save" data-gimpgo="1">Načíst</button><button class="btn2" data-close="1">Zrušit</button></div>');
    return;
  }
  if (d.gimpgo) {
    var pk;
    try { pk = decodeImport($('gImp').value); } catch (e) { toast('Kód se nepodařilo přečíst', true); return; }
    var gl = (pk.goals || []).filter(function (x) { return GOAL_TYPES[x.type]; });
    GTAB.pkg = pk;
    openModal('<h2>⬇ Co přijde</h2>' + gl.map(function (x) {
      var T = GOAL_TYPES[x.type];
      return '<div class="gcard"><b>' + T.icon + ' ' + esc(x.title || T.title(x.p || {})) + '</b><div class="mut">' + pl(x.days || 7, 'den', 'dny', 'dní') + '</div>' + (x.story ? '<div class="gstory">' + esc(x.story) + '</div>' : '') + '</div>';
    }).join('') + ((pk.acts || []).length ? '<div class="ln">📖 Nový obsah příběhu: ' + pk.acts.map(function (a) { return esc(a.name); }).join(', ') + '</div>' : '') +
      ((pk.relics || []).length ? '<div class="ln">🏺 Nové relikvie: ' + pk.relics.length + '</div>' : '') +
      '<div class="mbtns"><button class="save" data-gimpok="1">🤝 Přijmout' + (gl.length ? ' a zavázat se' : '') + '</button><button class="btn2" data-close="1">Zrušit</button></div>');
    return;
  }
  if (d.gimpok) { var added = importPackage(GTAB.pkg); closeModal(); toast('Přidáno: ' + added.length); renderGame(); return; }
  if (d.theme) { var p = JSON.parse(JSON.stringify(gameProfile())); p.theme = d.theme; saveGameProfile(p); applyTheme(); renderGame(); return; }
  if (d.gtitle) { var p2 = JSON.parse(JSON.stringify(gameProfile())); p2.title = d.gtitle; saveGameProfile(p2); renderGame(); return; }
});
document.addEventListener('input', function (ev) { if (ev.target.id && ev.target.id.indexOf('gf_') === 0) goalPreview(); });
document.addEventListener('change', function (ev) { if (ev.target.id === 'gf_ex') goalPreview(); });
document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-st]'); if (b && b.dataset.st.indexOf('gf_') === 0) setTimeout(goalPreview, 0); });
