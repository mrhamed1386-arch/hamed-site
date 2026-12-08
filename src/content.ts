export const site = {
  brand: 'حامد احمدی',
  tagline: 'ربات تلگرام و اسکریپت پایتون',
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
  capacity: 3,
  responseTime: 'کمتر از ۲ ساعت',
  supportDays: 180,
};

export const nav = [
  { href: '#services', label: 'خدمات' },
  { href: '#work', label: 'نمونه‌کار' },
  { href: '#about', label: 'درباره من' },
  { href: '#pricing', label: 'قیمت' },
  { href: '#faq', label: 'سؤال‌ها' },
  { href: '#contact', label: 'ارتباط با من' },
];

export type ServiceIcon = 'globe' | 'cart' | 'phone' | 'bot' | 'pen' | 'shield';

export const services: {
  icon: ServiceIcon;
  title: string;
  desc: string;
  fit: string;
}[] = [
  {
    icon: 'bot',
    title: 'ربات تلگرام',
    desc: 'رباتی که سؤال‌های تکراری رو جواب می‌ده، سفارش می‌گیره، یا کارهای روزمره رو خودکار می‌کنه. برای کسب‌وکارهای کوچک و متوسط.',
    fit: 'فروشگاه، کافه، مطب، آموزشگاه، کانال',
  },
  {
    icon: 'pen',
    title: 'اسکریپت پایتون',
    desc: 'اسکریپتی که کارهای تکراری مثل پردازش اکسل، جمع‌آوری داده، یا گزارش‌گیری رو خودکار می‌کنه. کاری که با دست ساعت‌ها طول می‌کشه.',
    fit: 'کسی که با دست داده‌ها رو مرتب می‌کنه',
  },
  {
    icon: 'globe',
    title: 'سایت ساده',
    desc: 'یه سایت معرفی تمیز و سریع که روی موبایل هم درست دیده بشه. برای معرفی خودت یا کسب‌وکارت.',
    fit: 'برند شخصی، کسب‌وکار کوچک، فریلنسر',
  },
  {
    icon: 'bot',
    title: 'ربات مدیریت گروه',
    desc: 'رباتی که گروه یا کانال تلگرامت رو مدیریت می‌کنه: خوش‌آمدگویی، فیلتر، آمار، و ارسال خودکار.',
    fit: 'ادمین کانال یا گروه با تعداد بالا',
  },
  {
    icon: 'shield',
    title: 'پشتیبانی و نگهداری',
    desc: 'به‌روزرسانی، رفع اشکال و اضافه‌کردن قابلیت‌های کوچک، ماهانه و بدون دردسر.',
    fit: 'پروژه‌ای که باید همیشه کار کنه',
  },
];

export type CaseStudy = {
  title: string;
  kind: string;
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
    title: 'ربات فروشگاهی تلگرام',
    kind: 'ربات تلگرام',
    blurb:
      'رباتی که منو رو نشون می‌ده، سفارش رو با تعداد و جمع مبلغ می‌گیره و داخل همون چت می‌شه سفارش رو پیگیری کرد.',
    bullets: ['منوی دسته‌بندی‌شده', 'ثبت سفارش با تعداد و جمع مبلغ', 'پیگیری سفارش داخل چت'],
    tags: ['ربات تلگرام', 'فروشگاه', 'سفارش'],
    tone: 'bot',
    href: '/demo/bot/',
    image: '/images/demo-bot.png',
    featured: true,
  },
  {
    title: 'ربات یادآور نوبت',
    kind: 'ربات تلگرام',
    blurb:
      'رباتی که به مشتری یادآوری می‌فرسته و نوبت‌ها رو مدیریت می‌کنه. برای مطب، آرایشگاه یا هر کسب‌وکاری که نوبت داره.',
    bullets: ['ثبت نوبت با انتخاب روز و ساعت', 'پیام یادآوری قبل از نوبت', 'لغو و تغییر نوبت'],
    tags: ['ربات تلگرام', 'نوبت', 'یادآور'],
    tone: 'clinic',
    href: '/demo/clinic/',
    image: '/images/demo-clinic.png',
  },
  {
    title: 'اسکریپت پردازش داده',
    kind: 'اسکریپت پایتون',
    blurb:
      'اسکریپتی که یه فایل اکسل رو می‌گیره، مرتب می‌کنه و گزارش خروجی می‌ده. کاری که با دست ساعت‌ها طول می‌کشه.',
    bullets: ['خواندن فایل اکسل', 'فیلتر و مرتب‌سازی', 'خروجی گزارش آماده'],
    tags: ['پایتون', 'اکسل', 'اتوماسیون'],
    tone: 'app',
    href: '/demo/app/',
    image: '/images/demo-app.png',
  },
  {
    title: 'سایت معرفی ساده',
    kind: 'سایت تک‌صفحه‌ای',
    blurb:
      'یه سایت معرفی تمیز و سریع که روی موبایل هم درست دیده بشه. برای معرفی خودت یا کسب‌وکارت.',
    bullets: ['طراحی responsive', 'فرم تماس', 'سئوی پایه'],
    tags: ['سایت', 'موبایل‌پسند', 'معرفی'],
    tone: 'shop',
    href: '/demo/shop/',
    image: '/images/demo-shop.png',
  },
];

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
    time: '۲ تا ۴ روز',
  },
  {
    title: 'ساختن',
    what: 'کد می‌زنم و هر هفته یه نسخه قابل‌دیدن تحویلت می‌دم، نه یه فایل سربسته.',
    you: 'هر هفته می‌بینی و نکته‌ها رو می‌گی.',
    time: '۱ تا ۳ هفته',
  },
  {
    title: 'تحویل و آموزش',
    what: 'روی دامنه خودت منتشر می‌کنم، استفاده رو یادت می‌دم و ۶ ماه پشتیبانی (قابل تمدید) داری.',
    you: 'تحویل رو تأیید می‌کنی و یاد می‌گیری چطور کار کنی.',
    time: '۱ تا ۲ روز',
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
    name: 'ربات ساده',
    tone: 'sky',
    price: '۱.۵ میلیون',
    priceNote: 'تومان، شروع از',
    bestFor: 'ربات تلگرام ساده',
    delivery: 'حدود ۱ هفته',
    support: '۶ ماه (قابل تمدید)',
    rows: [
      { label: 'ربات تلگرام', value: 'دارد', included: true },
      { label: 'منو و دکمه', value: 'دارد', included: true },
      { label: 'پاسخ خودکار', value: 'دارد', included: true },
      { label: 'اتصال به دیتابیس', value: 'ندارد', included: false },
      { label: 'پنل مدیریت', value: 'ندارد', included: false },
    ],
  },
  {
    name: 'ربات + سایت',
    tone: 'mint',
    price: '۳.۵ میلیون',
    priceNote: 'تومان، شروع از',
    bestFor: 'ربات تلگرام + سایت معرفی',
    delivery: '۲ تا ۳ هفته',
    support: '۶ ماه (قابل تمدید)',
    featured: true,
    rows: [
      { label: 'ربات تلگرام', value: 'دارد', included: true },
      { label: 'سایت معرفی', value: 'دارد', included: true },
      { label: 'فرم تماس', value: 'دارد', included: true },
      { label: 'موبایل‌پسند', value: 'دارد', included: true },
      { label: 'سئوی پایه', value: 'دارد', included: true },
      { label: 'پنل مدیریت', value: 'ندارد', included: false },
    ],
  },
  {
    name: 'سفارشی',
    tone: 'violet',
    price: 'برآورد اختصاصی',
    priceNote: 'بر اساس پروژه',
    bestFor: 'اسکریپت، پروژه خاص',
    delivery: 'بر اساس پروژه',
    support: '۶ ماه (قابل تمدید)',
    rows: [
      { label: 'اسکریپت پایتون', value: 'دارد', included: true },
      { label: 'ربات پیشرفته', value: 'دارد', included: true },
      { label: 'اتوماسیون', value: 'دارد', included: true },
      { label: 'پردازش داده', value: 'دارد', included: true },
      { label: 'مشاوره رایگان', value: 'دارد', included: true },
    ],
  },
];

export const faqs = [
  {
    q: 'چقدر طول می‌کشه؟',
    a: 'ربات تلگرام ساده حدود ۱ هفته، ربات + سایت ۲ تا ۳ هفته، اسکریپت پایتون چند روز تا ۱ هفته. زمان دقیق رو در پیشنهاد می‌نویسم.',
  },
  {
    q: 'قیمت نهاییش چطوری مشخص می‌شه؟',
    a: 'اول یه گفت‌وگوی کوتاه داریم، بعد یه پیشنهاد کتبی می‌فرستم با محدوده کار، زمان و مبلغ. تا اون رو تأیید نکنی هیچ هزینه‌ای شروع نمی‌شه.',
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
  {
    q: 'پروژه‌های بزرگ هم انجام می‌دی؟',
    a: 'پروژه‌های بزرگ رو با کمک ابزارهای مدرن (هوش مصنوعی) و تجربهٔ جمعی انجام می‌دم. اول یه گفت‌وگو داریم تا ببینیم چی می‌شه کرد.',
  },
];

export const projectTypes = [
  'ربات تلگرام',
  'اسکریپت پایتون',
  'سایت ساده',
  'ربات مدیریت گروه',
  'اتوماسیون',
  'مطمئن نیستم',
];

export const budgetOptions = [
  'زیر ۲ میلیون',
  '۲ تا ۴ میلیون',
  '۴ تا ۸ میلیون',
  'بالای ۸ میلیون',
  'نمی‌دانم، راهنمایی می‌خواهم',
];

export const timelineOptions = ['هرچه زودتر', '۱ تا ۲ ماه', '۳ ماه یا بیشتر', 'هنوز عجله‌ای نیست'];

export const readinessOptions = ['آماده شروع هستم', 'فقط برآورد قیمت می‌خواهم'];

export const contactChannels = ['تلگرام', 'واتساپ', 'ایمیل'] as const;

export const preferredTimes = ['صبح', 'بعدازظهر', 'شب', 'فرقی نمی‌کند'];
