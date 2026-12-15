// صفحه‌های قیمت، درباره من، ارتباط، ثبت سفارش و سؤال‌ها.
// هر صفحه بخش آمادهٔ خود را نمایش می‌دهد، اما با سرصفحه و آدرس جدا.

import { Pricing } from '../components/Pricing';
import { About } from '../components/About';
import { Contact } from '../components/Contact';
import { OrderForm } from '../components/OrderForm';
import { Faq } from '../components/Faq';
import { Process } from '../components/Process';
import { Quote } from '../components/Quote';
import { Referral } from '../components/Referral';
import { PageHero, PageShell, CtaBand } from './Page';

export function PricingPage() {
  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'قیمت', href: '/pricing' },
      ]}
    >
      <PageHero
        eyebrow="بسته‌ها و هزینه"
        title="قیمت سایت، فروشگاه و اپلیکیشن"
        lead="هر بسته نقطهٔ شروع است و مبلغ نهایی پس از گفت‌وگو در پیشنهاد مکتوب مشخص می‌شود. هزینهٔ دامنه، سرور و درگاه پرداخت جداگانه و به نام شماست."
      />
      <Pricing />
      <Quote />
      <CtaBand title="نمی‌دانید کدام بسته مناسب است؟" />
    </PageShell>
  );
}

export function AboutPage() {
  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'درباره من', href: '/about' },
      ]}
    >
      <PageHero
        eyebrow="تجربه و روش کار"
        title="یک نفر، از گفت‌وگوی اول تا تحویل"
        lead="پیام شما را خودم می‌خوانم، کار را خودم انجام می‌دهم و پاسخ‌گو هستم. این صفحه دربارهٔ تجربه، مهارت و روش کار است."
      />
      <About />
      <Process />
      <CtaBand />
    </PageShell>
  );
}

export function ContactPage() {
  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'ارتباط', href: '/contact' },
      ]}
    >
      <PageHero
        eyebrow="راه‌های ارتباط"
        title="تماس و مشاورهٔ رایگان"
        lead="برای گفت‌وگو نیازی به تکمیل فرم نیست. یکی از روش‌های زیر را انتخاب کنید؛ پیام را خودم می‌خوانم و پاسخ می‌دهم."
      />
      <Contact />
      <Referral />
    </PageShell>
  );
}

export function OrderPage() {
  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'ثبت سفارش', href: '/order' },
      ]}
    >
      <PageHero
        eyebrow="فرم کوتاه سفارش"
        title="سفارش خود را ثبت کنید"
        lead="فرم کوتاه است: نوع پروژه، محدودهٔ بودجه، زمان تحویل و راه تماس. پیش از تأیید شما هیچ هزینه‌ای آغاز نمی‌شود."
      />
      <OrderForm />
    </PageShell>
  );
}

export function FaqPage() {
  return (
    <PageShell
      crumbs={[
        { name: 'خانه', href: '/' },
        { name: 'سؤال‌ها', href: '/faq' },
      ]}
    >
      <PageHero
        eyebrow="پاسخ کوتاه"
        title="پرسش‌هایی که پیش از سفارش مطرح می‌شود"
        lead="پاسخ هشت پرسش رایج دربارهٔ قیمت، زمان، مالکیت کد، پرداخت و پشتیبانی."
      />
      <Faq />
      <CtaBand title="پاسخ پرسش خود را پیدا نکردید؟" />
    </PageShell>
  );
}
