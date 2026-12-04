import { useState, useEffect } from 'react';
import Header from './components/Header';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import CottageModule from './components/CottageModule';
import ImageGallery from './components/ImageGallery';
import ThankYouOverlay from './components/ThankYouOverlay';
import { STRONA, USTAWIENIA, DOMKI, MENU, asset } from './content';
import ProgressiveImage from './components/ProgressiveImage';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import CookiePolicy from './components/CookiePolicy';
import CookieBanner from './components/CookieBanner';
import { 
  CheckCircle2, 
  Coffee, 
  ArrowRight,
  Phone,
  Calendar,
  Utensils,
  Home,
  ShieldCheck,
  BookOpen,
  Mail
} from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [currentLegalView, setCurrentLegalView] = useState<'privacy' | 'terms' | 'cookies' | null>(null);
  const [showThanks, setShowThanks] = useState(false);

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;

      if (hash === '#regulamin' || pathname.includes('regulamin')) {
        setCurrentLegalView('terms');
      } else if (hash === '#polityka-prywatnosci' || pathname.includes('polityka-prywatnosci')) {
        setCurrentLegalView('privacy');
      } else if (hash === '#polityka-cookies' || hash === '#cookies' || pathname.includes('polityka-cookies')) {
        setCurrentLegalView('cookies');
      } else {
        setCurrentLegalView(null);
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    window.addEventListener('popstate', checkHash);

    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('popstate', checkHash);
    };
  }, []);

  const handleOpenPrivacy = () => {
    setCurrentLegalView('privacy');
    window.location.hash = 'polityka-prywatnosci';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTerms = () => {
    setCurrentLegalView('terms');
    window.location.hash = 'regulamin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCookies = () => {
    setCurrentLegalView('cookies');
    window.location.hash = 'polityka-cookies';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromLegal = () => {
    setCurrentLegalView(null);
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentLegalView === 'privacy') {
    return (
      <div className="bg-tawerna-dark text-tawerna-cream font-sans overflow-x-hidden min-h-screen">
        <Header />
        <PrivacyPolicy onBack={handleBackFromLegal} />
        <Footer onOpenPrivacy={handleOpenPrivacy} onOpenTerms={handleOpenTerms} onOpenCookies={handleOpenCookies} />
        <CookieBanner onOpenCookies={handleOpenCookies} />
      </div>
    );
  }

  if (currentLegalView === 'terms') {
    return (
      <div className="bg-tawerna-dark text-tawerna-cream font-sans overflow-x-hidden min-h-screen">
        <Header />
        <TermsOfService onBack={handleBackFromLegal} />
        <Footer onOpenPrivacy={handleOpenPrivacy} onOpenTerms={handleOpenTerms} onOpenCookies={handleOpenCookies} />
        <CookieBanner onOpenCookies={handleOpenCookies} />
      </div>
    );
  }

  if (currentLegalView === 'cookies') {
    return (
      <div className="bg-tawerna-dark text-tawerna-cream font-sans overflow-x-hidden min-h-screen">
        <Header />
        <CookiePolicy onBack={handleBackFromLegal} />
        <Footer onOpenPrivacy={handleOpenPrivacy} onOpenTerms={handleOpenTerms} onOpenCookies={handleOpenCookies} />
        <CookieBanner onOpenCookies={handleOpenCookies} />
      </div>
    );
  }

  const { hero, onas, rezerwacja, tawerna } = STRONA;

  return (
    <div className="bg-tawerna-dark text-tawerna-cream font-sans overflow-x-hidden min-h-screen">
      {showThanks && <ThankYouOverlay onClose={() => { setShowThanks(false); window.scrollTo({ top: 0 }); }} />}

      <Header />

      {/* 1. HERO */}
      <section className="relative min-h-[85vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={asset(hero.zdjecie)}
            alt="Stanica Swornegacie zachód słońca"
            className="w-full h-full object-cover select-none filter brightness-[0.3]"
            referrerPolicy="no-referrer"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-tawerna-dark via-transparent to-tawerna-dark/50"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-tawerna-dark/80 via-transparent to-tawerna-dark/40"></div>
        </div>

        <div className="max-w-5xl mx-auto px-4 md:px-8 text-center relative z-10 flex flex-col items-center gap-6 mt-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-center"
          >
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-8xl leading-tight tracking-tight text-white glow-gold uppercase">
              {hero.tytul} <span className="text-tawerna-gold block font-serif lowercase italic font-normal text-3xl sm:text-5xl md:text-6xl tracking-normal mt-2 text-balance">{hero.podtytul}</span>
            </h1>
            <p className="max-w-2xl text-[#fdfcf9] text-lg md:text-xl mt-6 font-serif italic text-balance">{hero.opis}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 mt-6 w-full sm:w-auto"
          >
            <a href="#zarezerwuj" className="px-8 py-4 bg-tawerna-gold hover:bg-tawerna-gold-hover text-tawerna-dark font-sans font-bold text-base md:text-lg rounded-xl transition-all shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer">
              <BookOpen className="w-5 h-5" />
              {hero.przyciskRezerwuj}
            </a>
            <a href="#tawerna" className="px-8 py-4 bg-[#3a2216]/90 hover:bg-[#3a2216] border-2 border-tawerna-gold/45 hover:border-tawerna-gold text-tawerna-cream font-sans font-bold text-base md:text-lg rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer">
              <Coffee className="w-5 h-5 text-tawerna-gold" />
              {hero.przyciskMenu}
            </a>
            <a href={`tel:${USTAWIENIA.telefonLink}`} className="px-8 py-4 bg-emerald-700 hover:bg-emerald-800 text-white font-sans font-bold text-base md:text-lg rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer">
              <Phone className="w-5 h-5" />
              {hero.przyciskTelefon}: {USTAWIENIA.telefon}
            </a>
          </motion.div>
        </div>
      </section>

      {/* 2. O NAS */}
      <section id="o-nas" className="py-24 bg-tawerna-dark border-t border-tawerna-gold/15 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6 text-left">
              <div className="flex items-center gap-2 text-tawerna-gold">
                <ShieldCheck className="w-6 h-6" />
                <span className="font-display tracking-widest text-sm font-bold uppercase">{onas.etykieta}</span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl text-tawerna-cream tracking-tight leading-tight">
                {onas.tytul} <br />
                <span className="text-tawerna-gold font-serif italic text-3xl md:text-4xl font-normal">{onas.podtytul}</span>
              </h2>
              <p className="font-serif italic text-white font-medium text-lg md:text-xl border-l-4 border-tawerna-gold pl-4 leading-relaxed bg-tawerna-wood/30 py-4 pr-3 rounded-r-lg">
                {onas.cytat}
              </p>
              <p className="text-base md:text-lg leading-relaxed text-tawerna-cream text-left">{onas.tekst}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
                {onas.atuty.map((a, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 text-tawerna-gold flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-serif font-bold text-base text-tawerna-cream">{a.tytul}</h4>
                      <p className="text-sm text-tawerna-cream/90">{a.opis}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="w-full aspect-[4/5] overflow-hidden rounded-2xl wood-frame relative shadow-2xl">
                <ProgressiveImage src={asset(onas.zdjecie)} alt="Stanica PTTK Swornegacie" containerClassName="w-full h-full" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <div className="mt-20 border-t border-tawerna-gold/10 pt-12">
            <h3 className="font-display font-bold text-2xl text-tawerna-cream mb-8 text-center uppercase tracking-wider">
              {onas.galeriaTytul}
            </h3>
            <div className="max-w-5xl mx-auto">
              <ImageGallery images={onas.galeria} title="Stanica PTTK Swornegacie" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. ZAREZERWUJ NOCLEG */}
      <section id="zarezerwuj" className="py-24 bg-tawerna-wood/25 border-y border-tawerna-gold/15 relative">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 text-tawerna-gold mb-3">
              <Home className="w-6 h-6" />
              <span className="font-display tracking-widest text-sm font-bold uppercase">{rezerwacja.etykieta}</span>
            </div>
            <h2 className="font-display font-black text-4xl md:text-5xl text-tawerna-cream tracking-tight mb-4 text-balance">
              {rezerwacja.tytul}
            </h2>
            <p className="max-w-2xl mx-auto text-tawerna-cream text-lg md:text-xl font-serif italic text-balance">{rezerwacja.opis}</p>
            <div className="inline-flex items-center gap-2 mt-5 px-4 py-2 bg-emerald-950/70 border border-emerald-500/30 rounded-full text-sm text-emerald-200 shadow-lg text-left">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{rezerwacja.info}</span>
            </div>
          </div>

          {/* MAPKA DOMKÓW */}
          <div className="max-w-5xl mx-auto mb-10 bg-[#1a0e08]/90 border-2 border-tawerna-gold/30 rounded-3xl p-5 md:p-8 shadow-2xl">
            <h3 className="font-display font-black text-2xl md:text-3xl text-white text-center mb-2">{rezerwacja.mapaTytul}</h3>
            <p className="text-center text-tawerna-cream text-base md:text-lg mb-5">{rezerwacja.mapaOpis}</p>
            <div className="rounded-2xl overflow-hidden border-2 border-tawerna-gold/30 bg-tawerna-wood">
              <img src={asset(rezerwacja.mapaZdjecie)} alt={rezerwacja.mapaAlt} loading="lazy" referrerPolicy="no-referrer" className="w-full h-auto block" />
            </div>
          </div>

          {/* SZYBKA NAWIGACJA */}
          <div className="max-w-5xl mx-auto mb-14 text-center">
            <p className="text-tawerna-gold font-bold mb-3">{rezerwacja.nawigacjaTytul}</p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {DOMKI.map((d) => (
                <a
                  key={d.numer}
                  href={`#domek-${d.numer}`}
                  title={d.nazwa}
                  className="min-w-12 h-12 px-3 flex items-center justify-center rounded-xl bg-tawerna-gold/15 hover:bg-tawerna-gold text-tawerna-gold hover:text-tawerna-dark border-2 border-tawerna-gold/40 font-black text-lg transition cursor-pointer"
                >
                  {d.numer}
                </a>
              ))}
            </div>
          </div>

          {/* 19 MODUŁÓW DOMKÓW */}
          <div className="flex flex-col gap-16 max-w-6xl mx-auto mb-10">
            {DOMKI.map((d) => (
              <CottageModule key={d.numer} domek={d} onSent={() => setShowThanks(true)} />
            ))}
          </div>

          <p className="text-center text-sm text-tawerna-sand">
            Wysyłając zapytanie akceptujesz{' '}
            <a href="#regulamin" onClick={handleOpenTerms} className="text-tawerna-gold font-bold underline cursor-pointer">Regulamin</a> oraz{' '}
            <a href="#polityka-prywatnosci" onClick={handleOpenPrivacy} className="text-tawerna-gold font-bold underline cursor-pointer">Politykę Prywatności</a>.
          </p>
        </div>
      </section>

      {/* 4. TAWERNA */}
      <section id="tawerna" className="py-24 bg-[#140a04] border-b border-tawerna-gold/15 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-tawerna-gold/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto mb-16">
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden wood-frame shadow-xl">
                <ProgressiveImage src={asset(tawerna.zdjecie)} alt="Tawerna PTTK wnętrze" containerClassName="w-full h-full" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col gap-6 text-left">
              <div className="flex items-center gap-2 text-tawerna-gold">
                <Coffee className="w-6 h-6" />
                <span className="font-display tracking-widest text-sm font-bold uppercase">{tawerna.etykieta}</span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl text-tawerna-cream tracking-tight leading-tight uppercase">{tawerna.tytul}</h2>
              <p className="font-serif font-bold italic text-tawerna-gold text-lg md:text-xl">{tawerna.podtytul}</p>
              <p className="text-base md:text-lg text-tawerna-cream text-left leading-relaxed">{tawerna.opis}</p>
            </div>
          </div>

          <div className="max-w-5xl mx-auto mt-16 bg-[#1a0e08]/95 border-2 border-tawerna-gold/40 p-6 md:p-12 rounded-3xl shadow-2xl relative">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 text-tawerna-gold mb-2">
                <Utensils className="w-5 h-5" />
                <span className="font-display text-xs tracking-widest uppercase font-bold">{tawerna.menuEtykieta}</span>
              </div>
              <h3 className="font-serif font-bold text-2xl md:text-4xl text-white">{tawerna.menuTytul}</h3>
              <div className="w-16 h-0.5 bg-tawerna-gold mx-auto mt-3"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {MENU.map((section, idx) => (
                <div key={idx} className="flex flex-col gap-6 text-left">
                  <h4 className="font-serif font-black text-xl md:text-2xl text-tawerna-gold pb-2 border-b border-tawerna-gold/30">{section.tytul}</h4>
                  <div className="flex flex-col gap-6">
                    {section.pozycje.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex flex-col gap-1 group">
                        <div className="flex justify-between items-baseline gap-4">
                          <h5 className="font-serif font-bold text-base md:text-lg text-white flex-1">
                            {item.nazwa}
                            {item.etykieta && (
                              <span className="ml-2 inline-block px-2 py-0.5 text-[10px] font-sans font-bold uppercase rounded bg-emerald-700/20 text-emerald-400 border border-emerald-500/30">
                                {item.etykieta}
                              </span>
                            )}
                          </h5>
                          <span className="font-sans font-black text-tawerna-gold text-base md:text-lg shrink-0">{item.cena}</span>
                        </div>
                        {item.opis && <p className="text-xs md:text-sm text-tawerna-sand italic leading-relaxed pr-6">{item.opis}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-12 pt-8 border-t border-tawerna-gold/20 text-sm font-serif italic text-tawerna-sand">
              {tawerna.menuStopka}
            </div>
          </div>
        </div>
      </section>

      {/* 5. KONTAKT */}
      <ContactForm />

      <Footer onOpenPrivacy={handleOpenPrivacy} onOpenTerms={handleOpenTerms} onOpenCookies={handleOpenCookies} />
      <CookieBanner onOpenCookies={handleOpenCookies} />
    </div>
  );
}
