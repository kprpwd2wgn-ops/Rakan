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
const HUSH = set('kill kills killed killing killer pig pigs bomb bombs bombed drug drugs witch witches slave slaves murder naked drunk pregnant devil ham bacon wine beer');       // right words the program never offers, and does not talk about
TH.known = w => DICT.has(w) || HUSH.has(w);
TH.usual = w => DICT.get(w) < 4;
TH.size = () => DICT.size;

const PEOPLE = set('sara ryan ali omar lina ahmed ahmad khalid khaled fahad fahd saad sultan abdullah abdulaziz abdulrahman faisal nasser yousef yusuf youssef ibrahim hassan hussain hamad salem saleh majed turki bandar nawaf rakan salman nouf noura noor nora fatima aisha maryam mariam reem hessa hesa layla leila huda dana jana joud adam zaid ziad tariq badr rayan sami bader majid ziyad lulu maha hamza bilal abeer saud salma hasan judy rana faris layan mansour hashim joe mona laila rawan hadi hala yara shaheen amal rashid haytham raghad shahad lamar jawaher munira khadija samir karim nabil waleed walid mishal mishari turky sulaiman suleiman younis yasser yasir osama anas talal bassam ghada mai rania dalal lama hind');
const CAPS = set([...PEOPLE].join(' ') + ` monday tuesday wednesday thursday friday saturday sunday january february april june july september october november december english arabic arab arabia saudi riyadh jeddah makkah mecca madinah medina abha dammam taif tabuk
 khobar alula egypt oman kuwait qatar doha bahrain dubai emirates jordan syria iraq yemen sudan morocco tunisia algeria palestine lebanon pakistan india china chinese japan japanese korea france french paris spain spanish italy italian rome germany german
 london england britain british america american canada australia africa asia europe turkish islam islamic muslim muslims allah quran ramadan eid muhammad mohammed mohammad mars jupiter saturn venus
 mondays tuesdays wednesdays thursdays fridays saturdays sundays cairo egyptian saudis sahara baghdad kenya diriyah najd ahsa arabian dutch antarctica arabs rosetta tangier petra hijaz yanbu buraidah hail najran jazan arafat mina`);
const BOTH = set('march may august turkey nora sultan adam china dana jordan hail mina mai lama hind rose jasmine lily daisy jack bell gulf arctic kingdom hajj roman western fez mercury renaissance');       // names that are also words
const CONTR = { dont: "don't", cant: "can't", wont: "won't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", didnt: "didn't", doesnt: "doesn't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't", couldnt: "couldn't", shouldnt: "shouldn't", wouldnt: "wouldn't",
  im: "I'm", ive: "I've", youre: "you're", theyre: "they're", weve: "we've", youve: "you've", thats: "that's", whats: "what's", heres: "here's", theres: "there's", hes: "he's", shes: "she's", whos: "who's", lets: null };
const SHORT = set("don't can't won't isn't aren't wasn't weren't didn't doesn't hasn't haven't hadn't couldn't shouldn't wouldn't mustn't needn't i'm i've i'll i'd you're you've you'll you'd he's he'll he'd she's she'll she'd it's it'll we're we've we'll we'd they're they've they'll they'd that's what's who's where's here's there's let's how's when's o'clock");
const ODD = { goed: 'went', wented: 'went', eated: 'ate', ated: 'ate', runned: 'ran', buyed: 'bought', catched: 'caught', teached: 'taught', thinked: 'thought', bringed: 'brought', brang: 'brought', comed: 'came', writed: 'wrote', finded: 'found', maked: 'made', taked: 'took', tooked: 'took', gived: 'gave', swimmed: 'swam',
  drinked: 'drank', sleeped: 'slept', forgeted: 'forgot', choosed: 'chose', builded: 'built', holded: 'held', fighted: 'fought', sended: 'sent', spended: 'spent', sticked: 'stuck', stealed: 'stole', weared: 'wore', waked: 'woke', shaked: 'shook', digged: 'dug', hitted: 'hit', letted: 'let', readed: 'read', shutted: 'shut', lended: 'lent', bited: 'bit', understanded: 'understood', becomed: 'became', begined: 'began', layed: 'laid', payed: 'paid', breaked: 'broke', falled: 'fell', heared: 'heard', telled: 'told', sayed: 'said', haved: 'had', drawed: 'drew', flied: 'flew', growed: 'grew', knowed: 'knew', throwed: 'threw', winned: 'won', losed: 'lost', leaved: 'left', keeped: 'kept', feeled: 'felt', meeted: 'met', sitted: 'sat', standed: 'stood',
  speaked: 'spoke', drived: 'drove', rided: 'rode', hided: 'hid', costed: 'cost', cutted: 'cut', putted: 'put', hurted: 'hurt', childs: 'children', childrens: 'children', mans: 'men', womans: 'women', mens: 'men', womens: 'women', foots: 'feet', tooths: 'teeth', mouses: 'mice', sheeps: 'sheep', fishs: 'fish', peoples: 'people', gooder: 'better', goodest: 'best', badder: 'worse', baddest: 'worst', bestest: 'best', beautifuler: 'more beautiful', wanna: 'want to', gonna: 'going to' };
const PAST = { go: 'went', eat: 'ate', see: 'saw', come: 'came', take: 'took', make: 'made', give: 'gave', get: 'got', run: 'ran', swim: 'swam', drink: 'drank', write: 'wrote', buy: 'bought', think: 'thought', bring: 'brought', catch: 'caught', teach: 'taught', say: 'said', tell: 'told', find: 'found', have: 'had', do: 'did', sleep: 'slept', fall: 'fell',
  break: 'broke', know: 'knew', fly: 'flew', win: 'won', lose: 'lost', leave: 'left', feel: 'felt', meet: 'met', sit: 'sat', stand: 'stood', speak: 'spoke', drive: 'drove', ride: 'rode', hide: 'hid', wear: 'wore', draw: 'drew', grow: 'grew', throw: 'threw', send: 'sent', spend: 'spent', build: 'built', hear: 'heard', keep: 'kept', begin: 'began', choose: 'chose', forget: 'forgot' };
const BASE = Object.fromEntries(Object.entries(PAST).map(([b, p]) => [p, b]));
const VERBS = set(Object.keys(PAST).join(' ') + ' like play want live love need help walk work look jump try study watch wash cry carry start stop open close ask call learn use smile laugh cook clean paint visit wait enjoy talk listen climb kick push pull pick show follow finish brush smell taste hate hope travel save move turn rain snow shout cross share miss plant');
const REG = set('like play want live love need help walk work look jump try study watch wash cry carry start stop open close ask call learn use smile laugh cook clean paint visit wait enjoy talk listen climb kick push pull pick show follow finish brush smell taste hate hope travel save move turn rain snow shout cross share miss plant');
const s3 = v => ({ have: 'has', do: 'does', go: 'goes', be: 'is' })[v] || (/[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : v + 's');
const ed = v => PAST[v] || (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : /^(stop)$/.test(v) ? v + v.slice(-1) + 'ed' : v + 'ed');
const ONE = set('mom dad mum mother father brother sister friend teacher uncle aunt cousin grandma grandpa grandmother grandfather cat dog bird baby teacher boy girl man woman monkey elephant lion king robot dinosaur camel horse mouse');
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
  if (/(.)\1\1/.test(w)) return is(w.replace(/(.)\1\1+/g, '$1$1')) || is(w.replace(/(.)\1\1+/g, '$1'));
  if (last === b.slice(-1) && DICT.has(b) && DICT.get(b) < 2) return b;
  if (/eing$/.test(w) && DICT.has(w.slice(0, -3))) return is(w.slice(0, -4) + 'ing');
  if (last === 's' && DICT.has(b)) return is(/[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ies' : /(s|x|z|ch|sh)$/.test(b) ? b + 'es' : /f$/.test(b) ? b.slice(0, -1) + 'ves' : /fe$/.test(b) ? b.slice(0, -2) + 'ves' : /o$/.test(b) ? b + 'es' : '');
  if (/[dt]/.test(last) && DICT.has(b) && /[^aeiou]$/.test(b)) return is(b + 'ed') || (/^[^aeiou]*[aeiou][bdgmnpt]$/.test(b) ? is(b + b.slice(-1) + 'ed') : '');
  return '';
};
/* two words he wrote as one: infront, icecream */
const LITTLE = set('a an the to in of is it my and at on as no all so i am are was for with you your this that every each any some not can will go up out off me we he she her his our too very how what who by if or do be get let have has like'), FIRST = set('my i the it this that he she we they you in on at to what how every one all very so thank good there');
const PAIR = {}; ('ice cream,ice cube,ice cubes,bus stop,bus driver,school bus,high school,living room,dining room,swimming pool,hot dog,hot dogs,hot chocolate,post office,police car,police station,fire truck,fire station,train station,bus station,gas station,car park,parking lot,video game,video games,computer game,computer games,board game,board games,football match,football team,football player,soccer ball,teddy bear,polar bear,birthday party,birthday cake,orange juice,apple juice,french fries,washing machine,shopping mall,theme park,water park,roller coaster,cell phone,mobile phone,pencil case,pencil cases,best friend,best friends,gold medal,apple pie,fish tank,thank you,good morning,good night,good evening,good afternoon,good job,well done,next door,next time,last night,last week,right now,first aid,sea lion,sea lions,summer holiday,school bag,school bags,air conditioner').split(',').forEach(x => { PAIR[x.replace(' ', '')] = x; });
const joined = (w, up) => { let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i), ta = DICT.get(a), tb = DICT.get(b); if (!LITTLE.has(a) && !LITTLE.has(b) || up && !FIRST.has(a) || ta > 1 || tb > 1 || ta === undefined || tb === undefined || (a.length < 2 && a !== 'a' && a !== 'i') || b.length < 2 || (a.length < 3 && b.length < 3)) continue; const s = ta + tb + (a.length < 3 ? 0.5 : 0) + (b.length < 3 ? 0.5 : 0); if (!best || s < best[0]) best = [s, a + ' ' + b]; } return best ? best[1] : ''; };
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
const AUX = set("did does do didn't doesn't don't can can't could couldn't will won't would wouldn't should shouldn't must may might shall let make made makes see saw watch watched hear heard help helped helps helping lets letting sees seeing watches watching hears hearing making to");
const YES = s => `<b class="lt">${esc(s)}</b>`;
/* [pattern with the wrong word as group 2 (group 1 is what stands before it), the right word, why] */
const TOO = 'much|many|big|small|late|early|tired|heavy|loud|expensive|hard|easy|young|old|hot|cold|sad|scary|noisy|spicy|dangerous|difficult|far|fast|slow|long|short', BE = "am|is|are|was|were|be|been|not|it's|that's|he's|she's|i'm|they're|we're|you're|feel|feels|felt|look|looks|looked|get|gets|got|seem|seems|way|far";
const DO = 'the|my|his|her|our|their|your|school|bed|go|play|eat|see|buy|be|get|make|read|sleep|take|have|do|work|help|visit|swim|win|say|tell|watch|drink|come|find|give|write|run|walk|ride|draw|learn|stay|find|open|catch|look|talk|speak|sit|cook|clean|wash|fly|climb';
const THINGS = 'house|home|car|mom|dad|mother|father|brother|sister|friend|friends|family|name|names|teacher|room|school|food|toy|toys|book|books|bag|bags|hands|dog|cat|parents|own|lunch|dinner|clothes|shoes|homework|children|baby|babies|eggs|nest|boat|garden';
const RULES = [
  [`(\\b(?:${BE}) )(to)(?= (?:${TOO})\\b)`, 'too', 'Too means more than enough: too hot, too many.'],
  ['(\\b(?:have|has|had|eat|ate|drink|drank|there|spend|spent|buy|bought|play|played|watch|watched|with|talk|talked|cost|costs|so) )(to)(?= (?:much|many)\\b)', 'too', 'Too means more than enough: too hot, too many.'],
  ['(\\b)(two)(?= (?:much|many)\\b)', 'too', 'Too means more than enough: too hot, too many.'], ['(\\b)(to)(?= (?:late|early|tired|much)\\b(?! of))', 'too', 'Too means more than enough: too hot, too late.'],
  [`(\\b(?:${BE}) )(two)(?= (?:${TOO})(?: (?:to|for|and|but|so|because)\\b|[.!?,]|$))`, 'too', 'Too means more than enough: too hot, too many.'],
  [`(\\b)(too|two)(?= (?:${DO})\\b)`, 'to', 'We go to a place, and we like to do things.', null, /\b(?:the|these|those|you|us|them|other|my|his|her|our|all|next|first|last|only|of) $/],
  ["(\\b)(their|they're)(?= (?:is|are|was|were|isn't|aren't|wasn't|weren't)\\b)", 'there', 'There is, there are. Is it about a place? It has here inside: t-here.'],
  [`(\\b)(there|they're)(?= (?:${THINGS})\\b)`, 'their', 'Their is for people: their house, their names.'],
  ["(\\b)(there|their)(?= (?:going|playing|eating|swimming|running|coming|sleeping|trying|looking)\\b)", "they're", "They are gets short: they're."],
  ["(\\b)(your)(?= (?:welcome|wrong|going|so|very|not|a|an|the|funny|late|playing|always|really)\\b)", "you're", "You are gets short: you're."],
  [`(\\b)(you're)(?= (?:${THINGS})\\b)`, 'your', 'Your is for your things: your bag, your name.'],
  ['(\\b)(its)(?= (?:a|an|the|not|my|raining|snowing|time|going|been|really|so|fun|cold|hot|ok|okay|sunny|very|called)\\b)', "it's", "It is gets short: it's.", null, /\b(?:of|in|for|with|at|by|on|to|than) $/],
  ["(\\b)(it's)(?= (?:name|tail|mouth|legs?|eyes?|head|food|own|house|home|teeth|wings?|ears?|nose|mother|babies|baby|nest|face|feet)\\b)", 'its', 'No little mark here. Its tail means the tail of it.'],
  ['(\\b(?:more|less|better|worse|bigger|smaller|taller|shorter|faster|slower|older|younger|stronger|longer|higher|cheaper|harder|easier|happier|nicer|hotter|colder|rather|other) )(then)\\b', 'than', 'Bigger than, better than. Then is for time.'],
  ['(\\b(?:we|they) )(where)\\b', 'were', 'They were happy. Where asks about a place.'], ['(\\b(?:we|you|they|there) )(where)(?= (?:happy|sad|tired|late|hungry|scared|ready|good|very|so|not|all|both|many|two|three|at|in|on|here|there|[a-z]+ing)\\b)', 'were', 'They were happy. Where asks about a place.'],
  ['(\\b(?:we|you|they|there) )(wear)(?= (?:happy|sad|tired|late|hungry|scared|ready|so|not|here|there|very (?:happy|sad|tired|late|hungry|scared|good|big|small)|going|playing|eating|running|sleeping|coming|walking|watching|talking|looking|making|doing|having)\\b)', 'were', 'They were happy. We wear clothes.'],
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
  ['(\\b(?:the|blue|deep|red) )(see)\\b(?! (?:if|what))', 'sea', 'The sea is full of water. We see with two eyes.'], ["(\\bto )(sea)(?= (?:the|a|an|my|you|him|her|it|them|me|us|if|what|who|how|his|our|your|some|many|more|that|this|all|where)\\b)", 'see', 'We see with two eyes, and with two of the letter e.'], ["(\\b(?:i|we|you|they|can|will|could|can't|didn't|don't) )(sea)\\b", 'see', 'We see with two eyes, and with two of the letter e.'],
  ['(\\b(?:last|next|every|one|this|a) )(weak)\\b(?! (?:point|person|student|team|boy|girl))', 'week', 'Seven days are a week. Weak is not strong.'], ['(\\b(?:feel|felt|very) )(week)\\b', 'weak', 'Weak is not strong. Seven days are a week.'],
  ['(\\b(?:to|will|can|i|we|you|they|and) )(meat)(?= (?:my|you|him|her|the|a|them|me|at|with)\\b)', 'meet', 'We meet people. We eat meat.'], ['(\\b(?:eat|ate|eats|cook|cooked|buy|bought|eating|some) )(meet)\\b(?! (?:my|you|him|her|the|them|me|at|in|with))', 'meat', 'You can eat it, and eat is inside m-eat.'],
  ['(\\b(?:i|we|he|she|they|you|and|sara|ryan) )(eight)(?= (?:a|an|the|some|my|lunch|dinner|breakfast|pizza|cake|rice|chicken|ice|fish|it|all)\\b)', 'ate', 'I eat today, I ate yesterday. Eight is the number.'], ['(\\b(?:at|am|is|are|have|has) )(ate)\\b', 'eight', 'Eight is the number. I ate means I had food.'],
  ['(\\b)(hour)(?= (?:house|school|car|teacher|family|class|team|city|friends?|dog|cat|home|new|room|bags?)\\b)', 'our', 'Our house is the house of us. An hour is 60 minutes.'], ['(\\b(?:an|half an) )(our)\\b', 'hour', 'An hour is 60 minutes. The h is quiet.'], ['(\\b(?:two|three|four|five|six|seven|eight|nine|ten|many|\\d+) )(ours)\\b', 'hours', 'An hour is 60 minutes. The h is quiet.'],
  ['(\\bthe )(son)(?= (?:shines|shone|rises|sets|is (?:hot|shining|yellow|up|bright))\\b)', 'sun', 'The sun is in the sky. A son is a boy in the family.'], ['(\\b(?:i|we|you|he|she|they|it) )(wood)\\b', 'would', 'Wood comes from trees. Would is a helper word.'],
  ['(\\b(?:go|went|walk|walked|ran|run|look|looked|fly|flew|drive|drove|climbed) )(threw)\\b', 'through', 'We go through a door. He threw a ball.'], ['(\\b(?:i|he|she|we|they|you) )(through)(?= (?:the|a|my|it|his|her)\\b)', 'threw', 'He threw the ball. We go through a door.', null, /\b(?:at|with|to|for|from|and|see|sees|saw|take|took|takes|help|helped|helps|let|lets|get|gets|got|show|shows|showed|lead|leads|led|than|like|send|sent|carry|carried|bring|brought) you $/],
  // real words, but not the ones he means
  ["(\\b(?:i|we|you|they|don't|didn't) )(now)(?= (?:the|that|how|him|her|what|where|why|who|when|your|my|all|it|about)\\b)", 'know', 'Now is this minute. Know has a quiet k: k-now.', null, null, 'hush'],
  ['(\\b(?:threw|kicked|hit|put|pushed|looked|saw|came|passed|went|walked|ran) (?:the|a|my|his|her|it|out)(?: \\w+)? )(threw)(?= (?:the|a|my|it)\\b)', 'through', 'We go through a door. He threw a ball.'],
  ['(\\b(?:my|your|his|her|our) )(farther)\\b', 'father', 'Father is in your family. Farther means a longer way.', null, null, 'sticky'], ['(\\b(?:my|your|his|her|long|short|black|brown|curly) )(hare)\\b', 'hair', 'Hair is on your head. A hare is a wild animal.'],
  ['(\\b(?:my|your|his|her|its) )(moth)\\b', 'mouth', 'We eat with the mouth. A moth flies at night.', null, null, 'nibbler'], ['(\\bon the )(flour)\\b', 'floor', 'We walk on the floor. Flour is for bread.'], ['(\\b(?:beautiful|red|pretty|yellow|pink|nice|smell the|garden) )(flour)\\b', 'flower', 'A flower grows in the garden. Flour is for bread.'],
  ['(\\b(?:am|was|is|are|were|very|so|really|feel|felt|too) )(exited)\\b', 'excited', 'Excited has a c after the x: ex-ci-ted.', null, null, 'nibbler'], ['(\\b(?:very|so|really|is|was|an) )(exiting)\\b', 'exciting', 'Exciting has a c after the x: ex-ci-ting.', null, null, 'nibbler'],
  ['(^|[.!?] )(finely)\\b', 'finally', 'Finally means at the end: fi-nal-ly.'], ['(^|[.!?] |\\b(?:i|we|he|she|they|and) )(sometime)\\b', 'sometimes', 'Sometimes ends with an s.', null, null, 'nibbler'],
  ['(\\b(?:in|to|at|from) the )(bark)\\b(?! of)', 'park', 'We play in the park. A dog can bark.', null, null, 'flipper'], ['(\\bi )(sink)(?= (?:that|it|he|she|we|you|so|the|my|this|they|about)\\b)', 'think', 'We think with the head. A ship can sink.'], ['(\\b)(sank)(?= (?:you|god|allah)\\b)', 'thank', 'Thank you! Sank means went down in the water.'],
  ['(\\b(?:the|a|my|our|this|next|first|last|english|math|science|arabic) )(lessen)\\b', 'lesson', 'A lesson is at school. To lessen is to make less.'], ['(\\b(?:my|his|her|your|new|wear|wore|our|their|clean|old|warm|nice) )(cloths)\\b', 'clothes', 'We wear clothes. Cloths are for cleaning.', null, null, 'nibbler'], ['(\\bthe )(forth)\\b', 'fourth', 'Four is inside four-th.', null, null, 'nibbler'],
  ['(\\b(?:i|we|you|he|she|they) )(cloud)\\b', 'could', 'Could is a helper word. A cloud is in the sky.', null, null, 'swapper'], ['(\\b)(dose)(?= (?:he|she|it|the|your|his|her|not|this|that|my)\\b)', 'does', 'Do, does. A dose is for medicine.', null, null, 'swapper'],
  ['(\\b(?:gift|present|letter|message|came|come|comes|am|are|far|back|away|home|book|call) )(form)(?= (?:my|the|his|her|our|your|school|home|you|me|him|them|work)\\b)', 'from', 'Look at the order: f-r-o-m.', null, null, 'swapper'],
  ['(\\b(?:for|eat|ate|have|had|my|after|before|cook|cooked|our|eating) )(diner)\\b', 'dinner', 'Din-ner has two of the letter n.', null, null, 'twinzy'], ['(\\b)(hopping)(?= (?:that|for|you|to (?:see|go|be|get|win|have|play|visit|meet|buy|find|become|learn|travel|pass|do|make))\\b)', 'hoping', 'Hope, hoping. A rabbit is hopping.', null, null, 'twinzy'], ['(\\b)(stared)(?= (?:to|playing|running|eating|reading|crying|walking|raining|working|laughing|swimming)\\b)', 'started', 'Started has start inside.', null, null, 'nibbler'],
  ['(\\b(?:am|was|is|are|were|very|so|feel|felt|too|i\'m) )(tried)\\b', 'tired', 'Tired wants to sleep. Tried comes from try.', null, null, 'swapper'], ['(\\b(?:i|we|he|she|they) )(tired)(?= to\\b)', 'tried', 'Try, tried. Tired wants to sleep.', null, null, 'swapper'], ['(\\b(?:be|very|so|keep) )(quit)\\b', 'quiet', 'Quiet means no noise: qui-et.', null, null, 'nibbler'],
  ["(\\b(?:am|was|is|feel|felt|so|very|get|got|i'm) )(board)\\b", 'bored', 'Bored has nothing to do. A board is flat.', null, /\bon $/], ['(\\b(?:my|her|his) )(dairy)\\b', 'diary', 'You write in a di-a-ry. Dairy is about milk.', null, null, 'swapper'],
  ['(^|[.!?] )(were|wear)(?= (?:is|are|do|did|does|was|can)\\b)', 'where', 'Where asks about a place. It has here inside: w-here.'], ['(\\b(?:know|see|find|ask|asked|remember) )(were|wear)(?= (?:he|she|it|you|we|they|the|my)\\b)', 'where', 'Where asks about a place. It has here inside: w-here.'],
  ['(\\b(?:in|at|to|of|with|for|near|from) )(are)(?= (?:house|school|car|teacher|family|class|team|city|friends?|dog|cat|home|new|room|bags?|country|garden)\\b)', 'our', 'Our house is the house of us.'], ['(^|[.!?] )(are)(?= (?:house|car|teacher|class|team|city|garden|room) (?:is|was|has|had|won)\\b)', 'our', 'Our house is the house of us.'],
  ['(\\b(?:at|last|good|every|all) )(knight)\\b', 'night', 'The night is dark. A knight wears armor.'], ['(\\b(?:i|he|she|we|they|you) )(red)(?= (?:a|the|my|it|this|that|books?|stories|about|many|two|three|to)\\b)', 'read', 'We read a book. Red is a color.'], ['(\\b(?:wind|he|she|i|we|they) )(blue)(?= (?:out|the|away|up|hard|it|very)\\b)', 'blew', 'The wind blew. Blue is a color.'],
  ['(\\b(?:the|a|long|busy) )(rode)\\b', 'road', 'A car goes on the road. I rode my bike.'], ['(\\b(?:i|he|she|we|they) )(road)(?= (?:a|the|my|his|her|our|on|in|to)\\b)', 'rode', 'Ride, rode. A car goes on the road.'], ['(\\b(?:my|his|her) )(ant)(?= (?:is|has|and|gave|came|lives|made|likes|loves|\\w+ed)\\b)', 'aunt', 'Aunt is in your family. An ant is very small.', null, null, 'nibbler'],
  ['(\\b)(pear|pare)(?= of (?:shoes|socks|glasses|gloves|pants|jeans|scissors|boots)\\b)', 'pair', 'A pair is two. There is air in p-air.'], ['(^|[.!?] )(deer)(?= (?:mom|dad|grandma|grandpa|friend|teacher|sir|mr|mrs|sara|ryan)\\b)', 'dear', 'Dear starts a letter. A deer is an animal.'],
  ['(\\b(?:has|have|had) an? (?:\\w+ )?)(tale)\\b', 'tail', 'An animal has a tail. A tale is a story.'], ['(\\b)(its)(?= (?:red|blue|green|yellow|black|white|pink|big|small|nice|good|great|beautiful|delicious|easy|hard|amazing|funny)(?: and (?:i|it|we|very|so|has|is)\\b|[.!?]|$))', "it's", "It is gets short: it's.", null, /\b(?:of|in|for|with|at|by|on|to|than|and) $/],
  // small slips a teacher always sees
  ['(\\bthere )(is)(?= (?:too many|many|two|three|four|five|six|seven|eight|nine|ten|\\d\\d+)\\b)', 'are', 'More than one, so there are.'], ["(\\b(?:my|his|her|our|your) )(teacher|friend|brother|sister|mom|dad|mother|father|uncle|aunt|cousin|grandmother|grandfather|grandma|grandpa|cat|dog|school)(?= names? (?:is|are|was)\\b)", "$&'s", 'It belongs to someone, so we add the little mark and an s.'],
  ["(\\b(?:my|his|her|our|your) )(teacher|friend|brother|sister|mom|dad|mother|father|uncle|aunt|cousin|grandmother|grandfather|grandma|grandpa)(?= (?:birthday|house|car|room|phone|bike|job)\\b)", "$&'s", 'It belongs to someone, so we add the little mark and an s.'],
  ['(\\b(?:my|his|her) (?:father|dad|brother|uncle|grandfather|grandpa|teacher|friend) )(he)(?= (?:is|was|has|had|likes|loves|works|goes|plays|can)\\b)', '', 'One is enough: my father is, or he is.', null, /\b(?:told|tell|tells|asked|think|thinks|know|knows|said|says|showed|sure|that|gave|like|likes|when|because|if)\b[^.!?]*$/], ['(\\b(?:my|his|her) (?:mother|mom|sister|aunt|grandmother|grandma|teacher|friend) )(she)(?= (?:is|was|has|had|likes|loves|works|goes|plays|can)\\b)', '', 'One is enough: my mother is, or she is.', null, /\b(?:told|tell|tells|asked|think|thinks|know|knows|said|says|showed|sure|that|gave|like|likes|when|because|if)\b[^.!?]*$/],
  // what gets lost on the way from Arabic: I want play, I have nine years, I went to home
  ['(\\b(?:want|wants|wanted|like|likes|love|loves|learned|hope|decided) )(go|eat|see|buy|be|get|make|read|become|have|do|learn|visit|swim|write|play|draw|know|come|take|give|find|bring|sleep|sit|speak|tell|say|meet|open|fly|climb|build)(?= |[.!?,]|$)', 'to $&', 'A little word is lost: we want to play, we like to eat.', null, /\b(?:just|look|looks|looked|sound|sounds|feel|feels) like $|\blike (?:to|and|or) /],
  ['(\\bi )(have)(?= (?:\\d+|six|seven|eight|nine|ten|eleven|twelve) years?(?: old|[.!?,]|$))', 'am', 'We say: I am nine years old.'], ['(\\b(?:go|goes|going|went|come|comes|came|get|got|walk|walked|run|ran|back) )(to home)\\b', 'home', 'We go to school, but we go home. No to here.'],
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
    if (prev && prev.b === t.a && /^\d+$/.test(prev.x) && /^(st|nd|rd|th|am|pm|s|m|g|d|h|x|kg|km|cm|mm|ml|k)$/.test(low)) return;                       // 3rd, 5pm, 10km
    start = false; inSent++;
    if (low === 'i' || /^i'/.test(low)) { if (w[0] === 'i' && !(prev && /^(letter|the|an|silent)$/.test(prev.low))) push(t.a, t.b, 'shrinky', 'capI', ['I' + w.slice(1)], 'The word I is always a capital letter.'); return; }
    if (low === 'wont' && tok[i + 1] && /^(to|a|an|some|my|the|it|more|new)$/.test(tok[i + 1].low)) { push(t.a, t.b, 'copycat', 'pair', [like('want')], "I want something. Won't means will not."); return; }
    if (CONTR[low]) { push(t.a, t.b, 'shrinky', 'apos', [first ? Cap(CONTR[low]) : CONTR[low]], 'A letter is lost here, so we need the little mark.'); return; }
    if (low === 'lets' && first && tok[i + 1] && VERBS.has(tok[i + 1].low)) { push(t.a, t.b, 'shrinky', 'apos', ["Let's"], "Let us gets short: let's."); return; }
    if (ODD[low]) { push(t.a, t.b, 'tailer', 'odd', [like(ODD[low])], ['wanna', 'gonna'].includes(low) ? 'We say it like that, but we write two words.' : 'This word is a rebel. It changes in its own way.'); return; }
    const base = low.replace(/'s$/, ''), ok = DICT.has(low) || made(low) || HUSH.has(low) || SHORT.has(low) || CAPS.has(base) || (base !== low && DICT.has(base)) || DICT.has(low.replace(/'$/, ''));
    const called = [1, 2, 3, 4].some(k => tok[i - k] && /^(name|names|named|called|name's)$/.test(tok[i - k].low)), capAt = k => tok[k] && /^[A-Z][a-z]/.test(tok[k].x), title = (tok[i + 1] && /^(of|the|and)$/.test(tok[i + 1].low) && (capAt(i + 2) || capAt(i + 3))) || (prev && /^(of|the|and)$/.test(prev.low) && (capAt(i - 2) || capAt(i - 3)));
    if (!ok) {
      if (!up && !KID[low] && prev && called && (/^(is|named|name's)$/.test(prev.low) || (prev.low === 'called' && tok[i - 2] && /^(boy|girl|man|woman|friend|cat|dog|brother|sister|cousin|teacher|king|prince|princess|robot|city|country|village|town|am|is|was)$/.test(tok[i - 2].low)))) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A name starts with a capital letter.'); return; }
      const pair = KID[low] ? (KID[low].includes(' ') ? KID[low] : '') : PAIR[low] || '', two = pair || (!KID[low] && low.length > 4 && !(up && !first) ? joined(low, up) : ''), sug = TH.suggest(low), near = sug.length ? TH.near(TH.sounds(sug[0].toLowerCase()), low) : 9;
      if (two && (pair || near >= 0.75)) { push(t.a, t.b, 'sticky', 'glue', [first ? Cap(two) : two], 'These are two words, so they need a space.'); return; }
      if (up && (!first && !KID[low] || !sug.length || (near > 0.8 && !KID[low] && tok[i + 1] && /^(is|was|has|had|went|and|said|says|can|will|likes|loves|plays|lives|wants|eats|goes|came|asked|told|thinks|knows)$/.test(tok[i + 1].low)))) return;     // a name nobody told us about
      push(t.a, t.b, '', 'spell', sug.map(s => first || (up && sug.length) ? Cap(s) : s), sug.length ? '' : 'I do not know this word. Is it right?');
      return;
    }
    if (!up && prev && prev.low === 'named' && !/^(after|the|by|for|as|a|an|my|his|her|our|it|him|them|in|on)$/.test(low)) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A name starts with a capital letter.'); return; }
    if (CAPS.has(base) && !BOTH.has(base) && !up) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A name starts with a capital letter.'); return; }
    if (BOTH.has(base) && !up && (base === 'march' || base === 'may' || base === 'august') && prev && /^(in|since|until|last|next)$/.test(prev.low)) { push(t.a, t.b, 'shrinky', 'name', [Cap(w)], 'A month is a name, so it starts with a capital letter.'); return; }
    if (first && !up) { push(t.a, t.b, 'shrinky', 'start', [Cap(w)], 'A sentence starts with a capital letter.'); return; }
    if (up && !first && !called && !title && !CAPS.has(base) && !BOTH.has(base) && w.length > 1 && !(tok[i + 1] && /^[A-Z][a-z]/.test(tok[i + 1].x)) && !(prev && prev.w && /^[A-Z][a-z]/.test(prev.x) && i > 1) && w !== w.toUpperCase() && !(prev && /["'(:]/.test(prev.x)) && !/^(mom|dad|mum|mother|father|mommy|daddy|mummy|granny|grandma|grandpa|grandmother|grandfather|mr|mrs|dr|uncle|aunt|earth|moon|sun|god|prophet|tv|ok)$/.test(base) && !(base === 'end' && prev && prev.low === 'the')) { push(t.a, t.b, 'shrinky', 'nocap', [low], 'No capital letter in the middle of a sentence.'); return; }
    if (prev && prev.w && prev.low === low && !/^(that|had|very|so|bye|no|ha|yes|really|blah|yum|go)$/.test(low)) { push(prev.b, t.b, 'sticky', 'twice', [''], 'This word is here two times.'); return; }
    const nx = tok[i + 1];
    if ((low === 'a' || low === 'an') && nx && nx.w && !/^(and|or|is|in|on|at|as|if|of|it|are|am|us|up|out|off|into|a|an)$/.test(nx.low)) {
      const v = nx.low.length === 1 ? /[aefhilmnorsx]/.test(nx.low) : /^(hour|honest|honor|heir)/.test(nx.low) || (/^[aeiou]/.test(nx.low) && !/^(one|once|uni|use|used|useful|usual|euro|ufo|u$)/.test(nx.low));
      if (v && low === 'a') push(t.a, t.b, 'nibbler', 'an', [like('an')], `The next word starts with a vowel sound, so we say ${YES('an ' + nx.x)}.`);
      if (!v && low === 'an') push(t.a, t.b, 'sticky', 'a', [like('a')], `The next word does not start with a vowel sound, so we say ${YES('a ' + nx.x)}.`);
      return;
    }
    // small grammar slips: he go, my mom like, didn't went, yesterday I go, two cat
    const p1 = prev && prev.w ? prev.low : '', p2 = tok[i - 2] && tok[i - 2].w ? tok[i - 2].low : '', p3 = tok[i - 3] && tok[i - 3].w ? tok[i - 3].low : '';
    const who = x => /^(i|you|he|she|it|we|they|me|him|her)$/.test(x) || ONE.has(x) || PEOPLE.has(x), det = /^(my|his|her|our|their|your|the)$/, k0 = det.test(p2) ? 3 : /^(best|little|big|older|younger|new|old|baby|pet)$/.test(p2) && det.test(p3) ? 4 : 0, bf = k0 && tok[i - k0] && tok[i - k0].w ? tok[i - k0].low : '', join = /^(and|or|with|for|from|of|like|by|at|on|in|than)$/;
    const he = (p1 === 'he' || p1 === 'she') && !AUX.has(p2) && !(p2 === 'and' && who(p3)) || p1 === 'it' && (!p2 || /^(and|but|because|so|then|when|if)$/.test(p2)) && !/^(let|make|made|see|saw|help)$/.test(p3), mine = ONE.has(p1) && !!k0 && !AUX.has(bf) && !join.test(bf) || PEOPLE.has(p1) && !AUX.has(p2) && !join.test(p2);
    const then = p2 === 'yesterday' || (/^(week|night|year|month|friday|saturday|sunday|weekend)$/.test(p2) && p3 === 'last');
    if (/^(i|we|they|he|she)$/.test(p1) && VERBS.has(low) && low !== 'have' && then) { push(t.a, t.b, 'tailer', 'past', [ed(low)], `It is in the past, so we write ${YES(ed(low))}.`); return; }
    let q0 = i; while (q0 > 0 && !/^(?:[.!?]+|\n)$/.test(tok[q0 - 1].x)) q0--; const asks = /^(what|where|when|why|how|who|which|whose|did|does|do|can|will|could|would|should|is)$/.test(tok[q0].low) && tok.slice(q0, i).some(x => /^(did|does|do|can|will|could|would|should|didn't|doesn't|don't|can't|won't)$/.test(x.low)) || low === 'like' && !(nx && nx.w);
    if ((he || mine) && VERBS.has(low) && !asks) { push(t.a, t.b, 'tailer', 'he', [s3(low)], `He, she and it need an s: ${YES(s3(low))}. Or is it in the past? Then write ${YES(ed(low))}.`); return; }
    if (/^(didn't|did|don't|doesn't)$/.test(p1) || (p1 === 'not' && /^(did|do|does)$/.test(p2)) || (/^(i|you|he|she|it|we|they)$/.test(p1) && /^did$/.test(p2))) {
      const b = BASE[low] || (/ed$/.test(low) ? [low.slice(0, -2), low.slice(0, -1), low.slice(0, -3), low.slice(0, -3) + 'y'].find(x => REG.has(x)) : '');
      if (b) { push(t.a, t.b, 'tailer', 'did', [b], `Did already says it is the past, so we write ${YES(b)}.`); return; }
    }
    if (/^(can|can't|could|couldn't|will|won't|would|should|must|to)$/.test(p1) && BASE[low] && !/^(saw|left|felt|found)$/.test(low)) { push(t.a, t.b, 'tailer', 'can', [BASE[low]], `After ${YES(p1)} the verb does not change: ${YES(BASE[low])}.`); return; }
    if (NOUN.has(low) && !(nx && (nx.low === 'and' && low === 'animal' || /^(baby|animal|toy|car|city|house|school|star|flower|story|girl|boy|book|word|picture|water|apple|student|teacher|horse|bus|box|table|window|door|day|hour|minute|week|month|year)$/.test(low) && /[^s]s$/.test(nx.low) && !/^(is|was|has|this|his|its|us|as|does|goes|always|sometimes|yes)$/.test(nx.low))) && !(nx && nx.w && /^(\w+s|old|book|house|box|bus|bag|game)$/.test(nx.low) && NOUN.has(nx.low.replace(/s$/, ''))) && plural(low) !== low && (/^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|many|these|those|few)$/.test(p1) || (prev && /^\d+$/.test(prev.x) && +prev.x > 1))) { push(t.a, t.b, 'tailer', 'many', [plural(low)], `More than one, so we write ${YES(plural(low))}.`); }
  });
  const flat = text.toLowerCase().replace(/\n/g, ' ');
  for (const [pat, to, msg, needs, not, sp] of RULES) {
    if (needs && !needs.test(flat)) continue;
    const r = new RegExp(pat, 'g'); let g;
    while ((g = r.exec(flat))) {
      const a = g.index + g[1].length, b = a + g[2].length, up = /[A-Z]/.test(text[a]), fix = to.replace('$&', g[2]); if (not && not.test(flat.slice(0, a))) continue;
      if (pat.includes('(your)') || pat.includes('(for)')) { if (/^ (?:so|very|really|always) [a-z]+ (?:hand|bag|friend)/.test(flat.slice(b))) continue; }
      if (/^(?:am|is|are|were|have|doesn't)$/.test(fix) && /\b(and|if|or|nor) $/.test(flat.slice(0, g.index))) continue;
      if (g[2] === 'is' && /\b(of|and) (?:you|them|we|they) $/.test(flat.slice(0, a))) continue;
      push(a, fix ? b : b + 1, sp || (fix.includes("'") || g[2].includes("'") ? 'shrinky' : /^to /.test(to) ? 'nibbler' : /^(on|in|at|for|since|am|is|are|were|have|doesn't|the best|home|)$/.test(fix) ? 'tailer' : 'copycat'), 'pair', [up && fix ? Cap(fix) : fix], msg);
      if (g[0] === '') r.lastIndex++;
    }
  }
  const last = tok[tok.length - 1], lastWord = words[words.length - 1];
  if (!/[.!?]/.test(text.slice(lastWord.b)) && !/[.!?,\n]\s*(?:love|from|your friend|yours|best wishes|bye)\b[^.!?]{0,30}$/i.test(text)) { push(last.b, last.b, 'shrinky', 'end', ['.', '?', '!'], 'Put a mark at the end of the sentence.'); if (inSent) sents++; }
  // a question that ends with a full stop
  const parts = text.split(/([.!?]+)/); let at = 0;
  for (let i = 0; i < parts.length; i += 2) {
    const s = parts[i], mark = parts[i + 1] || '', q = s.trim();
    if (mark === '.' && /^(?:when (?:is|are|was|were|do|does|did|can|will)|(?:what|where|who|why|how|which|does|did|can|is|are|will|could|would) (?:is|are|was|were|do|does|did|can|will|you|he|she|it|they|we|i|the|many|much|old|my|your|this|that|there|time|color|happened|happens)|do (?:you|we|they|i|people|children|your (?:mom|dad|parents|friends?|brothers?|sisters?)))\b/i.test(q) && !/^(when|where|what|who|how) (?:i|he|she|it|we|they|the)\b/i.test(q)) push(at + s.length, at + s.length + 1, 'shrinky', 'ask', ['?'], 'This is a question, so it needs a question mark.');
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
