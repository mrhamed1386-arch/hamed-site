export const site = {
  brand: 'استودیو ساخت محصول',
  tagline: 'سایت، اپلیکیشن، ربات',
  ownerName: 'حامد احمدی',
  telegramUsername: 'Hamed_DeVil',
  telegramUrl: 'https://t.me/Hamed_DeVil',
  telegramQr: '/images/telegram-qr.png',
  whatsappNumber: '989373336063',
  whatsappUsername: 'Hamed_Ahmadi7',
  phone: '09373336063',
  phoneDisplay: '۰۹۳۷ ۳۳۳ ۶۰۶۳',
  whatsappDisplay: '۰۹۳۷ ۳۳۳ ۶۰۶۳',
  whatsappIntl: '+98 937 333 6063',
  whatsappUrl: 'https://wa.me/989373336063',
  whatsappUsernameUrl: 'https://wa.me/Hamed_Ahmadi7',
  whatsappQr: '/images/whatsapp-qr.png',
  email: 'mr.hamed1386@gmail.com',
  emailUrl: 'mailto:mr.hamed1386@gmail.com',
  emailQr: '/images/email-qr.png',
  eitaaUrl: 'https://eitaa.com',
  eitaaWebUrl: 'https://web.eitaa.com',
  capacity: 2,
  responseTime: 'کمتر از ۲ ساعت',
  supportDays: 180,
};

export const nav = [
  { href: '#services', label: 'خدمات' },
  { href: '#work', label: 'نمونه‌کار' },
  { href: '#about', label: 'درباره من' },
  { href: '#pricing', label: 'قیمت' },
  { href: '#faq', label: 'سؤال‌ها' },
  { href: '#contact', label: 'ارتباط' },
];

export type ServiceIcon = 'globe' | 'cart' | 'phone' | 'bot' | 'pen' | 'shield';

export const services: {
  icon: ServiceIcon;
  title: string;
  desc: string;
  fit: string;
}[] = [
  {
    icon: 'globe',
    title: 'سایت معرفی و شرکتی',
    desc: 'یه سایت تمیز و سریع که روی موبایل هم درست دیده بشه و مشتری راحت باهات تماس بگیره.',
    fit: 'کلینیک، وکیل، مشاور، آموزشگاه، برند شخصی',
  },
  {
    icon: 'cart',
    title: 'فروشگاه اینترنتی',
    desc: 'محصول‌ها، سبد خرید، پرداخت آنلاین و پنلی که سفارش‌ها رو برات مرتب نگه می‌داره.',
    fit: 'کسی که از دایرکت و تلفن خسته شده',
  },
  {
    icon: 'phone',
    title: 'اپلیکیشن موبایل',
    desc: 'یه اپ برای اندروید و iOS، با پنل مدیریت؛ اگه لازم بود نسخه وب هم کنارش می‌سازم.',
    fit: 'رزرو، اشتراک، باشگاه، خدمات میدانی',
  },
  {
    icon: 'bot',
    title: 'ربات و اتوماسیون',
    desc: 'ربات تلگرام و واتساپ که سؤال‌های تکراری رو جواب می‌ده و کارهای روزمره رو خودکار می‌کنه.',
    fit: 'پشتیبانی، ثبت سفارش، گزارش روزانه',
  },
  {
    icon: 'pen',
    title: 'طراحی رابط کاربری',
    desc: 'قبل از کدنویسی، همه صفحه‌ها و مسیر کاربر رو طراحی می‌کنم و فایل آماده تحویل می‌دم.',
    fit: 'کسی که تیم فنی داره ولی طراحی نداره',
  },
  {
    icon: 'shield',
    title: 'نگهداری و پشتیبانی',
    desc: 'به‌روزرسانی، بکاپ، رفع اشکال و اضافه‌کردن قابلیت‌های کوچک، ماهانه و بدون دردسر.',
    fit: 'سایتی که باید همیشه بالا بمونه',
  },
];

export type CaseStudy = {
  title: string;
  kind: string;
  short: string;
  group: 'shop' | 'service' | 'app' | 'bot';
  blurb: string;
  bullets: string[];
  tags: string[];
  tone: 'shop' | 'clinic' | 'app' | 'bot';
  href: string;
  image: string;
  featured?: boolean;
};

export const caseStudies: CaseStudy[] = [
  {
    title: 'فروشگاه قهوه «رستا»',
    kind: 'فروشگاه اینترنتی',
    blurb:
      'یه فروشگاه کوچیک ولی کامل: محصول‌ها با عکس و قیمت، سبد خرید، و صفحه‌ای که مشتری بدون سؤال کردن سفارش می‌ده.',
    bullets: [
      'صفحه محصول با توضیح و مشخصات',
      'سبد خرید و جمع مبلغ',
      'دکمه سفارش که به واتساپ وصل می‌شه',
    ],
    tags: ['فروشگاه', 'موبایل‌پسند', 'سبد خرید'],
    tone: 'shop',
    href: '/demo/shop/',
    short: 'فروشگاه رستا',
    group: 'shop',
    image: '/images/demo-shop.png',
    featured: true,
  },
  {
    title: 'کلینیک پوست «رز»',
    kind: 'سایت خدمات + رزرو',
    blurb:
      'سایت خدمات که مشتری مستقیم از صفحه، ساعت خالی رو می‌بینه و نوبت می‌گیره؛ بدون تماس و بدون هماهنگی دستی.',
    bullets: ['معرفی خدمات و پزشک', 'انتخاب روز و ساعت', 'فرم نوبت‌گیری ساده'],
    tags: ['سایت خدمات', 'رزرو آنلاین', 'فرم'],
    tone: 'clinic',
    href: '/demo/clinic/',
    short: 'کلینیک رز',
    group: 'service',
    image: '/images/demo-clinic.png',
  },
  {
    title: 'اپ باشگاه «فیت‌لند»',
    kind: 'اپلیکیشن موبایل',
    blurb:
      'اپی که عضو باشگاه از توش کلاس رزرو می‌کنه، اعلان یادآوری می‌گیره و اشتراکش رو تمدید می‌کنه.',
    bullets: ['تقویم کلاس‌های هفته', 'رزرو با ظرفیت زنده', 'اشتراک و اعلان یادآوری'],
    tags: ['اپ موبایل', 'رزرو', 'اشتراک'],
    tone: 'app',
    href: '/demo/app/',
    short: 'اپ فیت‌لند',
    group: 'app',
    image: '/images/demo-app.png',
  },
  {
    title: 'کافه «تراس»',
    kind: 'منو و سفارش آنلاین',
    blurb:
      'منوی دسته‌بندی‌شده با سبد خرید زنده؛ مشتری خودش سفارش را می‌چیند و جمع مبلغ را می‌بیند.',
    bullets: ['دسته‌بندی منو', 'سبد خرید با تعداد', 'جمع مبلغ و ثبت سفارش'],
    tags: ['منو آنلاین', 'سبد خرید', 'سفارش'],
    tone: 'shop',
    href: '/demo/cafe/',
    short: 'کافه تراس',
    group: 'shop',
    image: '/images/demo-cafe.png',
  },
  {
    title: 'سالن زیبایی «آرام»',
    kind: 'سایت خدمات + رزرو',
    blurb:
      'خدمت را انتخاب می‌کنی، ساعت‌های پر را می‌بینی و نوبت می‌گیری؛ مبلغ هم همان‌جا نوشته می‌شود.',
    bullets: ['انتخاب خدمت', 'ساعت‌های خالی', 'تأیید نوبت با مبلغ'],
    tags: ['رزرو', 'خدمات', 'قیمت'],
    tone: 'clinic',
    href: '/demo/salon/',
    short: 'سالن آرام',
    group: 'service',
    image: '/images/demo-salon.png',
  },
  {
    title: 'آموزشگاه زبان «مهر»',
    kind: 'سایت آموزشی',
    blurb:
      'لیست دوره‌ها با قیمت و ساعت، به‌علاوهٔ یک تعیین سطح سه‌سؤالی که کلاس درست را پیشنهاد می‌دهد.',
    bullets: ['معرفی دوره‌ها', 'تعیین سطح کوتاه', 'پیشنهاد کلاس'],
    tags: ['آموزش', 'تعیین سطح', 'ثبت‌نام'],
    tone: 'app',
    href: '/demo/school/',
    short: 'آموزشگاه مهر',
    group: 'service',
    image: '/images/demo-school.png',
  },
  {
    title: 'مشاور املاک «خانه‌یاب»',
    kind: 'سایت جستجوی ملک',
    blurb:
      'آگهی‌ها با فیلتر معامله، محله، تعداد اتاق و قیمت؛ مشتری بدون تماس فقط گزینه‌های درست را می‌بیند.',
    bullets: ['فیلتر چندشرطی', 'کارت آگهی با مشخصات', 'درخواست بازدید'],
    tags: ['فیلتر', 'آگهی', 'املاک'],
    tone: 'shop',
    href: '/demo/estate/',
    short: 'خانه‌یاب',
    group: 'service',
    image: '/images/demo-estate.png',
  },
  {
    title: 'دفتر حقوقی «داد»',
    kind: 'سایت خدمات حقوقی',
    blurb:
      'معرفی خدمات و یک برآوردگر سادهٔ هزینه؛ مشتری قبل از تماس می‌داند حدود هزینه چقدر است.',
    bullets: ['معرفی خدمات', 'برآورد هزینهٔ تقریبی', 'درخواست مشاوره'],
    tags: ['حقوقی', 'ماشین‌حساب', 'مشاوره'],
    tone: 'clinic',
    href: '/demo/lawyer/',
    short: 'دفتر داد',
    group: 'service',
    image: '/images/demo-lawyer.png',
  },
  {
    title: 'عکاسی «قاب»',
    kind: 'سایت نمونه‌کار و رزرو',
    blurb:
      'گالری نمونه، سه پکیج با قیمت و یک فرم کوتاه رزرو تاریخ؛ مناسب کارهای هنری و سفارشی.',
    bullets: ['گالری نمونه', 'انتخاب پکیج', 'فرم رزرو تاریخ'],
    tags: ['گالری', 'پکیج', 'رزرو'],
    tone: 'app',
    href: '/demo/photo/',
    short: 'عکاسی قاب',
    group: 'service',
    image: '/images/demo-photo.png',
  },
  {
    title: 'ربات فروش «کافه‌بار»',
    kind: 'ربات تلگرام',
    blurb:
      'رباتی که منو رو نشون می‌ده، سفارش رو با تعداد و جمع مبلغ می‌گیره و بعدش داخل همون چت می‌شه سفارش رو دید.',
    bullets: ['منوی دسته‌بندی‌شده', 'ثبت سفارش با تعداد و جمع مبلغ', 'پیگیری سفارش داخل چت'],
    tags: ['ربات تلگرام', 'سفارش', 'پشتیبانی'],
    tone: 'bot',
    href: '/demo/bot/',
    short: 'ربات کافه‌بار',
    group: 'bot',
    image: '/images/demo-bot.png',
  },
];

export const caseGroups = [
  { key: 'all', label: 'همه' },
  { key: 'shop', label: 'فروشگاه و فروش' },
  { key: 'service', label: 'خدمات و رزرو' },
  { key: 'app', label: 'اپلیکیشن' },
  { key: 'bot', label: 'ربات' },
] as const;

export const processSteps = [
  {
    title: 'یه گپ کوتاه',
    what: 'نیم ساعت حرف می‌زنیم: هدف، مخاطب، بودجه و اون چیزی که واقعاً لازم داری.',
    you: 'فرم رو پر می‌کنی و می‌گی کِی تماس بگیرم.',
    time: '۱ روز',
  },
  {
    title: 'پیشنهاد کتبی',
    what: 'دقیق می‌نویسم چی می‌سازم، چقدر طول می‌کشه، چند می‌شه و پرداخت چطوریه.',
    you: 'می‌خونی و تأیید می‌کنی؛ تا تأیید نکنی هیچ هزینه‌ای شروع نمی‌شه.',
    time: '۱ تا ۲ روز',
  },
  {
    title: 'طراحی',
    what: 'ظاهر و چیدمان صفحه‌ها رو می‌سازم تا ببینی و بگی کجاش رو دوست نداری.',
    you: 'نظرت رو می‌گی، تا دو بار اصلاح می‌کنم.',
    time: '۳ تا ۷ روز',
  },
  {
    title: 'ساختن',
    what: 'کد می‌زنم و هر هفته یه نسخه قابل‌دیدن تحویلت می‌دم، نه یه فایل سربسته.',
    you: 'هر هفته می‌بینی و نکته‌ها رو می‌گی.',
    time: '۱ تا ۴ هفته',
  },
  {
    title: 'تحویل و آموزش',
    what: 'روی دامنه خودت منتشر می‌کنم، استفاده رو یادت می‌دم و ۶ ماه پشتیبانی (قابل تمدید) داری.',
    you: 'تحویل رو تأیید می‌کنی و یاد می‌گیری چطور کار کنی.',
    time: '۲ روز',
  },
];

export type Tier = {
  name: string;
  tone: 'sky' | 'mint' | 'violet';
  price: string;
  priceNote: string;
  bestFor: string;
  delivery: string;
  support: string;
  featured?: boolean;
  rows: { label: string; value: string; included: boolean }[];
};

export const tiers: Tier[] = [
  {
    name: 'پایه',
    tone: 'sky',
    price: '۶ میلیون',
    priceNote: 'تومان، شروع از',
    bestFor: 'معرفی کسب‌وکار',
    delivery: 'حدود ۲ هفته',
    support: '۶ ماه (قابل تمدید)',
    rows: [
      { label: 'صفحه‌ها', value: 'تا ۵ صفحه', included: true },
      { label: 'فرم تماس', value: 'دارد', included: true },
      { label: 'موبایل‌پسند و راست‌به‌چپ', value: 'دارد', included: true },
      { label: 'سئوی پایه', value: 'دارد', included: true },
      { label: 'فروشگاه و پرداخت آنلاین', value: 'ندارد', included: false },
      { label: 'پنل مدیریت', value: 'ندارد', included: false },
      { label: 'اپلیکیشن موبایل', value: 'ندارد', included: false },
    ],
  },
  {
    name: 'حرفه‌ای',
    tone: 'mint',
    price: '۱۵ میلیون',
    priceNote: 'تومان، شروع از',
    bestFor: 'فروش و مدیریت سفارش',
    delivery: '۴ تا ۶ هفته',
    support: '۶ ماه (قابل تمدید)',
    featured: true,
    rows: [
      { label: 'صفحه‌ها', value: 'تا ۱۰ صفحه', included: true },
      { label: 'فرم تماس', value: 'دارد', included: true },
      { label: 'موبایل‌پسند و راست‌به‌چپ', value: 'دارد', included: true },
      { label: 'سئوی فنی با داده ساختاریافته', value: 'دارد', included: true },
      { label: 'فروشگاه و پرداخت آنلاین', value: 'دارد', included: true },
      { label: 'پنل مدیریت', value: 'دارد', included: true },
      { label: 'اپلیکیشن موبایل', value: 'ندارد', included: false },
    ],
  },
  {
    name: 'سفارشی',
    tone: 'violet',
    price: 'برآورد اختصاصی',
    priceNote: 'بر اساس محدوده',
    bestFor: 'اپ موبایل، ربات، سیستم اختصاصی',
    delivery: '۶ تا ۱۲ هفته',
    support: '۶ ماه (قابل تمدید)',
    rows: [
      { label: 'صفحه‌ها', value: 'بر اساس محدوده', included: true },
      { label: 'فرم تماس', value: 'دارد', included: true },
      { label: 'موبایل‌پسند و راست‌به‌چپ', value: 'دارد', included: true },
      { label: 'سئوی فنی با داده ساختاریافته', value: 'دارد', included: true },
      { label: 'فروشگاه و پرداخت آنلاین', value: 'دارد', included: true },
      { label: 'پنل مدیریت', value: 'دارد', included: true },
      { label: 'اپلیکیشن و ربات', value: 'دارد', included: true },
    ],
  },
];

export const faqs = [
  {
    q: 'قیمت نهاییش چطوری مشخص می‌شه؟',
    a: 'اول نیم ساعت حرف می‌زنیم، بعد یه پیشنهاد کتبی می‌فرستم با محدوده کار، زمان و مبلغ. تا اون رو تأیید نکنی حتی یک تومان هم شروع نمی‌شه.',
  },
  {
    q: 'چقدر طول می‌کشه؟',
    a: 'سایت معرفی حدود ۲ هفته، فروشگاه ۴ تا ۶ هفته، اپلیکیشن ۶ تا ۱۰ هفته، ربات ۲ تا ۴ هفته. زمان دقیق رو در همون پیشنهاد می‌نویسم.',
  },
  {
    q: 'متن و عکس ندارم، چی کار کنم؟',
    a: 'متن و ساختار اولیه رو من می‌نویسم، تو فقط اصلاحش می‌کنی. اگه عکس هم نداشتی، با تصویر تمیز و جایگزین شروع می‌کنیم.',
  },
  {
    q: 'کد و مالکیت پروژه مال کیه؟',
    a: 'مال خودت. کد، دامنه، سرور و حساب‌ها به اسم خودت تحویل داده می‌شه و هیچ قفلی روی پروژه نیست.',
  },
  {
    q: 'پرداخت چطوریه؟',
    a: 'مرحله‌ای: یه بخش اول کار، یه بخش موقع تحویل نسخه آزمایشی و بقیه موقع تحویل نهایی. همه‌ش از قبل نوشته می‌شه.',
  },
  {
    q: 'بعد از تحویل مشکلی پیش بیاد؟',
    a: '۶ ماه پشتیبانی (قابل تمدید) داری برای اشکال‌های کار خودم. بعدش هم اگه خواستی، قرارداد نگهداری ماهانه می‌بندیم.',
  },
];

export const projectTypes = [
  'سایت معرفی',
  'فروشگاه اینترنتی',
  'اپلیکیشن موبایل',
  'ربات و اتوماسیون',
  'طراحی رابط کاربری',
  'نگهداری و پشتیبانی',
  'مطمئن نیستم',
];

export const budgetOptions = [
  'زیر ۶ میلیون',
  '۶ تا ۱۵ میلیون',
  '۱۵ تا ۳۰ میلیون',
  'بالای ۳۰ میلیون',
  'نمی‌دانم، راهنمایی می‌خواهم',
];

export const timelineOptions = ['هرچه زودتر', '۱ تا ۲ ماه', '۳ ماه یا بیشتر', 'هنوز عجله‌ای نیست'];

export const readinessOptions = ['آماده شروع هستم', 'فقط برآورد قیمت می‌خواهم'];

export const contactChannels = ['تلگرام', 'واتساپ', 'ایمیل'] as const;

export const preferredTimes = ['صبح', 'بعدازظهر', 'شب', 'فرقی نمی‌کند'];
