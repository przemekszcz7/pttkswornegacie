import { CheckCircle2 } from 'lucide-react';
import ImageGallery from './ImageGallery';
import BookingInquiry from './BookingInquiry';
import type { Domek } from '../content';

export default function CottageModule({ domek, onSent }: { domek: Domek; onSent: () => void }) {
  const id = `domek-${domek.numer}`;
  return (
    <article
      id={id}
      className="scroll-mt-28 bg-[#1a0e08]/90 border-2 border-tawerna-gold/30 rounded-3xl p-5 md:p-8 shadow-2xl"
    >
      {/* Nagłówek modułu */}
      <header className="mb-6 pb-5 border-b border-tawerna-gold/20 text-left">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="w-11 h-11 rounded-full bg-tawerna-gold text-tawerna-dark font-black text-xl flex items-center justify-center shrink-0">
            {domek.numer}
          </span>
          <span className="px-3 py-1 bg-tawerna-gold/10 text-tawerna-gold rounded-full text-xs font-mono font-bold tracking-wider uppercase border border-tawerna-gold/25">
            {domek.badge}
          </span>
        </div>
        <h3 className="font-display font-black text-3xl md:text-4xl text-white tracking-tight">{domek.nazwa}</h3>
        <p className="font-serif italic text-tawerna-gold text-base md:text-lg mt-1">{domek.podtytul}</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lewa kolumna: opis, atuty, galeria */}
        <div className="lg:col-span-7 flex flex-col gap-6 text-left">
          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-tawerna-dark/60 px-5 py-3 rounded-xl border border-tawerna-gold/25">
              <span className="block text-[11px] font-mono text-tawerna-gold uppercase tracking-wider font-bold">Cena</span>
              {domek.cena > 0 ? (
                <>
                  <span className="font-sans font-black text-white text-3xl">{domek.cena} zł</span>{' '}
                  <span className="text-base text-tawerna-cream font-serif italic">/ doba</span>
                </>
              ) : (
                <span className="font-sans font-black text-white text-xl">zapytaj o cenę</span>
              )}
            </div>
          </div>

          <p className="text-base md:text-lg text-tawerna-cream leading-relaxed">{domek.opis}</p>

          <div className="bg-tawerna-dark/45 p-4 rounded-xl border border-tawerna-gold/20">
            <span className="text-xs font-mono font-bold text-tawerna-gold uppercase tracking-wider">Atuty domku:</span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-base text-tawerna-cream">
              {domek.atuty.map((a, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{a.tekst}</span>
                </li>
              ))}
            </ul>
          </div>

          <ImageGallery images={domek.zdjecia} title={domek.nazwa} />
        </div>

        {/* Prawa kolumna: kalendarz + formularz */}
        <div className="lg:col-span-5">
          <BookingInquiry
            cottageId={id}
            cottageName={domek.nazwa}
            calendarId={domek.calendarId}
            cottageNumber={domek.numer}
            pricePerDay={domek.cena}
            onSent={onSent}
          />
        </div>
      </div>
    </article>
  );
}
