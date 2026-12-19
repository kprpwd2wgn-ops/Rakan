/* Read with Sara & Ryan — the Arabic of words, hidden until he taps a word (she asked on 19 Dec 2026:
   «عند الكلمات الترجمه مخفيه اذا ضغطت على الكلمه تظهر لي»).
   A story's own word list (ar in stories.js) comes first, then a word Claude explained, then this list:
   every word of the reading secrets and every word of the six stories. Only shown, never spoken. */
window.RS = window.RS || {};

RS.arw = {
  /* short vowels, sh, ch, th, wh, ph */
  cat: 'قطة', map: 'خريطة', bed: 'سرير', red: 'أحمر', sit: 'يجلس', pig: 'خنزير', hot: 'حار', dog: 'كلب', cup: 'كوب', sun: 'شمس',
  ship: 'سفينة', shop: 'محل', shell: 'صدفة', sheep: 'خروف', fish: 'سمكة', dish: 'طبق', brush: 'فرشاة', wish: 'أمنية',
  chip: 'رقاقة بطاطس', chin: 'ذقن', cheese: 'جبن', lunch: 'غداء', much: 'كثير', teacher: 'معلم', catch: 'يمسك', kitchen: 'مطبخ',
  think: 'يفكر', three: 'ثلاثة', bath: 'استحمام', math: 'رياضيات', this: 'هذا', that: 'ذلك', mother: 'أم', with: 'مع',
  what: 'ماذا', when: 'متى', where: 'أين', why: 'لماذا', which: 'أي', white: 'أبيض', whale: 'حوت', wheel: 'عجلة',
  phone: 'هاتف', photo: 'صورة', dolphin: 'دلفين', elephant: 'فيل', alphabet: 'الحروف الأبجدية', graph: 'رسم بياني',
  /* ck, ng, nk, qu, x */
  back: 'خلف / ظهر', duck: 'بطة', clock: 'ساعة', sock: 'جورب', black: 'أسود', stick: 'عصا', rocket: 'صاروخ', chicken: 'دجاجة',
  king: 'ملك', long: 'طويل', ring: 'خاتم / يرن', swing: 'أرجوحة', pink: 'وردي', bank: 'بنك', drink: 'يشرب',
  queen: 'ملكة', quick: 'سريع', quiet: 'هادئ', question: 'سؤال', box: 'صندوق', fox: 'ثعلب', six: 'ستة', taxi: 'سيارة أجرة',
  /* magic e */
  cake: 'كعكة', game: 'لعبة', bike: 'دراجة', time: 'وقت', home: 'بيت', nose: 'أنف', cute: 'لطيف', these: 'هذه / هؤلاء',
  cap: 'قبعة', cape: 'رداء', kit: 'طقم أدوات', kite: 'طائرة ورقية', hop: 'يقفز', hope: 'يأمل', cub: 'شبل', cube: 'مكعب',
  pin: 'دبوس', pine: 'شجرة صنوبر', not: 'ليس / لا', note: 'ملاحظة', tap: 'ينقر', tape: 'شريط لاصق', tub: 'حوض', tube: 'أنبوب',
  /* letter teams */
  rain: 'مطر', train: 'قطار', wait: 'ينتظر', paint: 'يلوّن', day: 'يوم', play: 'يلعب', stay: 'يبقى', say: 'يقول',
  tree: 'شجرة', see: 'يرى', green: 'أخضر', sleep: 'ينام', eat: 'يأكل', sea: 'بحر', read: 'يقرأ',
  boat: 'قارب', coat: 'معطف', road: 'طريق', soap: 'صابون', snow: 'ثلج', slow: 'بطيء', yellow: 'أصفر', window: 'نافذة',
  night: 'ليل', light: 'ضوء', high: 'عالٍ', right: 'صحيح / يمين', bright: 'ساطع', flight: 'رحلة طيران', fight: 'يتشاجر', sight: 'منظر',
  yes: 'نعم', my: 'لي (مثل: كتابي)', fly: 'يطير', sky: 'سماء', happy: 'سعيد', baby: 'طفل رضيع', funny: 'مضحك',
  moon: 'قمر', food: 'طعام', spoon: 'ملعقة', zoo: 'حديقة الحيوان', book: 'كتاب', look: 'ينظر', good: 'جيد', foot: 'قدم',
  out: 'خارج', house: 'منزل', mouth: 'فم', cloud: 'سحابة', cow: 'بقرة', now: 'الآن', down: 'إلى الأسفل', brown: 'بني',
  coin: 'عملة معدنية', oil: 'زيت', point: 'يشير', voice: 'صوت', boy: 'ولد', toy: 'لعبة أطفال', enjoy: 'يستمتع', oyster: 'محار',
  saw: 'رأى', draw: 'يرسم', paw: 'كف الحيوان', straw: 'مصاصة', august: 'أغسطس', sauce: 'صلصة', ball: 'كرة', talk: 'يتكلم',
  new: 'جديد', grew: 'نما / كبر', chew: 'يمضغ', drew: 'رسم', few: 'قليل', blue: 'أزرق', true: 'صحيح', glue: 'غراء',
  /* bossy r */
  car: 'سيارة', star: 'نجمة', park: 'حديقة عامة', farm: 'مزرعة', shark: 'سمك القرش', garden: 'حديقة', arm: 'ذراع', dark: 'مظلم',
  fork: 'شوكة', horse: 'حصان', corn: 'ذرة', storm: 'عاصفة', short: 'قصير', morning: 'صباح', more: 'أكثر', store: 'متجر',
  her: 'لها / هي', sister: 'أخت', water: 'ماء', bird: 'طائر', girl: 'بنت', first: 'أول', turn: 'دور / يدور', purple: 'بنفسجي',
  chair: 'كرسي', hair: 'شعر', fair: 'عادل', care: 'يهتم', share: 'يشارك', scare: 'يخيف', hear: 'يسمع', near: 'قريب',
  /* soft c and g, quiet letters, wild old words */
  city: 'مدينة', face: 'وجه', ice: 'جليد', rice: 'أرز', pencil: 'قلم رصاص', place: 'مكان', circle: 'دائرة', fancy: 'أنيق',
  giant: 'عملاق', page: 'صفحة', gym: 'صالة رياضة', orange: 'برتقالة / برتقالي', large: 'كبير', huge: 'ضخم', bridge: 'جسر', badge: 'شارة',
  knee: 'ركبة', knife: 'سكين', know: 'يعرف', write: 'يكتب', wrong: 'خطأ', lamb: 'خروف صغير', climb: 'يتسلق', thumb: 'إبهام',
  kind: 'لطيف', find: 'يجد', child: 'طفل', wild: 'بري', old: 'قديم / كبير في السن', cold: 'بارد', gold: 'ذهب', most: 'الأكثر',
  /* end sounds */
  jumped: 'قفز', looked: 'نظر', helped: 'ساعد', played: 'لعب', opened: 'فتح', called: 'نادى', wanted: 'أراد', needed: 'احتاج',
  station: 'محطة', action: 'حركة', vacation: 'إجازة', nation: 'دولة / أمة', picture: 'صورة', nature: 'الطبيعة', future: 'المستقبل', adventure: 'مغامرة',
  table: 'طاولة', little: 'صغير', apple: 'تفاحة', candle: 'شمعة', bubble: 'فقاعة', turtle: 'سلحفاة', middle: 'وسط',
  /* big words */
  rabbit: 'أرنب', picnic: 'نزهة', magnet: 'مغناطيس', napkin: 'منديل', sunset: 'غروب الشمس', winter: 'شتاء', fantastic: 'رائع', hamburger: 'همبرغر',
  football: 'كرة القدم', sunflower: 'دوار الشمس', rainbow: 'قوس قزح', birthday: 'عيد ميلاد', classroom: 'فصل دراسي', homework: 'واجب منزلي',
  playground: 'ساحة لعب', toothbrush: 'فرشاة أسنان', snowman: 'رجل الثلج', butterfly: 'فراشة',
  unhappy: 'غير سعيد', unkind: 'غير لطيف', unlock: 'يفتح القفل', unpack: 'يفرّغ الحقيبة', replay: 'يلعب مرة أخرى', reread: 'يقرأ مرة أخرى',
  rewrite: 'يكتب مرة أخرى', dislike: 'لا يحب', helpful: 'متعاون / مفيد', careless: 'مهمل', slowly: 'ببطء', kindness: 'لطف',
  taller: 'أطول', tallest: 'الأطول', jumping: 'يقفز', remember: 'يتذكر', wonderful: 'رائع جدًا', dinosaur: 'ديناصور', grasshopper: 'جندب', invitation: 'دعوة',
  /* heart words */
  the: 'الـ (أداة التعريف)', a: 'أداة نكرة (واحد)', to: 'إلى', do: 'يفعل', you: 'أنت / أنتم', of: 'مِن', said: 'قال', was: 'كان', they: 'هم', are: 'يكونون',
  were: 'كانوا', there: 'هناك', here: 'هنا', who: 'مَن', one: 'واحد', two: 'اثنان', once: 'مرة واحدة', eye: 'عين',
  come: 'يأتي / تعال', some: 'بعض', done: 'انتهى', love: 'يحب', have: 'يملك / عنده', give: 'يعطي', live: 'يعيش / يسكن',
  could: 'استطاع / يمكن', would: 'أودّ / سوف', should: 'ينبغي',
  people: 'ناس', because: 'لأن', friend: 'صديق', school: 'مدرسة', again: 'مرة أخرى', laugh: 'يضحك', enough: 'كافٍ', does: 'يفعل', many: 'كثير', any: 'أي',
  busy: 'مشغول', pretty: 'جميل', sure: 'متأكد', eight: 'ثمانية', great: 'رائع', break: 'يكسر / استراحة', through: 'عبر / من خلال',
  thought: 'فكّر / فكرة', buy: 'يشتري', women: 'نساء',
  /* the other words of the six stories */
  also: 'أيضًا', am: 'أكون', an: 'أداة نكرة (واحد)', and: 'و', ask: 'يسأل', at: 'عند / في', bam: 'بام! (صوت ضربة)', be: 'يكون',
  beautiful: 'جميل', bell: 'جرس', big: 'كبير', boats: 'قوارب', bring: 'يُحضر', but: 'لكن', can: 'يستطيع', "can't": 'لا يستطيع',
  class: 'الصف', close: 'يغلق / قريب', coming: 'قادم', cry: 'يبكي', dad: 'أبي', deep: 'عميق', did: 'فعل', "don't": 'لا (تفعل)',
  drinking: 'يشرب', each: 'كل واحد', every: 'كل', everyone: 'الجميع', faster: 'أسرع', fastest: 'الأسرع', feel: 'يشعر', flag: 'علم',
  found: 'وجد', from: 'من', front: 'الأمام', gate: 'بوابة', get: 'يحصل على / يجلب', getting: 'يصبح / يحصل على', go: 'يذهب', got: 'حصل على',
  grandfather: 'جدّ', happened: 'حدث', has: 'يملك / عنده', hi: 'مرحبًا', how: 'كيف', i: 'أنا', if: 'إذا', in: 'في', inside: 'داخل',
  is: 'يكون', it: 'هو / هي (للأشياء)', keep: 'يحتفظ / يستمر', knew: 'عرف', learn: 'يتعلم', let: 'يدع / يسمح', letter: 'حرف / رسالة',
  like: 'يحب / مثل', listen: 'يستمع', looks: 'ينظر / يبدو', make: 'يصنع', makes: 'يصنع', maybe: 'ربما', me: 'أنا / ـني', means: 'يعني',
  milk: 'حليب', mom: 'أمي', must: 'يجب', names: 'أسماء', no: 'لا', oh: 'أوه!', okay: 'حسنًا', on: 'على', open: 'يفتح / مفتوح',
  our: 'لنا (مثل: بيتنا)', outside: 'خارج', paper: 'ورق', peach: 'خوخة', plate: 'صحن', pull: 'يسحب', raining: 'تمطر', reader: 'قارئ',
  reading: 'يقرأ / القراءة', real: 'حقيقي', really: 'حقًا', ringing: 'يرن', river: 'نهر', rocks: 'صخور', says: 'يقول', scared: 'خائف',
  she: 'هي', shirt: 'قميص', show: 'عرض / يعرض', shows: 'يعرض', sides: 'جوانب', small: 'صغير', so: 'لذلك / جدًا', soft: 'ناعم',
  something: 'شيء ما', sounds: 'أصوات / يبدو', start: 'يبدأ', stop: 'يتوقف / قف', stopped: 'توقف', thank: 'يشكر', thanks: 'شكرًا',
  them: 'هم / لهم', then: 'ثم', those: 'أولئك / تلك', times: 'مرات', today: 'اليوم', together: 'معًا', too: 'أيضًا / جدًا', took: 'أخذ',
  try: 'يحاول', under: 'تحت', up: 'إلى الأعلى', usually: 'عادةً', very: 'جدًا', warm: 'دافئ', we: 'نحن', went: 'ذهب', wet: 'مبلل',
  will: 'سوف', word: 'كلمة', words: 'كلمات', world: 'العالم', wow: 'واو! (تعجب)', your: 'لك (مثل: كتابك)', yum: 'لذيذ!'
};
