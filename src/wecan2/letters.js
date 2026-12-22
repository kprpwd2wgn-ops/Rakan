/* How the words of the second part are said, letter team by letter team, for the word card: where the general rules of
   PH.analyze (the reading program's) are not exact for a word. «X~word» the letters X sound as in word, «X~:A» as the name of
   the letter A, «X~ش» as an Arabic letter, «X!» silent, «X?» said very lightly, «=text» how the whole word is said. */
const SAYS = {
  the: 'th~ذ e?', a: 'a?', what: 'wh~و a~cup', you: 'ou~moon', do: 'o~moon', to: 'o~moon', two: 'w! o~moon', who: 'w! o~moon', great: 'ea~:A', they: 'th~ذ ey~:A',
  watch: 'a~hot tch~ch', watched: 'a~hot tch~ch ed~t', friend: 'i! e~bed', friends: 'i! e~bed', because: 'au~cup s~ز', was: 'a~cup s~ز', many: 'a~bed y~:E', any: 'a~bed y~:E', of: 'f~v', four: 'our~fork',
  one: '=wun', won: 'o~cup', some: 'o~cup e!', come: 'o~cup e!', comes: 'o~cup e!', done: 'o~cup e!', month: 'o~cup th~ث', months: 'o~cup th~ث', front: 'o~cup', mother: 'o~cup th~ذ er~bird', brother: 'o~cup th~ذ er~bird',
  other: 'o~cup th~ذ er~bird', nothing: 'o~cup th~ث ng~ring', something: 'o~cup e! th~ث ng~ring', sometimes: 'o~cup i~:I', money: 'o~cup ey~:E', honey: 'o~cup ey~:E', monkey: 'o~cup ey~:E', have: 'e!', give: 'e!', gives: 'e!', live: 'e!', lives: 'e!',
  sugar: 's~ش ar~bird', sure: 's~ش', there: 'th~ذ ere~chair', where: 'wh~و ere~chair', "there's": 'th~ذ ere~chair', "where's": 'wh~و ere~chair', here: 'ere~hear', "here's": 'ere~hear', are: '=ar', would: 'ou~book l!', should: 'sh~ش ou~book l!',
  want: 'a~hot', wants: 'a~hot', water: 'a~saw er~bird', minute: 'u?', minutes: 'u?', words: 'or~bird', work: 'or~bird', works: 'or~bird', world: 'or~bird', shoe: 'sh~ش oe~moon', shoes: 'sh~ش oe~moon', buy: 'u! y~:I', were: 'ere~bird',
  beautiful: 'eau~:U', lose: 'o~moon s~ز', moves: 'o~moon e!', bear: 'ear~chair', wear: 'ear~chair', wears: 'ear~chair', bare: 'are~chair', poor: 'oor~fork', put: 'u~book', laugh: 'au~cat gh~ف', laughing: 'au~cat gh~ف ng~ring',
  enough: 'ou~cup gh~ف', tough: 'ou~cup gh~ف', your: 'our~fork', yours: 'our~fork', father: 'a~car th~ذ er~bird', school: 'ch~ك oo~moon', again: 'ai~bed', against: 'ai~bed', does: 'oe~cup s~ز', goes: 'oe~:O',
  mr: '=mister', mrs: '=missiz', listen: 't!', eight: 'eigh~:A', floor: 'oor~fork', floors: 'oor~fork', door: 'oor~fork', early: 'ear~bird y~:E', learn: 'ear~bird', learned: 'ear~bird ed~d', learning: 'ear~bird ng~ring',
  people: 'eo~:E le?', whole: 'w! o~:O e!', only: 'o~:O y~:E', warm: 'ar~fork', warning: 'ar~fork ng~ring', police: 'i~:E ce~س', says: 'ay~bed s~ز', break: 'ea~:A', breaks: 'ea~:A', heart: 'ear~car', head: 'ea~bed', read: 'ea~:E',
  trampoline: 'i~:E e!', hours: 'h! our~flower', regular: 'ar~bird', irregular: 'ar~bird', mustard: 'ar~bird', cupboard: 'p! oar~bird', snowboard: 'ow~:O oar~fork', snowboards: 'ow~:O oar~fork', snowboarding: 'ow~:O oar~fork ng~ring',
  skateboard: 'a~:A e! oar~fork', skateboards: 'a~:A e! oar~fork', board: 'oar~fork', boards: 'oar~fork', played: 'ay~:A ed~d', studied: 'ie~:E', tried: 'ie~:I', studies: 'ie~:E', scary: 'ar~chair y~:E', scared: 'are~chair', carrots: 'arr~chair',
  colors: 'o~cup or~bird', color: 'o~cup or~bird', colored: 'o~cup or~bird ed~d', doctor: 'or~bird', elevator: 'a~:A or~bird', projector: 'or~bird', projectors: 'or~bird', favorite: 'a~:A o!', history: 'o? y~:E', uniform: 'u~:U or~fork',
  course: 'our~fork', fourth: 'our~fork th~ث', soup: 'ou~moon', youth: 'ou~moon th~ث', restaurant: 'au?', captain: 'ai?', straight: 'aigh~:A', away: 'ay~:A', homework: 'o~:O e! or~bird', doing: 'o~moon ng~ring', going: 'o~:O ng~ring',
  their: 'th~ذ eir~chair', theirs: 'th~ذ eir~chair', headache: 'ea~bed a~:A ch~ك', toothache: 'oo~moon th~ث a~:A ch~ك', stomachache: 'o~cup ch~ك a~:A', earache: 'ear~hear a~:A ch~ك', ache: 'a~:A ch~ك e!', bought: 'ough~saw', caught: 'augh~saw',
  special: 'ci~ش', social: 'ci~ش', science: 'sc~س i~:I', traditional: 'tion~shun', congratulations: 'tion~shun', questions: 'qu~kw tion~chun', actions: 'tion~shun', usually: 'u~:U s~vision y~:E', vision: 'sion~zhun',
  mosque: 'que~ك', mosques: 'que~ك', answers: 'w! er~bird', answered: 'w! er~bird ed~d', wednesday: 'd! =wenz·day', vegetables: 'g~j =vej·ta·bles', chocolate: 'ch~ch o! =choc·lit', chocolates: 'ch~ch o! =choc·lits', every: 'e! =ev·ree', everyone: 'e! one~one',
  everywhere: 'e! wh~و ere~chair', interesting: 'e! ng~ring', business: 'u~sit i! =biz·nis', businesses: 'u~sit i! =biz·nis·iz', orange: 'or~fork g~j', oranges: 'or~fork g~j', beige: 'ei~:A g~vision', august: 'au~saw', autumn: 'au~saw n!',
  tissue: 'ss~ش ue~moon', onions: 'o~cup ni~ny', clothes: 'o~:O th?', clothing: 'o~:O th~ذ ng~ring', with: 'th~ذ', without: 'th~ذ ou~house', this: 'th~ذ', that: 'th~ذ', "that's": 'th~ذ', these: 'th~ذ e~:E', them: 'th~ذ', then: 'th~ذ', than: 'th~ذ', "they're": 'th~ذ ey~chair',
  thermos: 'th~ث er~bird', pictures: 'ture~cher', wolf: 'o~book', barbecue: 'ar~car ue~:U', barbecues: 'ar~car ue~:U', rhymes: 'h! y~:I', museum: 'u~:U e~:E', sauce: 'au~saw c~س', juice: 'ui~moon c~س', fleece: 'ee~:E c~س', necessary: 'c~س ar~chair y~:E',
  strange: 'a~:A g~j', change: 'ch~ch a~:A g~j', dangerous: 'a~:A g~j ous~us', language: 'g~j', huge: 'u~:U g~j', large: 'ar~car g~j', lounge: 'ou~house g~j', magazines: 'i~:E e!', tastes: 'a~:A e!', staples: 'a~:A', stapler: 'a~:A er~bird', staplers: 'a~:A er~bird',
  bakery: 'a~:A y~:E', stationery: 'tion~shun er~chair y~:E', library: 'i~:I ar~chair y~:E', documentary: 'y~:E', january: 'ar~chair y~:E', february: 'ar~chair y~:E', supermarket: 'er~bird ar~car', knife: 'k! i~:I e!', keys: 'ey~:E', climb: 'i~:I b!', climbing: 'i~:I b! ng~ring',
  sign: 'i~:I g!', signs: 'i~:I g!', signal: 'g~go', ski: 'i~:E', skis: 'i~:E', skiing: 'i~:E ng~ring', i: 'I~:I', "i'm": "I'm~time", "don't": "o~:O", hello: 'o~:O', open: 'o~:O', over: 'o~:O er~bird', moment: 'o~:O', holy: 'o~:O y~:E', golden: 'o~:O', most: 'o~:O', post: 'o~:O', postcard: 'o~:O ar~car',
  photo: 'ph~ف o~:O', trophy: 'o~:O ph~ف y~:E', lotion: 'o~:O tion~shun', station: 'a~:A tion~shun', nation: 'a~:A tion~shun', vacation: 'a~:A tion~shun', operation: 'a~:A tion~shun', education: 'a~:A tion~shun', population: 'a~:A tion~shun', newspaper: 'ew~moon a~:A er~bird', table: 'a~:A le?', bicycle: 'i~:I c~س cle?', bicycles: 'i~:I c~س',
  famous: 'a~:A ous~us', body: 'y~:E', pie: 'ie~:I', tie: 'ie~:I', ears: 'ear~hear', silent: 'i~:I', silently: 'i~:I y~:E', tired: 'ire~fire', square: 'qu~kw are~chair', pencil: 'c~س', pencils: 'c~س', office: 'ce~س', practice: 'ce~س', practiced: 'c~س ed~t', opposite: 's~ز', visit: 's~ز', easy: 'ea~:E s~ز y~:E', desert: 's~ز er~bird', dessert: 'ss~ز er~bird', desserts: 'ss~ز er~bird',
  lettuce: 'u? ce~س', excuse: 'u~:U s~ز', use: 'u~:U s~ز', using: 'u~:U s~ز ng~ring', noise: 'oi~boy s~ز', please: 'ea~:E s~ز', rose: 'o~:O s~ز', nose: 'o~:O s~ز', close: 'o~:O s~ز', cheese: 'ch~ch ee~:E s~ز', turkey: 'ur~bird ey~:E', donkey: 'o~hot ey~:E', blessed: '=bles·sed',
};
/* the usual sound of a letter team, and the words of the book where it is another one */
const LIKE = {
  oo: ['moon', { book: 'cook cooks cooked cooking workbook football good good-bye goodbye book books wool look bookstore hood took', cup: 'blood' }],
  ow: ['cow', { ':O': 'know yellow snow rainbow bow window windows crow own follow followed follows show shows showing slow' }],
  ea: [':E', { bed: 'breakfast bread healthy wealthy health sweater' }],
  ear: ['hear', {}], ou: ['house', {}], th: ['ث', {}],
};
// the syllables of the long words (the others are cut by PH.chunks)
const CUT = {}; ('week·end o·ver bor·ing tram·po·line prac·tice prac·ticed a·bout scar·y o·kay com·pu·ter stud·y stud·ied fan·tas·tic break·fast work·book doc·u·men·ta·ry Eng·lish reg·u·lar out·side lit·tle ev·ery yes·ter·day foot·ball ' +
  'bas·ket·ball skat·ing din·ner be·cause hun·gry mess·y man·y piz·za to·ma·toes flow·er pep·pers mush·rooms an·y sug·ar ap·ples ba·nan·as or·ange kitch·en bot·tle choc·o·lates morn·ing ap·ple men·u res·tau·rant ap·pe·tiz·ers sal·ad hon·ey ' +
  "spa·ghet·ti sea·food des·serts to·day's spe·cial tur·key may·on·naise wait·er wait·ress mo·ment min·ute o·val some·times u·su·al·ly gold·en a·round yel·low ac·tions loud·er shop·ping san·dals man·gos grape·fruit or·an·ges snow·boards juic·y " +
  'snow·board mag·a·zines veg·e·ta·bles sand·wich·es bur·gers phon·ics vow·els hap·pened ta·ble ten·nis cap·tain rock·et rain·bow op·er·a·tion el·e·va·tor con·grat·u·la·tions sor·ry beau·ti·ful shoot·ing bal·loons glid·er cook·ing snow·board·ing ' +
  'vol·ley·ball gal·ler·y fes·ti·val Aus·tra·lia fin·ger to·day Ju·ly hap·py ir·reg·u·lar glass·es wor·ried ex·cit·ed lead·er un·cle broth·er tro·phy sis·ter win·dow grand·pa sev·en col·ors win·dows cup·board gro·cer\'s emp·ty some·thing noth·ing ' +
  'hold·ing hap·pens chick·en but·ter mac·a·ro·ni on·ions po·ta·toes car·rots ketch·up mus·tard kab·sa in·ter·est·ing fun·ny eas·y dif·fi·cult ex·cit·ing pho·to el·e·phant e·nough sto·ry re·al·ly en·joy ad·ven·ture fa·ther par·ents af·ter bur·ger ' +
  'prom·ised a·gain writ·ing mean·ings Au·gust mon·ey au·tumn sea·son chil·dren high·way mon·key don·key Tues·day po·lite el·e·men·ta·ry stu·dents u·ni·form in·tro·duce teach·er li·brar·y fa·vor·ite sub·ject class·room cloth·ing jack·ets trou·sers ' +
  'per·son teach·es pres·ent cit·y sub·jects so·cial sci·ence stud·ies lan·guage his·to·ry sec·ond Ar·a·bic fam·i·ly col·ored cray·ons be·fore Oc·to·ber ev·ery·where fol·low a·gainst fol·lowed fol·lows an·i·mal moth·er clear·ly lis·ten prob·lem for·get home·work ' +
  'pic·tures ver·y re·mem·ber post·er oc·to·pus skate·board squeez·ing mak·ing div·ing dan·ger·ous scu·ba nev·er class·rooms work·shop prin·ci·pal\'s of·fice teach·ers\' com·pu·ters pro·jec·tors in·ter·ac·tive us·ing prin·ci·pal pro·jec·tor ques·tions ' +
  'straw·ber·ry tur·tle pur·ple cir·cle doc·tor ham·ster vow·el health·y ear·ly wa·ter ex·er·cise so·da al·ways show·er so-so can·dy bub·bles oth·er eas·i·ly an·swers col·or peo·ple greet·ing wealth·y grum·py sleep·y mat·ter head·ache tooth·ache ' +
  'stom·ach·ache ear·ache him·self den·tist hos·pi·tal an·swered a·way on·ly flow·ers jack·et sweat·er car·di·gan good-bye but·tons cher·ry whis·tle whis·ker ther·mos let·ters sta·tion su·per·mar·ket con·ven·ience ex·cuse cor·ner min·utes show·ing walk·ing ' +
  'sig·nal be·hind op·po·site wel·come near·est teach·ers grad·ers bak·er·y sta·tion·er·y book·store cof·fee butch·er sta·pler sta·ples news·pa·per grand·ma pen·cils pen·cil choc·o·late sta·plers hous·es let·ter sil·ver liv·ing bed·rooms bed·room ev·ery·one ' +
  'with·out bod·y bar·be·cue tis·sue bar·be·cues gar·den park·ing skate·boards bi·cy·cles shout·ing warn·ing lit·ter eat·ing drink·ing en·trance ex·it po·lice pub·lic blan·ket croc·o·dile cray·on plan·et pro·pel·ler con·so·nant va·ca·tion air·port sight·see·ing ' +
  'see·ing ski·ing six·teen sail·ing fif·teen camp·ing fish·ing tow·er king·dom Lon·don at·ten·dant cus·tom·er eve·ning co·la noo·dles vis·it cam·el rac·es chil·dren\'s climb·ing re·serve tra·di·tion·al trav·el fa·mous mu·se·um a·long tur·tles rid·ing grand·ma\'s ' +
  'o·pen hel·lo good·bye vi·sion bless·ed ho·ly fu·ture na·tion ed·u·ca·tion pop·u·la·tion busi·ness·es busi·ness thirst·y pan·da nic·er laugh·ing shin·ing si·lent·ly Sun·day Mon·day Wednes·day Thurs·day Fri·day Sat·ur·day Jan·u·ar·y Feb·ru·ar·y A·pril ' +
  'Sep·tem·ber No·vem·ber De·cem·ber pro·nouns small·er hol·i·day post·card e·mail hav·ing learn·ing des·ert a·maz·ing des·sert be·gin·ning bub·ble nee·dle lo·tion pic·ture let·tuce nec·es·sar·y bi·cy·cle si·lent end·ings ri·yals may·be go·ing do·ing Ber·lin Dur·ban Mak·kah').split(' ').forEach(x => { CUT[x.replace(/·/g, '').toLowerCase()] = x.split('·'); });
{ const cut = PH.chunks; PH.chunks = w => CUT[String(w).toLowerCase()] || (String(w).length > 7 ? cut(w) : null); }
/* the letter teams of one word: [{t: letters, s, e: their place, y: like what}] */
const AR_L = { 'ش': 'الشين', 'ك': 'الكاف', 'ف': 'الفاء', 'ز': 'الزاي', 'س': 'السين', 'و': 'الواو', 'ث': 'الثاء، واللسان بين الأسنان', 'ذ': 'الذال، واللسان بين الأسنان' };
const enB = t => `<b class="en">${t}</b>`;
// a word is not explained by itself: its model word gives way to another with the same sound
const ALT = { cow: 'now', house: 'mouse', moon: 'soon', book: 'cook', saw: 'draw', boy: 'toy', bird: 'girl', fork: 'corn', car: 'star', chair: 'air', ring: 'sing', pink: 'think', ball: 'tall', hear: 'near', cup: 'sun', bed: 'ten', hot: 'dog', flower: 'our', won: 'fun', time: 'line', fire: 'tire' };
let NOW = '';
const likeAr = y0 => { const y = y0 === NOW && ALT[y0] ? ALT[y0] : y0; return AR_L[y] ? 'مثل ' + AR_L[y] : y[0] === ':' ? 'مثل اسم الحرف ' + enB(y.slice(1)) : /^(shun|chun|zhun|cher|kw|ny|us|v|j|t|d)$/.test(y) ? 'نسمعها ' + enB(y) : y === 'ch' ? 'مثل ' + enB('chair') : 'مثل ' + enB(y); };
function teams(word) {
  const w = word.toLowerCase(), own = SAYS[w]; NOW = w;
  if (!own) return null;
  const out = []; let at = 0;
  own.split(' ').forEach(x => {
    if (x[0] === '=') { out.push({ t: '🗣️', s: -1, a: 'نقولها ' + enB(x.slice(1)) }); return; }
    const m = x.match(/^([A-Za-z']+)([~!?])(.*)$/); if (!m) return;
    const s = w.indexOf(m[1].toLowerCase(), at); if (s < 0) return;
    at = s + m[1].length;
    out.push({ t: m[1], s, e: at, q: m[2] === '!', a: m[2] === '!' ? (m[1].length > 1 ? 'لا نسمعها' : 'حرف ساكت، لا نسمعه') : m[2] === '?' ? 'نقولها خفيفة جدًا' : likeAr(m[3]) });
  });
  return out;
}
{ // the colours of the letters follow the same table
  const an = PH.analyze;
  PH.analyze = raw => {
    const own = teams(raw); if (!own) return an(raw);
    return { w: raw.toLowerCase(), notes: [], heart: false, own, spans: own.filter(x => x.s >= 0).map((x, i) => ({ s: x.s, e: x.e, cat: x.q ? 'silent' : ['two', 'team', 'bossy', 'soft'][i % 4], silent: x.q })) };
  };
}
const likeOf = (team, word) => { const L = LIKE[team], w = word.toLowerCase(); for (const k in L[1]) if (L[1][k].split(' ').includes(w)) return k; return L[0]; };
