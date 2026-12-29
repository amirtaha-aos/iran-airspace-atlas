# اطلس آسمان ایران | Iran Airspace Atlas

## اجرا

فایل `index.html` را در مرورگر باز کنید. نیازی به نصب یا ساخت پروژه نیست. داده‌ها، کد و کتابخانهٔ Leaflet در پوشهٔ پروژه هستند. لایهٔ ماهواره‌ای و پیش‌نمایش‌های رسانه‌ها به اینترنت و دسترسی به وب‌سایت ناشران نیاز دارند. برای ارائهٔ تک‌فایلی از `airspace-atlas.html` استفاده کنید.

- زبان آغازین سایت انگلیسی است. دکمهٔ «فارسی» در بالای صفحه زبان و جهت نمایش را تغییر می‌دهد و با English می‌توان برگشت.
- روی یکی از ۴۰ روز بزنید یا پخش را شروع کنید. پخش اصلی هر روز را ۵ ثانیه و حالت ارائه به‌طور پیش‌فرض ۲۰ ثانیه نمایش می‌دهد. رنگ نارنجی برای رویداد روز انتخابی و سبز برای گزارش‌های پیشین است. آمار پروازها مربوط به منطقه است.
- دکمهٔ جست‌وجو فهرست را با امکان مرتب‌سازی و جست‌وجوی دوزبانه باز می‌کند. روی فرودگاه یا کد آن در جدول رویدادها بزنید تا پنجرهٔ نقشه باز شود.
- روی تصاویر برای بزرگ‌نمایی بزنید. برای دیدن سه قاب از هر یک از ۱۸ محل توقف مهرآباد از فهرست بالای گالری استفاده کنید. در موبایل قاب‌ها را افقی ورق بزنید.
- از دکمهٔ دانلود جدول استفاده کنید یا فایل‌های `days-fa.csv` و `days-en.csv` را باز کنید.

## دامنه و اعتبار

این سایت ۹ اسفند ۱۴۰۴ تا ۱۹ فروردین ۱۴۰۵ را به‌صورت تاریخی بررسی می‌کند. ۳۷ ردیف منتخب برای ۱۹ محل شامل گزارش، ادعا، تصویر، رخداد و یک پیشنهاد هوانوردی است. آن‌ها را نباید تعداد حمله‌های مستقل دانست. جدول همهٔ حملات یا تلفات را پوشش نمی‌دهد. تصویر عمومی نقشه بازسازی هر روز جنگ نیست. گزارش مکان نظامی نزدیک فرودگاه به پایانهٔ مسافری تعمیم داده نشده است.

- گزارش‌های انتقال ناوگان، شناسایی مدل از تصویر و اطلاعات شرکت هواپیمایی سه نوع شاهد جدا هستند. برای پرواز انتقالی مشخص ایران‌ایرتور به مشهد، سند قابل انتساب به یک هواپیما پیدا نشد.
- شماره و بازهٔ زمانی سه اطلاعیهٔ روز نخست از بازنشرها استخراج شده است. ۲۸ گزارش روزانهٔ Expeditors، گزارش‌های Flightradar24 و دیگر منابع وضعیت تعطیلی را توضیح می‌دهند. این مجموعه آرشیو رسمی یا کامل نوتام نیست. برای برنامه‌ریزی پرواز استفاده نشود.
- ارقام Cirium پروازهای خروجی لغوشده یا انجام‌نشده در خاورمیانه را از ۲۸ فوریه تا ۶ آوریل در بر می‌گیرد. دو روز آخر خالی است. مقایسهٔ سالانهٔ پروازهای انجام‌شده و آمار قدیمی لغو در خاورمیانه و آفریقا دامنه‌های متفاوت دارند.
- حقوق تصاویر برای ناشران و پدیدآورندگان است. فقط پیش‌نمایش‌های بیرونی و پیوند منابع درج شده‌اند. نبود نمایش تصویر ممکن است به دسترسی شبکه یا تغییر نشانی ناشر مربوط باشد.

## Files and methods

Open `index.html`. English is the default; the language button switches to Persian. No build is required. Leaflet and data are local. Map tiles and publisher images require an internet connection. The map shows historical reports over a general Esri basemap. Its pixels do not change with the timeline. Do not use the project for navigation.

- `data.json` contains 352 OurAirports records, 40 calendar rows, bilingual event summaries, image references, notice summaries and source links. In event records the date follows the evidence category. A report, image or announcement may postdate an incident. The map groups adjacent bases with associated airfields.
- `data.js` mirrors the JSON in `window.PROJECT_DATA` so local files work without a fetch request. Keep these files synchronized after editing.
- `days-en.csv` and `days-fa.csv` contain the same daily export in both languages. Missing observations are blank. Some sources cover more than one day. Individual notices should not be inferred from bulletins. `airports.csv` contains the underlying airport directory.
- `app.js` handles bilingual presentation, timeline, selection, notices, charts and search. `style.css` controls responsive layout. Leaflet 1.9.4 is distributed under the license in `vendor/Leaflet-LICENSE.txt`.
- All comparison images at Mehrabad credit OnGeo Intelligence via Iran International. Image dates are 1, 5 and 11 March 2026. Comparing stands cannot establish the route or identity of an aircraft that has moved.


## ثبت هواپیماها و مسیرهای ایران‌ایرتور

در منوی رجیسترها، یک ردیف را انتخاب کنید. شماره‌های بالای نقشه پیام‌های ثبت‌شدهٔ همان هواپیما را به ترتیب زمانی نمایش می‌دهند. خط‌چین‌ها را می‌توانید خاموش کنید. زمان‌ها جهانی‌اند. ساعت ۰۶:۳۰ جهانی روز ۲۸ فوریهٔ ۲۰۲۶ مبنای مقایسه است و برابر ساعت ۱۰ تهران در روز ۹ اسفند است. نامشخص به معنی پرواز نکردن یا نبودن در مشهد نیست.

تاریخچهٔ عمومی فلایت‌رادار برای تأیید آخرین پرواز در آن تاریخ کافی نبود. ۲۰ رجیستر به ۱۹ بدنه مربوط است. رجیستر EP-MNM در ژوئیهٔ ۲۰۲۰ به EP-MDM تغییر کرده است. گزارش توقف لاهور از ۲۸ فوریه، زمان ورود یا مسیر انتقال EP-MDU را تعیین نمی‌کند.

## Iran Airtour evidence

The 20 public Flightradar24 identifiers include one previous registration. The public directory is not a contemporaneous fleet census. See the Flightradar24 and Planespotters links per row. The three aircraft with recovered signals were checked on 27 and 28 February. For eleven more, the search extended to 25 and 26 February. Five other airframes have pre-existing storage or withdrawal records. The review does not certify the last flight, landing or location at the cutoff.

- `iran-airtour.csv` lists the registrations and latest observations. `observed-legs.csv` contains eight callsign observations from 27 February UTC. The public flight-number directory was consulted at a later date. A matched route is an inference. It may have changed.
- The trace segments in the fleet array of `data.json` are derived from [adsb.lol’s historical archive](https://github.com/adsblol/globe_history_2026) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived trace data are available under the same license. Each daily release is linked in the app. We checked per-aircraft trace files by Mode S address and verified the registration where records existed. Trace fragments were split at gaps over ten minutes. Lines use sampled points at approximately 30-second intervals plus endpoints. Unobserved links are drawn separately. Foreign airport references are from OurAirports.

## ماهواره‌های مشهد | Mashhad imagery

بخش `#mashhad` شامل ۹ برش از محوطهٔ مسافری فرودگاه مشهد است. هر دو نما را با ابزارهای مشترک بزرگ کنید یا یک شماره را بزنید تا همان محل در دو تصویر مشخص شود. دایره‌ها محل چند نشانهٔ احتمالی را نشان می‌دهند. از روی آن‌ها نمی‌توان تعداد هواپیماهای ایران‌ایرتور را تعیین کرد. هر تصویر به‌صورت آفلاین در داده‌های سایت موجود است و پیوند به آرشیو و تصویر منبع دارد.

Nine offline PNG renders of the same passenger apron are embedded in `mashhad` in data.js and data.json. Microsoft Planetary Computer rendered the frames for a common geographic extent at 1008 × 896. Each record links to the original render and STAC item. Dates and times are local to Mashhad. The UTC timestamps refer to scene metadata. Numerical site labels identify approximate ground locations, never airframes. Coordinates are in rendered pixels from the top left. The markers are a separate interactive layer. The PNG download has no overlays. The two matched radar pairs use relative orbits 13 and 86. Do not equate returns with aircraft counts or infer airline movements from brightness changes.

Contains modified Copernicus Sentinel data (2026) via Microsoft Planetary Computer. Landsat 9 data courtesy of USGS.

## خواندن تحلیل‌ها

خلاصهٔ صفحه، نقشهٔ روزانه و نمودار به هم متصل‌اند. با انتخاب ستون، گزارش همان روز به‌روز می‌شود. در صفحه‌های کوچک، از «فهرست» برای جابه‌جایی بین بخش‌ها و از A+ برای بزرگ‌تر کردن نوشته‌ها استفاده کنید. فونت وزیرمتن داخل فایل سبک ذخیره شده است. مجوز آن در vendor/Vazirmatn-OFL.txt است.

نرخ هفتگی برابر با مجموع پروازهای انجام‌نشده تقسیم بر مجموع برنامهٔ هفت روز است. تعداد پروازهای انجام‌شده از تفاضل این دو عدد به دست می‌آید. دو بازهٔ مقایسه روزهای ۱ تا ۷ و ۳۲ تا ۳۸ هستند. روزهای ۳۹ و ۴۰ آمار پرواز ندارند.

## تحلیل هر روز و حالت ارائه

روز را روی نوار زمان یا نمودار انتخاب کنید. دکمهٔ «حالت ارائه» همان روز را در نمای بزرگ با دکمه‌های قبلی و بعدی باز می‌کند. با کلیدهای جهت یا Page Down و Page Up روز را عوض کنید. با Esc برگردید. در نسخهٔ فارسی، کلید چپ به روز بعد می‌رود. فایل‌های days-fa.csv و days-en.csv شامل متن روز، آمار، تغییرات و منابع هستند.

برای محاسبهٔ پروازهای انجام‌شده، تعداد انجام‌نشده‌ها از پروازهای برنامه‌ریزی‌شده کم شده است. اختلاف سهم‌ها بر حسب واحد درصد و بر اساس نسبت‌های گردنشده محاسبه می‌شود. در روز اول و دو روز آخر مقایسه ممکن نیست.

گزارش‌های نظامی فقط زمینهٔ تاریخی فراهم می‌کنند. کشورهایی که ایران در نامهٔ S/2026/341 نام برده، نمونه‌هایی از ادعاهای عبور هستند و ترتیب پرواز یا ارتباط با فرودگاه مشخصی را ثابت نمی‌کنند. شمارهٔ صفحه‌ها به نسخهٔ انگلیسی نامه مربوط است. تاریخ ثبت گزارش یا عکس می‌تواند با تاریخ حمله فرق داشته باشد. به دلیل هم‌پوشانی احتمالی، تعداد خسارت روزها با هم جمع نمی‌شود.

## مسیرهای هوایی روی نقشه

با انتخاب روز، نمای نقشه، فلش‌ها و فهرست گزارش‌ها عوض می‌شوند. در بخش «مسیرهای هوایی» از فهرست ۲۱ روز یا دکمهٔ «مسیر بعدی» استفاده کنید. انتخاب نام کشور زیر نقشه، آن را برجسته می‌کند. دکمهٔ «نمای مسیر» به گسترهٔ کامل برمی‌گردد. با خاموش‌کردن لایه، نقشه روی ایران متمرکز می‌شود.

فلش خط‌چین آبی فقط برای نمایش رابطهٔ مستند مبدأ و کشور هدف است. قوس‌های رفت و برگشت روز دوم برای خوانایی جدا شده‌اند. مشاهده در عراق در روز اول مستقل از پروازهای مبدأ اسرائیل نمایش داده می‌شود. رنگ کهربایی برای عبورهای گزارش‌شده یا ادعایی است. خط سبز برای رد پرواز تأییدشده در نظر گرفته شده است. هیچ‌یک از گزارش‌های موجود رد دقیق تا نقطهٔ اصابت را تأیید نمی‌کند. محل‌های گزارش‌شده با نشان مستقل روی نقشه مشخص می‌شوند. بعضی تاریخ‌ها تاریخ انتشار خبر یا تصویر هستند. فلش‌ها فقط در نمای کلی نمایش داده می‌شوند.

Boundaries use Natural Earth via world-atlas 2 at 1:110m. Shapes are simplified and intended for overview use. See vendor/world-atlas-LICENSE.txt. Flight symbols are illustrative. No flight track or strike assignment should be inferred from map geometry.

## ارائه با نقشهٔ زنده
در «حالت ارائه» پخش را بزنید. مدت هر روز را از پایین صفحه انتخاب کنید. با کلیدهای جهت یا انتخاب مستقیم تاریخ، پخش خودکار متوقف می‌شود. کلید Esc نقشه را به اطلس برمی‌گرداند. با فعال بودن تنظیم کاهش حرکت دستگاه، نشانگرها ثابت می‌مانند.
حلقهٔ قرمز محل حملهٔ گزارش‌شده در روز منتخب و زرد محل ادعای حمله است. روز تصویر، خبر با زمان نامعلوم، و تاریخ تقریبی به‌تنهایی برای چشمک‌زدن کافی نیستند. خط زرد ادعای عبور را نشان می‌دهد.
در روزهای ۱، ۲، ۲۲ و ۳۳ تصاویر برخاستن از ناو لینکلن مستندند. نماد دریای عرب جایگاه شماتیک است. قوس‌ها و زمان حرکت صرفاً برای نمایش جهت هستند. تخصیص یک پرواز به یک فرودگاه یا موقعیت واقعی ناو از این نقشه قابل استنتاج نیست. نمای بمب‌افکن‌های دوربرد در روزهای گزارش بی‌۲ و بی‌۱بی (۲ و ۳) با دکمهٔ جداگانه باز می‌شود.

## زوم خودکار و تصاویر مقایسه‌ای
در «حالت ارائه» پخش را بزنید. نقشه ابتدا نمای کلی و سپس فرودگاه‌های دارای گزارش یا ادعای تاریخ‌دار را به‌ترتیب نشان می‌دهد. برای توقف و دیدن یک محل، نام آن را انتخاب کنید. «نمای کلی» نقشه را به گسترهٔ روز بازمی‌گرداند. با انتخاب هر عکس، نمای بزرگ آن، حالت مقایسه و مشخصات فنی هر برداشت باز می‌شود.
۲۶ تصویر محلی برای ۱۷ مقایسه در ۱۵ روز و ۱۱ فرودگاه استفاده شده است. فهرست کامل زمان و منبع در presentation-images.csv قرار دارد. تاریخ هر برداشت پیش یا پس از تاریخ گزارش‌شدهٔ رویداد است. تصاویر کل محوطه را نشان می‌دهند. وضوح باندهای مرئی سنتینل ۲ ده متر و لندست ۹ سی متر است. عکس خرم‌آباد در ۳ آوریل از لندست است. در صورت ابر یا پوشش ناقص، تصویر واضح‌تر به‌جای نزدیک‌ترین تاریخ انتخاب شده است. در مهرآباد چند رویداد میان دو برداشت قرار دارند و یک جفت در چند روز تکرار می‌شود. از تفاوت ظاهر زمین نمی‌توان میزان یا علت خسارت را تعیین کرد. نقشهٔ پایهٔ Esri تاریخ برداشت یکسانی با این عکس‌ها ندارد.
Contains modified Copernicus Sentinel data (2026), rendered via Microsoft Planetary Computer. Landsat image courtesy of the U.S. Geological Survey. Imagery sources and acquisition metadata are listed in presentation-images.csv.

## گزارش زمانی، شناورها و پردازش تصویر
در روز اول، زمان‌های درج‌شده کنار پیام‌های محلی زمان انتشارند. محل یک حمله را از زمان آغاز محدودیت پرواز یا زمان اصابت به محل دیگری نتیجه نگیرید. ثبت تبریز در روز دوم مربوط به گزارش است. بازهٔ زمانی گزارش‌های تبریز با روز اول هم‌پوشانی دارد. ترتیب پخش اسلایدها و توقف نقشه ترتیب قطعی اصابت‌ها را تعیین نمی‌کند.
در بخش «شناورهای آمریکایی در گزارش‌ها» روزهای مستند هر شناور قابل انتخاب است. شناور فورد در شرق مدیترانه طی روزهای نخست فقط نماد حضور منطقه‌ای دارد. تصویر پرواز تریپولی محدودهٔ گستردهٔ سنتکام را مشخص می‌کند و برای تعیین محل آن کافی نیست.
«تحلیل تصویر» در کارت هر محل و زیر نقشهٔ ارائه باز می‌شود. ۱۳ جفت مستقل از ۲۶ عکس برای ۱۷ رکورد مقایسه شده‌اند. پردازش روی نسخه‌های نمایشی ۶۴۰ × ۴۲۰ انجام شده است. میانه و فاصلهٔ صدکی ۲۰ تا ۸۰ برای متعادل کردن روشنایی به کار می‌روند. سپس جابه‌جایی سراسری کوچک، هموارسازی ۳ × ۳ و میانگین اختلاف مطلق در ۶۷۲ خانه محاسبه می‌شود. لغزندهٔ حساسیت، آستانهٔ نمایش خانه‌ها را تغییر می‌دهد. برای بررسی مجدد می‌توانید پردازش را با عکس‌های موجود در مرورگر تکرار کنید. تفاوت جزئی بین رمزگشایی مرورگر و پردازش اولیه ممکن است. تغییرات، معیار خسارت یا تشخیص نوع سازه نیستند. توضیح کاربری بخش‌ها از گزارش‌های پیوندشده و کارکرد عمومی بخش‌های هوانوردی گرفته شده است. برای چند تاریخ مهرآباد تصاویر یکسان هستند.

## پایگاه‌ها و ناوها
در بالای اطلس روی «پایگاه‌ها و مراکز پشتیبانی» یا «محدودهٔ ناوها» کلیک کنید. از داخل ارائه هم دکمهٔ «پایگاه‌ها و ناوها» در دسترس است و باز کردن آن پخش را متوقف می‌کند. این نما بدون نیاز به اینترنت از مرزهای ساده‌شدهٔ Natural Earth استفاده می‌کند.
فهرست ۳۲ محل شامل موارد مستند، استقرار یا امکان دسترسی، و موارد محدود یا مورد اختلاف است. این تعداد به معنی ۳۲ پایگاه آغاز حمله نیست. پایگاه‌ها به تفکیک کشور و مراکز پشتیبانی بیرون منطقه به‌صورت جداگانه نمایش داده می‌شوند. جست‌وجو در هر دو زبان ممکن است.
بخش دریایی شامل ۲۴ شناور در گزارش‌های منتخب و ۱۰۱ ردیف است. تاریخ‌ها به گزارش یا تصویر تعلق دارند. مناطق ناوشکن‌ها بر مبنای گروه‌بندی پهنه‌های دریایی در گزارش‌های هفتگی USNI است. تاریخ گزارش لزوماً تاریخ مشاهده نیست. برای شناورهای ساحلی محل استقرار بحرین از گزارش‌های حضور در مالزی جدا ثبت شده است. برای کانبرا گزارش مکان قطعی پیدا نشد. حضور ناو فورد در شرق مدیترانه در روز نخست از گزارش‌های قبل و بعد برآورد شده است. جایگاه برچسب‌ها روی نقشه فقط برای معرفی کشور یا پهنهٔ دریایی است. گزارش‌ها پیوسته نیستند و برای فاصلهٔ زمانی بین دو گزارش مسیری در نظر گرفته نشده است. در نمای کل دوره یک شناور ممکن است در چند منطقه شمارش شود.
جدول regional-records.csv شامل منشأ گزارش‌هاست. ردیف‌های زمینی به کل دوره مربوط‌اند و تاریخ روزانه ندارند. برای فهرست کامل استفادهٔ نظامی یا انتساب یک پرواز به یک فرودگاه، شواهد عمومی کافی در اختیار نیست.

## لایهٔ پایگاه‌ها و ناوها روی نقشهٔ اصلی
لایه‌ها در نقشهٔ ماهواره‌ای و ارائه مشترک‌اند. دکمه‌های «پایگاه‌ها» و «ناوها» آن‌ها را خاموش و روشن می‌کنند. «نمای منطقه» گسترهٔ دریایی شواهد منتخب را نشان می‌دهد. کلیک روی هر نشانگر، پخش را متوقف و کارت منبع را باز می‌کند.
از ۳۲ محل، ۳۱ مرجع روی نقشه قرار دارد. برای محل جنکینز مرجع مکانی قابل اتکا در اختیار نیست. مختصات فرودگاه‌ها از فهرست عمومی OurAirports گرفته و به یک رقم اعشار گرد شده است. مراکز غیرهوایی با مرجع منطقه‌ای یا شهری نمایش داده می‌شوند. مختصات نقطهٔ اصابت یا ساختمان در نظر گرفته نشده است.
پهنه‌های دریایی کادرهای شماتیک‌اند. جای نشانگرهای کشتی داخل آن‌ها فقط برای خوانایی انتخاب شده است. حالت پیش‌فرض «آخرین شاهد تا این روز» است. تاریخ و فاصلهٔ زمانی هر شاهد در کارت آمده است. گزینهٔ «فقط شاهد همین روز» همهٔ رکوردهای قدیمی را حذف می‌کند. مسیر یا موقعیت روزهای بین دو گزارش محاسبه نمی‌شود. اطلاعات کلی سنتکام، بندر استقرار و گزارش‌های خارج از منطقه در فهرست «گزارش‌ها» موجودند. برای آن‌ها نقطهٔ دریایی ساخته نشده است.
اطلاعیهٔ NAVCENT در ۱۲ مارس دربارهٔ فورد و در ۲۶ مارس دربارهٔ فعالیت ۲۵ مارس لینکلن به داده‌ها اضافه شد. گزارش سنتکام دربارهٔ تریپولی مکان را محرمانه و فقط حوزهٔ سنتکام را اعلام کرده است. کارت هدف پروژه در ابتدای سایت به تصاویر، پیامدها، مشکلات آینده و مقایسهٔ لغو پروازها پیوند می‌دهد.

## پخش مرحله‌ای ارائه
با پخش هر روز، مرحلهٔ پایگاه‌ها و ناوها، سپس مسیرهای هوایی و در ادامه زوم روی هر فرودگاه و نمایش عکس‌ها و تحلیل ساده اجرا می‌شود. زمان پیش‌فرض هر روز ۲۰ ثانیه است. روزهای چندفرودگاهی زمان مرحلهٔ پایانی را بین محل‌ها تقسیم می‌کنند. با دکمه‌های مرحله می‌توان مستقیماً بخش دلخواه را دید. این انتخاب پخش خودکار را متوقف می‌کند.
آبی رابطهٔ مبدأ و کشور هدف را در گزارش نشان می‌دهد. زرد برای ادعای عبور تأییدنشده است. خط خاکستری مرحلهٔ نزدیک‌شدن یک انتقال نمایشی از نمای ایران به محل گزارش است و مسیر جنگنده یا انتساب حمله را اثبات نمی‌کند. اگر گزارش مسیر وجود نداشته باشد، مسیر تازه ساخته نمی‌شود. در مرحلهٔ اول، پایگاه‌ها مراجع کل دوره‌اند و تاریخ شواهد دریایی در کارت ناوها آمده است.

## ارائهٔ بدون اسکرول
نمای اصلی ارائه فقط نقشه، دو عکس و سه بخش تحلیل کوتاه را نشان می‌دهد. عنوان فرودگاه، تاریخ و شمارهٔ مرحله در بالای قاب قرار دارند. «شرح و منابع» گزارش کامل را در پنجرهٔ جدا باز می‌کند. فونت تحلیل با ارتفاع قاب تنظیم می‌شود تا متن کامل در قاب بماند. عکس‌ها با حفظ نسبت ابعاد در کادر قرار دارند. در صفحه‌های کوتاه، نوشته و ابزارها فشرده‌تر می‌شوند.

## تمام‌صفحه و میان‌برهای ارائه
دکمهٔ «تمام‌صفحه از روز اول» در نوار بالای ارائه، مرورگر را وارد تمام‌صفحه می‌کند و پخش مرحله‌ای روزهای ۱ تا ۴۰ را آغاز می‌کند. پس از نمایش کامل روز چهلم پخش متوقف می‌شود. کلید فاصله مکث و ادامه از زمان باقی‌ماندهٔ همان روز است. بالا و پایین به روز قبل و بعد می‌روند. در فارسی، چپ روز بعد و راست روز قبل است. در انگلیسی راست روز بعد و چپ روز قبل است. تغییر روز با فلش پخش را متوقف می‌کند. فاصله از روز جدید ادامه می‌دهد. هنگامی که کادر ورودی یا فهرست انتخاب باز است، کلیدها کارکرد عادی کنترل را حفظ می‌کنند. خروج از تمام‌صفحه پخش را متوقف می‌کند. اگر مرورگر تمام‌صفحه را پشتیبانی نکند یا اجازه ندهد، پیام وضعیت ظاهر می‌شود و پخش در قاب پنجره ادامه می‌یابد.

## نوار پیشرفت و انتخاب مستقیم روز
نوار پایین ارائه روز جاری، درصد پیشرفت و زمان تخمینی باقی‌مانده را نشان می‌دهد. زمان باقی‌مانده بر پایهٔ سرعت انتخاب‌شده است و هنگام مکث ثابت می‌ماند. با کلیک روی یکی از ۴۰ روز یا انتخاب روز از فهرست، پخش از ابتدای همان روز ادامه پیدا می‌کند. این انتخاب تمام‌صفحه را نمی‌بندد. روزهای گذشته سبز و روز جاری کهربایی است. در پایان نمایش کامل روز چهلم، پیشرفت ۱۰۰ درصد و زمان باقی‌مانده صفر می‌شود.

## طراحی اطلس پژوهشی
ظاهر روشن با زمینهٔ خاکستری بسیار روشن، رنگ آبی و کارت‌های سفید جایگزین زمینهٔ شطرنجی و رنگ‌های نظامی شده است. معرفی ابتدای صفحه با یک دفتر پژوهش شامل راهنمای بخش‌ها و وضعیت پوشش داده‌ها نمایش داده می‌شود. «شروع ارائه» از صفحهٔ اول، ارائهٔ خودکار تمام‌صفحه را آغاز می‌کند. معنای رنگ‌های شواهد روی نقشه مستقل از رنگ‌بندی رابط کاربری است.

## انتشار سبک وب
نسخهٔ دانلودی HTML همچنان تصاویر تاریخ‌دار را درون فایل نگه می‌دارد. نسخهٔ آنلاین، تصاویر و فونت‌ها را در فایل‌های مستقل با نام وابسته به محتوا منتشر می‌کند. در وب، تصاویر مشهد، گالری و نقشهٔ ناوگان هنگام رسیدن به بخش مربوط فعال می‌شوند. نقشهٔ اصلی نیز بارگیری تصاویر زمینه را هنگام نزدیک‌شدن به بخش نقشه یا شروع ارائه آغاز می‌کند. نسخهٔ وب، معرفی صفحه را پیش از آماده‌شدن اسکریپت‌ها نمایش می‌دهد.

## بازبینی منابع و تکمیل تحلیل‌ها — ۲۹ دسامبر ۲۰۲۶
معرفی جدید بدون نقشهٔ تکراری یا فایل تصویری تازه است. راهنمای سه سؤال پروژه، شروع ارائه و پیوند وضعیت شواهد در همان بخش قرار دارد. هشدارهای ایاسا در ۲ و ۱۸ مارس و گزارش یاتا در ۶ مارس به زمینهٔ روزهای مربوط اضافه شده‌اند. آن‌ها نوتام یا گزارش حملهٔ فرودگاهی محسوب نمی‌شوند. جدول سیریوم همچنان در ۶ آوریل پایان می‌یابد و روزهای ۳۹ و ۴۰ با دادهٔ ساختگی پر نشده‌اند.

The prior-year bars use the same geography and official-cancellation measure for March 2024 and March 2025. The 2024 value is the March comparison in the April report, page 15; March 2025 is on page 21 of the March report. Both charts were visually checked. The 2026 airport-departure series and the year-on-year carrier comparison have separate scopes. The Reuters 8 April dispatch is linked to its 9 April republication, with the dates labelled explicitly.

بخش پیامدها، چالش‌های بازگشت و وضعیت شواهد دوزبانه تکمیل شده است. `annual-comparison.csv`، `aviation-context.csv`، `research-coverage.csv` و `recovery-analysis.csv` داده‌ها و منابع تکمیلی را در اختیار می‌گذارند. جمع‌بندی بازسازی تحلیل پروژه است و برآورد قطعی هزینه یا مدت بازسازی نیست. نبود مدرک شناسایی شرکت در مشهد، به معنی نبودن هواپیماهای ایران‌ایرتور نیست.

## Historical patterns and accuracy review — 29 December 2026
The Patterns chapter separates 37 calendar rows into 36 strike-related reports and one civil-aviation proposal. Its default view uses reported occurrence intervals, not publication dates. Possible duplicate reports are conservatively merged into site-and-time groups. These groups are not an independently verified attack census. A stricter view removes party-only claims; the raw-row view exposes sensitivity to duplicate reporting and date semantics. A separate checkbox limits the analysis to sources rechecked in this pass.

Eleven references received focused checks: nine direct texts and two indexed search texts. Retained rows are identified individually; the entire source library was not revalidated. A source recheck does not verify every statement in that source. The Qeshm entry now names the reported fuel-tank hit while retaining its unverified OSINT attribution. Government-aircraft reporting, overnight Mehrabad imagery, and 6–7 April reporting preserve intervals and possible overlap. Khoy's airport location remains unresolved.

Static ten-day bins are display windows, not inferred campaign phases. Facility labels overlap. Individual operator attribution is distinct from the joint campaign label. No route, future target, intent or fixed strike sequence is inferred from the charts. Regional flight disruption and airport reports have different geographic and measurement scopes; their co-occurrence is not a causal estimate.

`pattern-evidence.csv` exports all 37 reviewed row classifications with dates, overlap groups, source links and attribution. The Patterns download button exports the current filtered view, including its scope. No aircraft loss total is inferred from overlapping reports.

## Web loading
The web release uses separate content-addressed scripts, fonts and satellite images. Heavy sections and basemap imagery load as needed. The downloadable standalone HTML remains available separately for offline comparison imagery.
