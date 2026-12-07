import { useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Work } from './components/Work';
import { About } from './components/About';
import { Process } from './components/Process';
import { Pricing } from './components/Pricing';
import { Faq } from './components/Faq';
import { Contact } from './components/Contact';
import { OrderForm } from './components/OrderForm';
import { Footer } from './components/Footer';
import { NotFound } from './components/NotFound';

function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function App() {
  const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';

  useEffect(() => {
    if (isHome && window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }, [isHome]);

  useReveal();

  if (!isHome) {
    return <NotFound />;
  }

  return (
    <>
      <a href="#main" className="skip-link">
        رفتن به محتوا
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <Work />
        <About />
        <Process />
        <Pricing />
        <Faq />
        <Contact />
        <OrderForm />
      </main>
      <Footer />
    </>
  );
}
