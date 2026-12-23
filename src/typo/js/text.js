/* Checks whole texts for Typo Hunters (needs think.js; runs in node too).
   TH.load(dict, sounds)   the word list: five lines, the words children write first (src/typo/dict.txt), and how they sound (sounds.txt)
   TH.sounds(word)         its letter teams with their sounds, 'd:D oor:AO+R'
   TH.suggest(word)        the likely right words for a wrong one
   TH.text(text)           free writing -> {issues: [{a, b, sp, kind, fix: [...], msg}], words, sents}
   TH.line(right, wrote)   a dictated sentence, word by word -> {items, ok, good, total} */
(function (root) {
'use strict';
const TH = root.TH, esc = TH.esc, uniq = a => [...new Set(a)];
const set = s => new Set(s.split(/\s+/).filter(Boolean));
let DICT = new Map(), KEYS = null, SND = new Map(), SIGN = {};
TH.load = (txt, snd) => {
  DICT = new Map(); KEYS = null; SND = new Map(); const rows = (snd || '').trim().split('\n'); (rows.shift() || '').split(' ').forEach(x => { SIGN[x.slice(-1)] = x.slice(0, -2); });
  txt.split('\n').forEach((l, t) => { let prev = ''; const ws = []; for (const x of l.split(' ')) { if (!x) continue; const m = /^(\d+)(.*)$/.exec(x), w = m ? prev.slice(0, +m[1]) + m[2] : x; DICT.set(w, t); ws.push(w); prev = w; } if (rows[t]) { const c = rows[t].split(' '); ws.sort().forEach((w, i) => { if (c[i] && c[i] !== '0') SND.set(w, c[i]); }); } });
};
TH.sounds = w => { const c = SND.get(w.toLowerCase()); if (!c) return TH.guess(w); let i = 0; return [...c.matchAll(/(\d?)(\D)/g)].map(m => { const n = +(m[1] || 1); i += n; return w.slice(i - n, i) + ':' + SIGN[m[2]]; }).join(' '); };
TH.known = w => DICT.has(w);
TH.usual = w => DICT.get(w) < 4;
TH.size = () => DICT.size;

const CAPS = set(`monday tuesday wednesday thursday friday saturday sunday january february april june july september october november december english arabic arab arabia saudi riyadh jeddah makkah mecca madinah medina abha dammam taif tabuk
 khobar alula egypt oman kuwait qatar doha bahrain dubai emirates jordan syria iraq yemen sudan morocco tunisia algeria palestine lebanon pakistan india china chinese japan japanese korea france french paris spain spanish italy italian rome germany german
 london england britain british america american canada australia africa asia europe turkish islam islamic muslim muslims allah quran ramadan eid muhammad mohammed mohammad mars jupiter saturn venus sara ryan ali omar lina ahmed ahmad khalid khaled fahad fahd
 saad sultan abdullah abdulaziz abdulrahman faisal nasser yousef yusuf youssef ibrahim hassan hussain hamad salem saleh majed turki bandar nawaf rakan salman nouf noura noor nora fatima aisha maryam mariam reem hessa hesa layla leila huda dana jana joud adam zaid ziad tariq badr rayan`);
const BOTH = set('march may august turkey nora sultan adam china dana jordan');       // names that are also words
const CONTR = { dont: "don't", cant: "can't", wont: "won't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", didnt: "didn't", doesnt: "doesn't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't", couldnt: "couldn't", shouldnt: "shouldn't", wouldnt: "wouldn't",
  im: "I'm", ive: "I've", youre: "you're", theyre: "they're", weve: "we've", youve: "you've", thats: "that's", whats: "what's", heres: "here's", theres: "there's", hes: "he's", shes: "she's", whos: "who's", lets: null };
const SHORT = set("don't can't won't isn't aren't wasn't weren't didn't doesn't hasn't haven't hadn't couldn't shouldn't wouldn't mustn't needn't i'm i've i'll i'd you're you've you'll you'd he's he'll he'd she's she'll she'd it's it'll we're we've we'll we'd they're they've they'll they'd that's what's who's where's here's there's let's how's when's o'clock");
const ODD = { goed: 'went', wented: 'went', eated: 'ate', ated: 'ate', runned: 'ran', buyed: 'bought', catched: 'caught', teached: 'taught', thinked: 'thought', bringed: 'brought', brang: 'brought', comed: 'came', writed: 'wrote', finded: 'found', maked: 'made', taked: 'took', tooked: 'took', gived: 'gave', swimmed: 'swam',
  drinked: 'drank', sleeped: 'slept', forgeted: 'forgot', choosed: 'chose', builded: 'built', holded: 'held', fighted: 'fought', sended: 'sent', spended: 'spent', sticked: 'stuck', stealed: 'stole', weared: 'wore', waked: 'woke', shaked: 'shook', digged: 'dug', hitted: 'hit', letted: 'let', readed: 'read', shutted: 'shut', lended: 'lent', bited: 'bit', understanded: 'understood', becomed: 'became', begined: 'began', layed: 'laid', payed: 'paid', breaked: 'broke', falled: 'fell', heared: 'heard', telled: 'told', sayed: 'said', haved: 'had', drawed: 'drew', flied: 'flew', growed: 'grew', knowed: 'knew', throwed: 'threw', winned: 'won', losed: 'lost', leaved: 'left', keeped: 'kept', feeled: 'felt', meeted: 'met', sitted: 'sat', standed: 'stood',
  speaked: 'spoke', drived: 'drove', rided: 'rode', hided: 'hid', costed: 'cost', cutted: 'cut', putted: 'put', hurted: 'hurt', childs: 'children', childrens: 'children', mans: 'men', womans: 'women', mens: 'men', womens: 'women', foots: 'feet', tooths: 'teeth', mouses: 'mice', sheeps: 'sheep', fishs: 'fish', peoples: 'people', gooder: 'better', goodest: 'best', badder: 'worse', baddest: 'worst', bestest: 'best', beautifuler: 'more beautiful', wanna: 'want to', gonna: 'going to' };
const PAST = { go: 'went', eat: 'ate', see: 'saw', come: 'came', take: 'took', make: 'made', give: 'gave', get: 'got', run: 'ran', swim: 'swam', drink: 'drank', write: 'wrote', buy: 'bought', think: 'thought', bring: 'brought', catch: 'caught', teach: 'taught', say: 'said', tell: 'told', find: 'found', have: 'had', do: 'did', sleep: 'slept', fall: 'fell',
  break: 'broke', know: 'knew', fly: 'flew', win: 'won', lose: 'lost', leave: 'left', feel: 'felt', meet: 'met', sit: 'sat', stand: 'stood', speak: 'spoke', drive: 'drove', ride: 'rode', hide: 'hid', wear: 'wore', draw: 'drew', grow: 'grew', throw: 'threw', send: 'sent', spend: 'spent', build: 'built', hear: 'heard', keep: 'kept', begin: 'began', choose: 'chose', forget: 'forgot' };
const BASE = Object.fromEntries(Object.entries(PAST).map(([b, p]) => [p, b]));
const VERBS = set(Object.keys(PAST).join(' ') + ' like play want live love need help walk work look jump try study watch wash cry carry start stop open close ask call learn use smile laugh cook clean paint visit wait enjoy talk listen climb kick push pull pick show follow finish brush');
const REG = set('like play want live love need help walk work look jump try study watch wash cry carry start stop open close ask call learn use smile laugh cook clean paint visit wait enjoy talk listen climb kick push pull pick show follow finish brush');
const s3 = v => ({ have: 'has', do: 'does', go: 'goes', be: 'is' })[v] || (/[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : v + 's');
const ed = v => PAST[v] || (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : /^(stop)$/.test(v) ? v + v.slice(-1) + 'ed' : v + 'ed');
const ONE = set('mom dad mum mother father brother sister friend teacher uncle aunt cousin grandma grandpa grandmother grandfather cat dog bird baby teacher boy girl man woman monkey elephant lion king robot dinosaur camel fish horse mouse');
const NOUN = set('cat dog bird book friend apple toy car game day week year month boy girl brother sister house egg banana cookie tree flower star hour minute story baby city box bus pen pencil chair table window door teacher student animal ball shirt shoe hand leg eye ear bag cup picture word question present lion monkey elephant cow horse sheep fish child man woman tooth foot mouse');
const MANY = { child: 'children', man: 'men', woman: 'women', tooth: 'teeth', foot: 'feet', mouse: 'mice', sheep: 'sheep', fish: 'fish' };
const plural = n => MANY[n] || (/[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : /(s|x|z|ch|sh)$/.test(n) ? n + 'es' : n + 's');
const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday', MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december';

/* a form the list does not have, made the right way from a word it has: wagged, foggier, sniffs */
const forms = b => {
  const y = /[^aeiou]y$/.test(b), e = /[^aeo]e$/.test(b) || /ue$/.test(b), one = /^[^aeiou]*[aeiou][bdfgklmnprtvz]$/.test(b), st = y ? b.slice(0, -1) + 'i' : e ? b.slice(0, -1) : one ? b + b.slice(-1) : b, ing = y ? b : st;
  return [s3(b), plural(b), st + 'ed', ing + 'ing', st + 'er', st + 'est', st + 'ers', (y ? b.slice(0, -1) + 'i' : /le$/.test(b) ? b.slice(0, -2) + 'l' : b) + 'ly', b + "'s", b + 'ful', b + 'less', (y ? b.slice(0, -1) + 'i' : b) + 'ness'];
};
const made = w => { for (let k = 1; k <= 5 && k < w.length - 2; k++) for (const add of ['', 'e', 'y']) { const b = w.slice(0, -k) + add; if (DICT.has(b) && b.length > 2 && (DICT.get(b) < 4 || /(?:ed|ing|s)$/.test(w)) && forms(b).includes(w)) return true; } return false; };
/* what children often write -> what they mean */
const KID = {}; ('abble apple,coler color,culer color,colr color,coulor color,siter sister,skule school,scole school,skole school,schol school,shcool school,haus house,dident didn\'t,didint didn\'t,dosent doesn\'t,doesent doesn\'t,dosnt doesn\'t,isent isn\'t,wasent wasn\'t,wouldent wouldn\'t,woudnt wouldn\'t,woulnt wouldn\'t,couldent couldn\'t,coudnt couldn\'t,cudnt couldn\'t,shouldent shouldn\'t,shoudnt shouldn\'t,hasent hasn\'t,havnt haven\'t,cannt can\'t,carnt can\'t,donot do not,' +
  'bcoz because,bcos because,bicos because,bicoz because,becoz because,becoze because,mosk mosque,moske mosque,sox socks,oshan ocean,cofe coffee,coffe coffee,cofi coffee,hors horse,cring crying,criing crying,probly probably,probaly probably,ners nurse,nerse nurse,fith fifth,shair chair,thru through,mite might,cood could,shood should,larf laugh,lafe laugh,reely really,siense science,sciense science,rember remember,remeber remember,thanx thanks,thankyou thank you,infront in front,eachother each other,atleast at least,ofcourse of course,aswell as well,icecream ice cream,tumoro tomorrow,tomoro tomorrow,liberry library,libary library,agust August,dey they,dat that,dis this,mudder mother,bruder brother,laf laugh,laff laugh,fone phone,sed said,sayd said,wuz was,woz was,wut what,wot what,nite night,tung tongue,musheen machine,picher picture,pikcher picture,skool school,scool school,enuf enough,nabor neighbor,naybor neighbor,teh the,hte the,becos because,becuz because,becaus because,cuz because,coz because,frend friend,freind friend,luv love,' +
  'gud good,thay they,wen when,wer were,shud should,cud could,wud would,ov of,lite light,rite right,kwik quick,kwiet quiet,ther there,thier their,haf have,alot a lot,allways always,untill until,realy really,rilly really,wierd weird,recieve receive,beleive believe,verry very,evry every,evrybody everybody,evryone everyone,sumthing something,sumtimes sometimes,' +
  'favrit favorite,favorit favorite,funy funny,litle little,littel little,peple people,pepole people,peopel people,tooday today,tomorow tomorrow,tommorow tomorrow,yestrday yesterday,anser answer,hav have,giv give,liv live,wensday Wednesday,wenesday Wednesday,wendsday Wednesday,febuary February,saterday Saturday,thersday Thursday,tusday Tuesday,' +
  'thot thought,bot bought,cot caught,brot brought,dauter daughter,nock knock,nife knife,nee knee,rong wrong,ritten written,restrant restaurant,intresting interesting,diffrent different,difrent different,choclate chocolate,choclet chocolate,vegtable vegetable,famly family,togather together,togeather together,befor before,agen again,agin again,' +
  'onse once,wonce once,minit minute,bizzy busy,bizy busy,buty beauty,butiful beautiful,beutiful beautiful,exsited excited,exited excited,suprise surprise,elefant elephant,dolfin dolphin,hopital hospital,tresure treasure,speshal special,oshen ocean,sience science,skwirl squirrel,jiraf giraffe,wich which,wether weather,scard scared,skared scared,happend happened,stoped stopped,' +
  'plese please,pleas please,howse house,hous house,cofee coffee,shose shoes,shoos shoes,cloths clothes,clothis clothes,brekfast breakfast,lunsh lunch,diner dinner,fier fire,gess guess,gest guest,muther mother,bruther brother,sistr sister,familes families,adn and,waht what,whith with,wiht with,bycicle bicycle,wach watch,cach catch,kichen kitchen,frute fruit,vidio video').split(',').forEach(x => { const k = x.indexOf(' '); KID[x.slice(0, k)] = x.slice(k + 1); });
TH.kids = {}; for (const k in KID) { const w = KID[k].toLowerCase(); if (!w.includes(' ')) (TH.kids[w] = TH.kids[w] || []).push(k); }          // right word -> what children write, for the games

/* ---------- suggestions ---------- */
const key = w => w.replace(/ph/g, 'f').replace(/ght/g, 't').replace(/^kn|^gn/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/tch/g, 'C').replace(/ch/g, 'C').replace(/sh/g, 'S').replace(/(ti|si|ci)(on|an)/g, 'Sn').replace(/shun|shon|shen/g, 'Sn').replace(/th/g, 'T').replace(/dge/g, 'j').replace(/ck/g, 'k').replace(/qu/g, 'kw').replace(/x/g, 'ks')
  .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/g(?=[eiy])/g, 'j').replace(/gh$/, 'f').replace(/gh/g, '').replace(/mb$/, 'm').replace(/z/g, 's').replace(/([a-z])\1/g, '$1').replace(/e$/, '').replace(/y$/, 'i').replace(/[aeiouy]+/g, 'a').replace(/(.)h/g, '$1');
function dist(a, b, max) {   // letters left out, added, changed or swapped
  const n = a.length, m = b.length;
  if (Math.abs(n - m) > max) return 99;
  let p2 = null, p = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const c = [i]; let low = i;
    for (let j = 1; j <= m; j++) {
      let d = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 'aeiouy'.includes(a[i - 1]) && 'aeiouy'.includes(b[j - 1]) ? 0.8 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, p2[j - 2] + 0.8);
      c[j] = d; if (d < low) low = d;
    }
    if (low > max) return 99;
    p2 = p; p = c;
  }
  return p[m];
}
const inside = (x, w) => { let i = 0; for (const c of w) if (c === x[i]) i++; return i === x.length; };          // w is x with letters put in: frnd, friend
/* the ending of a word he knows, put on the wrong way: storys, wishs, knifes, walkt, jumpd, makeing, giftt */
const ruled = w => {
  const b = w.slice(0, -1), last = w.slice(-1), is = x => DICT.has(x) ? x : '';
  if (last === b.slice(-1) && DICT.has(b) && DICT.get(b) < 2) return b;
  if (/eing$/.test(w) && DICT.has(w.slice(0, -3))) return is(w.slice(0, -4) + 'ing');
  if (last === 's' && DICT.has(b)) return is(/[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ies' : /(s|x|z|ch|sh)$/.test(b) ? b + 'es' : /f$/.test(b) ? b.slice(0, -1) + 'ves' : /fe$/.test(b) ? b.slice(0, -2) + 'ves' : /o$/.test(b) ? b + 'es' : '');
  if (/[dt]/.test(last) && DICT.has(b) && /[^aeiou]$/.test(b)) return is(b + 'ed') || (/^[^aeiou]*[aeiou][bdgmnpt]$/.test(b) ? is(b + b.slice(-1) + 'ed') : '');
  return '';
};
/* two words he wrote as one: infront, icecream */
const joined = w => { let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i), ta = DICT.get(a), tb = DICT.get(b); if (ta > 1 || tb > 1 || ta === undefined || tb === undefined || (a.length < 2 && a !== 'a' && a !== 'i') || b.length < 2 || (a.length < 3 && b.length < 3)) continue; const s = ta + tb + (a.length < 3 ? 0.5 : 0) + (b.length < 3 ? 0.5 : 0); if (!best || s < best[0]) best = [s, a + ' ' + b]; } return best ? best[1] : ''; };
TH.suggest = (word, n = 3) => {
  const w = word.toLowerCase().replace(/'/g, '');
  if (CONTR[w]) return [CONTR[w]];
  if (ODD[w]) return [ODD[w]];
  const kid = [KID[w], ruled(w)].filter(x => x && !DICT.has(w));
  if (!KEYS) { KEYS = []; for (const [x, t] of DICT) if (x.length > 1 || x === 'a') KEYS.push([x, key(x), t]); for (const x of CAPS) if (!DICT.has(x)) KEYS.push([x, key(x), 0]); }
  // first by letters (the hundred nearest words of the list), then by sound: what he wrote is read as the sounds of each of them
  const k = key(w), max = w.length < 5 ? 2 : w.length < 8 ? 3 : 4, out = [];
  for (const [x, kx, t] of KEYS) {
    if (Math.abs(x.length - w.length) > max || Math.abs(kx.length - k.length) > 2) continue;
    const dk = dist(k, kx, 2); if (dk > 2) continue;
    const lim = dk ? max : max + 2, d = dist(w, x, lim); if (d > lim) continue;
    const s = d + 1.3 * dk + [0, 0.1, 0.4, 0.7, 1.1][t] + (x[0] === w[0] ? 0 : dk ? 0.8 : 0.3) + ([...w].sort().join('') === [...x].sort().join('') ? -0.4 : 0);
    if (s < max + 3) out.push([s, x, t]);
  }
  out.sort((a, b) => a[0] - b[0]); out.length = Math.min(out.length, 100);
  for (const o of out) o[0] = Math.min(TH.near(TH.sounds(o[1]), w), 0.45 + dist(w, o[1], 9)) + [0, 0.12, 0.4, 0.75, 1.1][o[2]] + (o[1][0] !== w[0] && !/^(kn|gn|wr|wh|ph|c|k|g|j|s|f|v|b|p|th|t|d|u|o|a|e|i|q)/.test(o[1]) ? 0.3 : 0) - (o[1].length > w.length && o[1][0] === w[0] && o[1].slice(-1) === w.slice(-1) && inside(w, o[1]) ? 0.15 : 0);
  return uniq([...kid, ...out.sort((a, b) => a[0] - b[0]).filter((x, i, a) => x[0] <= a[0][0] + 1.1).slice(0, n).map(x => CAPS.has(x[1]) && (!BOTH.has(x[1]) || x[1] === 'august') ? x[1][0].toUpperCase() + x[1].slice(1) : x[1])]).slice(0, n);
};

/* ---------- free writing ---------- */
const AUX = set("did does do didn't doesn't don't can can't could couldn't will won't would wouldn't should shouldn't must may might shall let make made makes see saw watch watched hear heard help helped to when if and");
const YES = s => `<b class="lt">${esc(s)}</b>`;
/* [pattern with the wrong word as group 2 (group 1 is what stands before it), the right word, why] */
const TOO = 'much|many|big|small|late|early|tired|heavy|loud|expensive|hard|easy|young|old|hot|sad|scary|noisy|spicy|dangerous|difficult';
const DO = 'the|my|his|her|our|their|your|school|bed|go|play|eat|see|buy|be|get|make|read|sleep|take|have|do|work|help|visit|swim|win|say|tell|watch|drink|come|find|give|write|run|walk|ride|draw|learn|stay|find|open|catch|look|talk|speak|sit|cook|clean|wash|fly|climb';
const THINGS = 'house|home|car|mom|dad|mother|father|brother|sister|friend|friends|family|name|names|teacher|room|school|food|toy|toys|book|books|bag|bags|hands|dog|cat|parents|own|lunch|dinner|clothes|shoes|homework|children|baby|babies|eggs|nest|boat|garden';
const RULES = [
  [`(\\b)(to|two)(?= (?:${TOO})\\b)`, 'too', 'Too means more than enough: too hot, too many.'],
  [`(\\b)(too|two)(?= (?:${DO})\\b)`, 'to', 'We go to a place, and we like to do things.'],
  ["(\\b)(their|they're)(?= (?:is|are|was|were|isn't|aren't|wasn't|weren't)\\b)", 'there', 'There is, there are. Is it about a place? It has here inside: t-here.'],
  [`(\\b)(there|they're)(?= (?:${THINGS})\\b)`, 'their', 'Their is for people: their house, their names.'],
  ["(\\b)(there|their)(?= (?:going|playing|eating|swimming|running|coming|sleeping|trying|looking)\\b)", "they're", "They are gets short: they're."],
  ["(\\b)(your)(?= (?:welcome|wrong|going|so|very|not|a|an|the|funny|late|playing|always|really)\\b)", "you're", "You are gets short: you're."],
  [`(\\b)(you're)(?= (?:${THINGS})\\b)`, 'your', 'Your is for your things: your bag, your name.'],
  ['(\\b)(its)(?= (?:a|an|the|not|my|raining|snowing|time|going|been|really|so|fun|cold|hot|ok|okay|sunny|very|called)\\b)', "it's", "It is gets short: it's."],
  ["(\\b)(it's)(?= (?:name|tail|mouth|legs?|eyes?|head|food|own|house|home|teeth|wings?|ears?|nose|mother|babies|baby|nest|face|feet)\\b)", 'its', 'No little mark here. Its tail means the tail of it.'],
  ['(\\b(?:more|less|better|worse|bigger|smaller|taller|shorter|faster|slower|older|younger|stronger|longer|higher|cheaper|harder|easier|happier|nicer|hotter|colder|rather|other) )(then)\\b', 'than', 'Bigger than, better than. Then is for time.'],
  ['(\\b(?:we|they) )(where)\\b', 'were', 'They were happy. Where asks about a place.'], ['(\\b(?:we|you|they|there) )(where|wear)(?= (?:happy|sad|tired|late|hungry|scared|ready|good|very|so|not|all|both|many|two|three|at|in|on|here|there|[a-z]+ing)\\b)', 'were', 'They were happy. Where asks about a place.'],
  ["(\\b(?:i|we|you|they|to|will|can|always|don't) )(where|were)(?= (?:glasses|shoes|clothes|a (?:hat|coat|jacket|shirt|helmet|uniform)|my (?:hat|coat|jacket|shirt|shoes|glasses|helmet|uniform|new|blue|red))\\b)", 'wear', 'We wear clothes. There is an ear in wear.'],
  ['(\\b(?:i|we|you|they|he|she) )(new)\\b', 'knew', 'Knew comes from know, so it starts with a quiet k.'],
  ["(\\b(?:i|you|we|they|don't|didn't) )(no)(?= (?:the|that|how|him|her|it|what|where|why|who|when|your|my)\\b)", 'know', 'I know the answer. No is the opposite of yes.'],
  ['(\\b(?:to|can|will|and|you|i) )(by|bye)(?= (?:a|an|some|the|new|my|it|them|two|three|toys?|food|sweets?)\\b)', 'buy', 'We buy things in a shop.'],
  ["(\\b(?:can|can't|will|to|please|and|you|i) )(right)(?= (?:a|the|my|your|his|her|it|about|down|to|in|letters?|stories|words?)\\b)", 'write', 'We write with a pencil. The w is quiet.'],
  ['(\\b(?:the|a|my|his|her) )(hole)(?= (?:day|time|week|family|class|thing|world|pizza|cake|story|book|city|school|year|night|team)\\b)', 'whole', 'Whole means all of it. The w is quiet.'],
  ['(\\b(?:come|over|from|sit|live|lives|stay|right|down|up|are|is|was) )(hear)\\b', 'here', 'Here is a place. We hear with an ear.'],
  ["(\\b(?:can|can't|could|couldn't|to|not) )(here)(?= (?:the|a|you|it|him|her|me|my|that|something|them|birds?)\\b)", 'hear', 'There is an ear in hear.'],
  ['(\\b(?:i|you|he|she|we|they|team) )(one)(?= (?:the|a|my|first|gold|again|two|three)\\b)', 'won', 'We won the game. One is the number.'],
  ['(\\b)(four)(?= (?:my|you|me|him|her|the|us|them|your)\\b)', 'for', 'Four is the number. This is for you.'],
  ['(\\bturn(?:ed)? )(of)\\b', 'off', 'Turn off the light, with two of the letter f.'],
  [`(\\b)(in|at)(?= (?:${DAYS})\\b)`, 'on', 'With days we say on: on Friday.'],
  [`(\\b)(on|at)(?= (?:january|february|march|april|june|july|august|september|october|november|december)\\b(?! \\d))`, 'in', 'With months we say in: in June.'],
  ["(\\b)(in|on)(?= (?:night|\\d+ o'clock|\\w+ o'clock)\\b)", 'at', "At night, at six o'clock."],
  ['(\\b)(since)(?= (?:\\d+|a|an|two|three|four|five|six|seven|eight|nine|ten|many|some) (?:long |few )?(?:minutes?|hours?|days?|weeks?|months?|years?|time)\\b(?! ago))', 'for', 'For two days. Since tells when it started: since Monday.'],
  [`(\\b)(for)(?= (?:yesterday|last (?:week|month|year|night)|${DAYS})\\b(?! (?:night|morning|lunch|dinner)))`, 'since', 'Since tells when it started: since Monday.', /\b(have|has|been|haven't|hasn't|'ve)\b/],
  ['(\\b)(more)(?= (?:better|bigger|faster|taller|smaller|nicer|easier|happier|stronger|older|younger)\\b)', '', 'One is enough: bigger, not more bigger.'],
  ['(\\b)(most)(?= (?:best|biggest|fastest|tallest|smallest|nicest|easiest|happiest|strongest|oldest)\\b)', '', 'One is enough: the biggest, not the most biggest.'],
  ['(\\b(?:is|was|are|am|he\'s|she\'s|it\'s|i\'m) )(best)(?= (?:day|friend|game|food|team|player|book|story|place|teacher|thing|\\w+ in)\\b)', 'the best', 'We say the best: the best day.'],
  ["(\\bi )(is|are)\\b", 'am', 'I am. You are. He is.'], ['(\\bi )(has)\\b', 'have', 'I have. He has.'], ["(\\b(?:he|she|it) )(don't)\\b", "doesn't", "He doesn't. I don't."],
  ['(\\b(?:he|she) )(are|am)\\b', 'is', 'He is. She is. They are.'], ['(\\b(?:we|they|you) )(is|am)\\b', 'are', 'We are. They are.'], ['(\\b(?:we|they|you) )(was)\\b', 'were', 'We were. He was.'], ['(\\b(?:we|they|you) )(has)\\b', 'have', 'They have. He has.'],
  ['(\\b(?:people|children|men|women) )(is)\\b', 'are', 'Many people, so are.'], ['(\\b(?:people|children|men|women) )(was)\\b', 'were', 'Many people, so were.'], ['(\\b(?:people|children|men|women) )(has)\\b', 'have', 'Many people, so have.'],
  // sound-alikes: only where the words around them leave no doubt
  ['(\\b)(beech)\\b', 'beach', 'The beach is by the sea. Both are written with ea.'], ['(\\b)(beeches)\\b', 'beaches', 'The beach is by the sea. Both are written with ea.'],
  ['(\\b(?:the|blue|deep|red) )(see)\\b(?! (?:if|what))', 'sea', 'The sea is full of water. We see with two eyes.'], ["(\\b(?:i|we|you|they|can|to|will|could|can't|didn't|don't) )(sea)\\b", 'see', 'We see with two eyes, and with two of the letter e.'],
  ['(\\b(?:last|next|every|one|this|a) )(weak)\\b(?! (?:point|person|student|team|boy|girl))', 'week', 'Seven days are a week. Weak is not strong.'], ['(\\b(?:feel|felt|very) )(week)\\b', 'weak', 'Weak is not strong. Seven days are a week.'],
  ['(\\b(?:to|will|can|i|we|you|they|and) )(meat)(?= (?:my|you|him|her|the|a|them|me|at|with)\\b)', 'meet', 'We meet people. We eat meat.'], ['(\\b(?:eat|ate|eats|cook|cooked|buy|bought|eating|some) )(meet)\\b(?! (?:my|you|him|her|the|them|me|at|in|with))', 'meat', 'You can eat it, and eat is inside m-eat.'],
  ['(\\b(?:i|we|he|she|they|you|and|sara|ryan) )(eight)(?= (?:a|an|the|some|my|lunch|dinner|breakfast|pizza|cake|rice|chicken|ice|fish|it|all)\\b)', 'ate', 'I eat today, I ate yesterday. Eight is the number.'], ['(\\b(?:at|am|is|are|have|has) )(ate)\\b', 'eight', 'Eight is the number. I ate means I had food.'],
  ['(\\b)(hour)(?= (?:house|school|car|teacher|family|class|team|city|friends?|dog|cat|home|new|room|bags?)\\b)', 'our', 'Our house is the house of us. An hour is 60 minutes.'], ['(\\b(?:an|half an) )(our)\\b', 'hour', 'An hour is 60 minutes. The h is quiet.'], ['(\\b(?:two|three|four|five|six|seven|eight|nine|ten|many|\\d+) )(ours)\\b', 'hours', 'An hour is 60 minutes. The h is quiet.'],
  ['(\\bthe )(son)(?= (?:shines|shone|rises|sets|is (?:hot|shining|yellow|up|bright))\\b)', 'sun', 'The sun is in the sky. A son is a boy in the family.'], ['(\\b(?:i|we|you|he|she|they|it) )(wood)\\b', 'would', 'Wood comes from trees. Would is a helper word.'],
  ['(\\b(?:go|went|walk|walked|ran|run|look|looked|fly|flew|drive|drove|climbed) )(threw)\\b', 'through', 'We go through a door. He threw a ball.'], ['(\\b(?:i|he|she|we|they|you) )(through)(?= (?:the|a|my|it|his|her)\\b)', 'threw', 'He threw the ball. We go through a door.'],
  ['(\\b)(peace)(?= of (?:cake|pizza|paper|bread|cheese|chocolate|candy|fruit|meat|pie|wood))', 'piece', 'There is a pie in piece: a piece of pie.'], ['(\\b(?:go|went|fly|flew|travel|traveled|come|came) by )(plain)\\b', 'plane', 'A plane flies. The quiet e helps the a.'],
  ['(\\b(?:its|short|dog\'s|cat\'s) )(tale)\\b', 'tail', 'An animal has a tail. A tale is a story.'], ['(\\b(?:for|sweet|eat|ate|delicious|yummy) )(desert)\\b', 'dessert', 'Dessert is sweet. It has two of the letter s, because you want more.'], ['(\\b(?:in|to|across|through|from) the )(dessert)\\b', 'desert', 'The desert is hot sand, with one s. Dessert is a sweet food.'],
  ['(\\b(?:the|hot|cold|nice|good|bad|rainy|sunny) )(whether)\\b', 'weather', 'You can eat in w-eat-her. The weather is hot or cold.'], ['(\\b)(witch)(?= (?:one|book|color|game|is|are|do|of|way|team)\\b)', 'which', 'Which asks a question, so it starts with wh.'],
  ['(\\b(?:be|very|so|keep) )(quite)(?= ?(?:[.!?]|$|please|and))', 'quiet', 'Quiet means no noise: qui-et.'], ["(\\b(?:to|will|can|don't|didn't|not|never) )(loose)\\b", 'lose', 'To lose is not to win. It lost one o.'], ["(\\b(?:will|can|don't|didn't|to|not) )(brake)(?= (?:the|my|it|your|a)\\b)", 'break', 'Glass can break. A bike has a brake.'], ['(\\b(?:have|had|take|took|need) a )(brake)\\b', 'break', 'We rest in a break. A bike has a brake.'],
];
TH.text = text => {
  text = String(text).replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"');
  const tok = [], issues = [], re = /[A-Za-z]+(?:'[A-Za-z]+)*|\d+|[.!?]+|\n|[^\sA-Za-z0-9]/g;
  let m;
  while ((m = re.exec(text))) tok.push({ x: m[0], a: m.index, b: m.index + m[0].length, w: /^[A-Za-z]/.test(m[0]), low: m[0].toLowerCase() });
  const words = tok.filter(t => t.w);
  if (!words.length) return { issues, words: 0, sents: 0 };
  const push = (a, b, sp, kind, fix, msg) => { if (!issues.some(i => a < i.b && b > i.a && !(a === b))) issues.push({ a, b, sp, kind, fix, msg, x: text.slice(a, b) }); };
  const Cap = s => s[0].toUpperCase() + s.slice(1);
  let start = true, sents = 0, inSent = 0;
  tok.forEach((t, i) => {
    if (/^[.!?]+$/.test(t.x)) { if (inSent) sents++; start = true; inSent = 0; return; }
    if (t.x === '\n') { if (inSent > 2) { const p = tok[i - 1]; push(p.b, p.b, 'shrinky', 'end', ['.'], 'Put a mark at the end of the sentence.'); sents++; } if (inSent) { start = true; inSent = 0; } return; }
    if (!t.w) { if (/\d/.test(t.x)) { start = false; inSent++; } return; }
    const w = t.x, low = t.low, first = start, up = w[0] !== w[0].toLowerCase(), like = s => up && first ? Cap(s) : s, prev = tok[i - 1];
    start = false; inSent++;
    if (low === 'i' || /^i'/.test(low)) { if (w[0] === 'i') push(t.a, t.b, 'shrinky', 'capI', ['I' + w.slice(1)], 'The word I is always a capital letter.'); return; }
    if (CONTR[low] && !(low === 'hes' || low === 'shes') || (CONTR[low] && !DICT.has(low))) { push(t.a, t.b, 'shrinky', 'apos', [first ? Cap(CONTR[low]) : CONTR[low]], 'A letter is lost here, so we need the little mark.'); return; }
    if (low === 'lets' && first && tok[i + 1] && VERBS.has(tok[i + 1].low)) { push(t.a, t.b, 'shrinky', 'apos', ["Let's"], "Let us gets short: let's."); return; }
    if (ODD[low]) { push(t.a, t.b, 'tailer', 'odd', [like(ODD[low])], ['wanna', 'gonna'].includes(low) ? 'We say it like that, but we write two words.' : 'This word is a rebel. It changes in its own way.'); return; }
    const base = low.replace(/'s$/, ''), ok = DICT.has(low) || made(low) || SHORT.has(low) || CAPS.has(base) || (base !== low && DICT.has(base)) || DICT.has(low.replace(/'$/, ''));
    if (!ok) {
      const two = !KID[low] && low.length > 4 ? joined(low) : '', sug = TH.suggest(low);
      if (two && !(sug.length && TH.near(TH.sounds(sug[0].toLowerCase()), low) < 0.75)) { push(t.a, t.b, 'sticky', 'glue', [first ? Cap(two) : two], 'These are two words, so they need a space.'); return; }
      if (up && (!first || !sug.length)) return;                       // a name nobody told us about
      push(t.a, t.b, '', 'spell', sug.map(s => first || (up && sug.length) ? Cap(s) : s), sug.length ? '' : 'I do not know this word. Is it right?');
      return;
    }
    if (CAPS.has(base) && !BOTH.has(base) && !up) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A name starts with a capital letter.'); return; }
    if (BOTH.has(base) && !up && (base === 'march' || base === 'may' || base === 'august') && prev && /^(in|since|until|last|next)$/.test(prev.low)) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A month is a name, so it starts with a capital letter.'); return; }
    if (first && !up) { push(t.a, t.b, 'shrinky', 'start', [Cap(w)], 'A sentence starts with a capital letter.'); return; }
    if (up && !first && !CAPS.has(base) && !BOTH.has(base) && w.length > 1 && !(tok[i + 1] && /^[A-Z][a-z]/.test(tok[i + 1].x)) && !(prev && prev.w && /^[A-Z][a-z]/.test(prev.x) && i > 1) && w !== w.toUpperCase() && !(prev && /["'(:]/.test(prev.x)) && !/^(mom|dad|mum|grandma|grandpa|mr|mrs|dr|uncle|aunt|earth|moon|sun|god|prophet|tv|ok)$/.test(base)) { push(t.a, t.b, 'shrinky', 'nocap', [low], 'No capital letter in the middle of a sentence.'); return; }
    if (prev && prev.w && prev.low === low && !/^(that|had|very|so|bye|no|ha|yes|really|blah|yum|go)$/.test(low)) { push(prev.b, t.b, 'sticky', 'twice', [''], 'This word is here two times.'); return; }
    const nx = tok[i + 1];
    if ((low === 'a' || low === 'an') && nx && nx.w) {
      const v = /^(hour|honest|honor|heir)/.test(nx.low) || (/^[aeiou]/.test(nx.low) && !/^(one|once|uni|use|used|useful|usual|euro|ufo|u$)/.test(nx.low));
      if (v && low === 'a') push(t.a, t.b, 'nibbler', 'an', [like('an')], `The next word starts with a vowel sound, so we say ${YES('an ' + nx.x)}.`);
      if (!v && low === 'an') push(t.a, t.b, 'sticky', 'a', [like('a')], `The next word does not start with a vowel sound, so we say ${YES('a ' + nx.x)}.`);
      return;
    }
    // small grammar slips: he go, my mom like, didn't went, yesterday I go, two cat
    const p1 = prev && prev.w ? prev.low : '', p2 = tok[i - 2] && tok[i - 2].w ? tok[i - 2].low : '', p3 = tok[i - 3] && tok[i - 3].w ? tok[i - 3].low : '';
    const he = (p1 === 'he' || p1 === 'she') && !AUX.has(p2) || p1 === 'it' && (!p2 || /^(and|but|because|so|then)$/.test(p2)) && !/^(let|make|made|see|saw|help)$/.test(p3), mine = ONE.has(p1) && /^(my|his|her|our|their|your|the)$/.test(p2) && !AUX.has(p3) && !(tok[i - 3] && tok[i - 3].w && /^(and|with|for|from|of|like|by|at|on|in)$/.test(p3));
    if ((he || mine) && VERBS.has(low)) { push(t.a, t.b, 'tailer', 'he', [s3(low)], `He, she and it need an s: ${YES(s3(low))}. Or is it in the past? Then write ${YES(ed(low))}.`); return; }
    if (/^(didn't|did|don't|doesn't)$/.test(p1) || (p1 === 'not' && /^(did|do|does)$/.test(p2)) || (/^(i|you|he|she|it|we|they)$/.test(p1) && /^did$/.test(p2))) {
      const b = BASE[low] || (/ed$/.test(low) ? [low.slice(0, -2), low.slice(0, -1), low.slice(0, -3), low.slice(0, -3) + 'y'].find(x => REG.has(x)) : '');
      if (b) { push(t.a, t.b, 'tailer', 'did', [b], `Did already says it is the past, so we write ${YES(b)}.`); return; }
    }
    if (/^(can|can't|could|couldn't|will|won't|would|should|must|to)$/.test(p1) && BASE[low] && !/^(saw|left|felt|found)$/.test(low)) { push(t.a, t.b, 'tailer', 'can', [BASE[low]], `After ${YES(p1)} the verb does not change: ${YES(BASE[low])}.`); return; }
    if (/^(i|we|they|he|she)$/.test(p1) && VERBS.has(low) && low !== 'have' && (p2 === 'yesterday' || (/^(week|night|year|month|friday|saturday|sunday|weekend)$/.test(p2) && p3 === 'last'))) { push(t.a, t.b, 'tailer', 'past', [ed(low)], `It is in the past, so we write ${YES(ed(low))}.`); return; }
    if (NOUN.has(low) && !(nx && nx.w && /^(\w+s|old|book|house|box|bus|bag|game)$/.test(nx.low) && NOUN.has(nx.low.replace(/s$/, ''))) && plural(low) !== low && (/^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|many|these|those|few)$/.test(p1) || (prev && /^\d+$/.test(prev.x) && +prev.x > 1))) { push(t.a, t.b, 'tailer', 'many', [plural(low)], `More than one, so we write ${YES(plural(low))}.`); }
  });
  const flat = text.toLowerCase().replace(/\n/g, ' ');
  for (const [pat, fix, msg, needs] of RULES) {
    if (needs && !needs.test(flat)) continue;
    const r = new RegExp(pat, 'g'); let g;
    while ((g = r.exec(flat))) {
      const a = g.index + g[1].length, b = a + g[2].length, up = /[A-Z]/.test(text[a]);
      if (pat.includes('(your)') || pat.includes('(for)')) { if (/^ (?:so|very|really|always) [a-z]+ (?:hand|bag|friend)/.test(flat.slice(b))) continue; }
      if (/^(?:am|is|are|were|have|doesn't)$/.test(fix) && /\b(and|if|or|nor) $/.test(flat.slice(0, g.index))) continue;
      if (g[2] === 'is' && /\b(of|and) (?:you|them|we|they) $/.test(flat.slice(0, a))) continue;
      push(a, fix ? b : b + 1, fix.includes("'") || g[2].includes("'") ? 'shrinky' : /^(on|in|at|for|since|am|is|are|were|have|doesn't|the best|)$/.test(fix) ? 'tailer' : 'copycat', 'pair', [up && fix ? Cap(fix) : fix], msg);
      if (g[0] === '') r.lastIndex++;
    }
  }
  const last = tok[tok.length - 1], lastWord = words[words.length - 1];
  if (!/[.!?]/.test(text.slice(lastWord.b))) { push(last.b, last.b, 'shrinky', 'end', ['.', '?', '!'], 'Put a mark at the end of the sentence.'); if (inSent) sents++; }
  // a question that ends with a full stop
  const parts = text.split(/([.!?]+)/); let at = 0;
  for (let i = 0; i < parts.length; i += 2) {
    const s = parts[i], mark = parts[i + 1] || '', q = s.trim();
    if (mark === '.' && /^(what|where|when|who|why|how|which|do|does|did|can|is|are|will|could|would) (?:is|are|was|were|do|does|did|can|will|you|he|she|it|they|we|i|the|many|much|old|my|your|this|that|there|time|color|happened|happens)\b/i.test(q) && !/^(when|where|what|who|how) (?:i|he|she|it|we|they|the)\b/i.test(q)) push(at + s.length, at + s.length + 1, 'shrinky', 'ask', ['?'], 'This is a question, so it needs a question mark.');
    at += s.length + mark.length;
  }
  const glued = /[a-z][.!?,][A-Za-z]/g; let g;
  while ((g = glued.exec(text))) push(g.index + 2, g.index + 2, 'sticky', 'gap', [' '], 'Put a space after the mark.');
  issues.sort((x, y) => x.a - y.a || x.b - y.b);
  return { issues, words: words.length, sents: Math.max(1, sents) };
};
/* the text with some of its issues put right: fixes = {index of the issue: the chosen words} */
TH.apply = (text, issues, fixes) => {
  let out = '', at = 0;
  issues.forEach((x, i) => { if (fixes[i] === undefined || fixes[i] === null) return; out += text.slice(at, x.a) + fixes[i]; at = x.b; });
  return (out + text.slice(at)).replace(/ {2,}/g, ' ');
};

/* ---------- a dictated sentence ---------- */
const bits = s => (TH.norm(s).match(/[A-Za-z]+(?:'[A-Za-z]+)*|\d+|[.!?,]/g) || []);
TH.line = (right, wrote, find) => {
  const R = bits(right), W = bits(wrote), isW = x => /[A-Za-z0-9]/.test(x), n = R.length, m = W.length;
  const cost = (r, w) => !isW(r) || !isW(w) ? (isW(r) !== isW(w) ? 9 : r === w ? 0 : /[.!?]/.test(r) && /[.!?]/.test(w) ? 0.4 : 9) : r.toLowerCase() === w.toLowerCase() ? (r === w ? 0 : 0.05) : Math.min(1.5, 0.25 + 1.6 * dist(r.toLowerCase(), w.toLowerCase(), 9) / Math.max(r.length, w.length));
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const lose = x => isW(x) ? 0.8 : 0.3;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (i || j) D[i][j] = Math.min(i ? D[i - 1][j] + lose(R[i - 1]) : 99, j ? D[i][j - 1] + lose(W[j - 1]) : 99, i && j ? D[i - 1][j - 1] + cost(R[i - 1], W[j - 1]) : 99);
  const items = [];
  for (let i = n, j = m; i || j;) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(R[i - 1], W[j - 1])) < 1e-9) { items.unshift({ want: R[--i], got: W[--j] }); }
    else if (i && Math.abs(D[i][j] - D[i - 1][j] - lose(R[i - 1])) < 1e-9) items.unshift({ want: R[--i] });
    else items.unshift({ got: W[--j] });
  }
  let good = 0, total = 0, at = 0;
  items.forEach((x, i) => {
    const r = x.want, w = x.got;
    if (r && isW(r)) { total++; at++; }
    if (r && w) {
      if (r === w) x.t = 'ok';
      else if (!isW(r)) x.t = r === '?' || w === '?' ? 'mark' : 'ok';                                    // «!» or «.»: you cannot hear the difference
      else if (r.toLowerCase() === w.toLowerCase()) { x.t = 'cap'; x.why = r[0] !== r[0].toLowerCase() ? (at === 1 ? 'start' : 'name') : 'nocap'; }
      else { const o = (find && find(r)) || { w: r }; x.look = TH.look(o.w.toLowerCase() === r.toLowerCase() ? o : { w: r }, w, { anyCase: true }); x.t = x.look.ok ? 'ok' : 'bad'; }
    } else if (r) x.t = isW(r) ? 'miss' : r === ',' ? 'soft' : 'mark';
    else x.t = isW(w) ? 'extra' : w === ',' ? 'soft' : 'mark';
    if (r && isW(r) && x.t === 'ok') good++;
    if (r && isW(r) && x.t === 'cap') good += 0.5;
  });
  return { items, good, total, ok: items.every(x => x.t === 'ok' || x.t === 'soft') };
};
if (typeof module !== 'undefined' && module.exports) module.exports = TH;
})(typeof window !== 'undefined' ? window : globalThis);
