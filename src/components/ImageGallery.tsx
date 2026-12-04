import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { asset } from '../content';

export interface GalleryImage {
  image: string;
  alt?: string;
}

interface Props {
  images: GalleryImage[];
  title: string;
}

/**
 * Galeria dla seniorów: 8 dużych miniaturek widocznych od razu (bez przewijania).
 * Kliknięcie otwiera duże zdjęcie z OGROMNYMI przyciskami „Poprzednie / Następne”
 * (działa też przesunięcie palcem i strzałki na klawiaturze).
 */
export default function ImageGallery({ images, title }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const [touchX, setTouchX] = useState<number | null>(null);
  const list = images.slice(0, 8);

  const prev = useCallback(
    () => setOpen((i) => (i === null ? i : (i - 1 + list.length) % list.length)),
    [list.length]
  );
  const next = useCallback(
    () => setOpen((i) => (i === null ? i : (i + 1) % list.length)),
    [list.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, prev, next]);

  return (
    <div>
      <p className="text-sm font-bold text-tawerna-gold mb-2">
        Zdjęcia – kliknij w zdjęcie, aby powiększyć
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {list.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Powiększ zdjęcie ${i + 1} z ${list.length} – ${title}`}
            className="aspect-[4/3] rounded-lg overflow-hidden border-2 border-tawerna-gold/30 hover:border-tawerna-gold focus:border-tawerna-gold focus:outline-none cursor-pointer bg-tawerna-wood"
          >
            <img
              src={asset(img.image)}
              alt={img.alt || `${title} – zdjęcie ${i + 1}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria – ${title}`}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
            setTouchX(null);
          }}
        >
          <div className="flex items-center justify-between gap-3 p-3 md:p-4">
            <p className="text-white font-bold text-base md:text-xl">
              {title} · zdjęcie {open + 1} z {list.length}
            </p>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="flex items-center gap-2 px-4 py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-base md:text-lg rounded-xl cursor-pointer shrink-0"
            >
              <X className="w-6 h-6" /> Zamknij
            </button>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center px-2" onClick={() => setOpen(null)}>
            <img
              src={asset(list[open].image)}
              alt={list[open].alt || title}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 p-3 md:p-4">
            <button
              type="button"
              onClick={prev}
              className="flex items-center justify-center gap-2 py-4 bg-tawerna-gold hover:bg-tawerna-gold-hover text-tawerna-dark font-black text-lg md:text-xl rounded-xl cursor-pointer"
            >
              <ChevronLeft className="w-7 h-7" /> Poprzednie
            </button>
            <button
              type="button"
              onClick={next}
              className="flex items-center justify-center gap-2 py-4 bg-tawerna-gold hover:bg-tawerna-gold-hover text-tawerna-dark font-black text-lg md:text-xl rounded-xl cursor-pointer"
            >
              Następne <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
