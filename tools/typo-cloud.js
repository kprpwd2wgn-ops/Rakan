// «صائدو الأخطاء Typo Hunters» في كلاودفلير (https://typo.almuhimma.workers.dev). الخدمة هي src/robo/worker.js بإعدادات src/typo/wrangler.jsonc.
//   node tools/typo-cloud.js           بعد الدفع إلى GitHub: يطلب منها أن تأخذ الإصدار الآن، وينتظره (٢٠ دقيقة على الأكثر)، ثم يقارن كل ملف بهذا المجلد
//   node tools/typo-cloud.js check     يقارن فقط
//   node tools/typo-cloud.js index     بلا إنترنت: هل typo-hunters/site.json هو فهرس ملفات هذا المجلد؟ إن لم يكن: python3 src/build.py typo
//   node tools/typo-cloud.js local <مجلد فيه npm i miniflare> [الملف المضغوط قبل رفعه]     يشغّل الخدمة هنا ويفحصها قبل رفعها (نحو ربع دقيقة)
// هي أوامر tools/read-cloud.js نفسها، لبرنامج آخر وعنوان آخر.
process.env.PROGRAM = 'typo-hunters'; process.env.BUILD = 'typo'; process.env.SITE = process.env.SITE || 'https://typo.almuhimma.workers.dev'; process.env.PORT = process.env.PORT || '9341';
require('./read-cloud.js');
