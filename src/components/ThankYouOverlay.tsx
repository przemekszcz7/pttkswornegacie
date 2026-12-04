import { CheckCircle2 } from 'lucide-react';
import { USTAWIENIA } from '../content';

export default function ThankYouOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[200] bg-tawerna-dark flex items-center justify-center p-6 text-center"
      role="alertdialog"
      aria-modal="true"
    >
      <div className="max-w-2xl flex flex-col items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
          <CheckCircle2 className="w-14 h-14" />
        </div>
        <h2 className="font-display font-black text-4xl md:text-5xl text-white">{USTAWIENIA.dziekujeTytul}</h2>
        <p className="font-serif text-xl md:text-2xl text-tawerna-cream leading-relaxed">{USTAWIENIA.dziekujeTekst}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 px-10 py-4 bg-tawerna-gold hover:bg-tawerna-gold-hover text-tawerna-dark font-black text-xl rounded-xl cursor-pointer"
        >
          {USTAWIENIA.dziekujeGuzik}
        </button>
      </div>
    </div>
  );
}
