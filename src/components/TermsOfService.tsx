import React, { useEffect } from 'react';
import { ArrowLeft, Scale } from 'lucide-react';
import { marked } from 'marked';
import { REGULAMIN } from '../content';

interface TermsOfServiceProps {
  onBack?: () => void;
}

export default function TermsOfService({ onBack }: TermsOfServiceProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = 'Regulamin Serwisu - Stanica Wodna i Tawerna PTTK Swornegacie';
  }, []);

  const handleGoBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.hash = '';
    }
  };

  return (
    <div className="min-h-screen bg-tawerna-dark text-tawerna-cream pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">

        {/* Back Button */}
        <div className="mb-8">
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 bg-tawerna-wood/60 hover:bg-tawerna-gold hover:text-tawerna-dark text-tawerna-sand px-4 py-2.5 rounded-xl border border-tawerna-gold/30 transition-all font-sans font-bold text-xs md:text-sm shadow-md group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Powrót do strony głównej
          </button>
        </div>

        {/* Header Card */}
        <div className="bg-[#1a0e08]/95 border-2 border-tawerna-gold/35 rounded-3xl p-6 md:p-10 shadow-2xl mb-8 relative overflow-hidden text-left">
          <div className="flex items-center gap-3 text-tawerna-gold mb-3">
            <Scale className="w-7 h-7 text-tawerna-gold" />
            <span className="font-display tracking-widest text-xs uppercase font-bold">Dokument prawny serwisu</span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-tight">
            REGULAMIN SERWISU
          </h1>
          <p className="font-serif italic text-tawerna-gold text-lg md:text-xl mt-1">
            Stanica Wodna i Tawerna PTTK Swornegacie
          </p>
          <p className="text-xs font-mono text-tawerna-sand/80 mt-1 uppercase tracking-wider">
            serwisu internetowego pttkswornegacie.pl
          </p>

          <div className="mt-6 border-l-4 border-tawerna-gold pl-4 bg-tawerna-wood/30 py-3 pr-3 rounded-r-lg text-sm text-tawerna-cream">
            Niniejszy Regulamin określa zasady korzystania z serwisu internetowego działającego pod adresem{' '}
            <a href="https://www.pttkswornegacie.pl" className="text-tawerna-gold underline hover:text-white transition">
              www.pttkswornegacie.pl
            </a>, w tym zasady dokonywania rezerwacji domków, kajaków oraz usług gastronomicznych świadczonych przez Stanicę Wodną i Tawernę PTTK Swornegacie.
          </div>
        </div>

        {/* Content Sections – treść z panelu (src/content/regulamin.json) */}
        <div className="space-y-6 text-left">
          {REGULAMIN.paragrafy.map((p, i) => (
            <div key={i} className="bg-[#150b07]/90 border border-tawerna-gold/20 rounded-2xl p-6 md:p-8 shadow-lg">
              <h2 className="font-display font-bold text-xl md:text-2xl text-tawerna-gold mb-4 flex items-center gap-2">
                <span className="min-w-8 h-8 px-2 rounded-full bg-tawerna-gold/15 border border-tawerna-gold/30 inline-flex items-center justify-center text-xs text-tawerna-gold font-mono font-bold">{p.numer}</span>
                {p.tytul}
              </h2>
              <div
                className="regulamin-tresc text-sm md:text-base text-tawerna-cream leading-relaxed"
                dangerouslySetInnerHTML={{ __html: marked.parse(p.tresc || '', { breaks: true, async: false }) as string }}
              />
              {i === REGULAMIN.paragrafy.length - 1 && (
                <div className="mt-4 pt-4 border-t border-tawerna-gold/15 flex items-center justify-between text-xs text-tawerna-sand">
                  <span>Status: Obowiązujący</span>
                  <span className="font-mono text-tawerna-gold font-bold">Regulamin obowiązuje od dnia: {REGULAMIN.obowiazujeOd}.</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Navigation */}
        <div className="mt-12 text-center">
          <button
            onClick={handleGoBack}
            className="px-8 py-3.5 bg-tawerna-gold hover:bg-tawerna-gold-hover text-tawerna-dark font-sans font-bold text-sm md:text-base rounded-xl transition-all shadow-xl hover:scale-[1.02] cursor-pointer"
          >
            Wróć do strony głównej
          </button>
        </div>

      </div>
    </div>
  );
}
