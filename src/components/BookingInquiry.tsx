import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar as CalendarIcon, AlertCircle, Phone, Mail, FileText, User, RefreshCw, Lock, Send } from 'lucide-react';
import { sendInquiry } from '../sendInquiry';
import { USTAWIENIA } from '../content';

// Klucz do ODCZYTU publicznych kalendarzy Google (ograniczony referrerem w Google Cloud Console)
// Integracja z kalendarzem Google WYŁĄCZONA. Aby włączyć ponownie, zmień na true.
const CALENDAR_ENABLED = false;

const API_KEY = 'AIzaSyAkBPo1RwLm0Uo5BE7YitkQSU8FN2dy1Sw';

interface BookedRange { start: string; end: string; }

interface Props {
  cottageId: string;      // unikalne id (np. "domek-4")
  cottageName: string;
  calendarId: string;     // opcjonalny własny kalendarz domku (łączony ze wspólnym kalendarzem z Ustawień)
  cottageNumber: number;
  pricePerDay: number;    // 0 = cena nieustalona
  onSent: () => void;
}


// ── Wspólny kalendarz: jeden kalendarz dla wszystkich domków ─────────────────
// Format tytułu wydarzenia:  Domek 4 – Kowalski
//   Domek 4 – Kowalski            → domek 4
//   Domki 4, 5, 6 – grupa         → domki 4, 5 i 6
//   Domki 4 do 7 – kolonie        → domki 4, 5, 6, 7
//   Wszystkie domki – remont      → wszystkie domki
// Liczy się tylko początek tytułu (do numerów); opis po myślniku jest dowolny.
const SHARED_CALENDAR_ID: string = (USTAWIENIA as any).kalendarzGlowny || '';
const eventsCache = new Map<string, Promise<any[]>>();

function fetchCalendarEvents(id: string): Promise<any[]> {
  let p = eventsCache.get(id);
  if (!p) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const limit = new Date();
    limit.setDate(today.getDate() + 365);
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?key=${API_KEY}&timeMin=${encodeURIComponent(today.toISOString())}&timeMax=${encodeURIComponent(limit.toISOString())}&singleEvents=true&orderBy=startTime&maxResults=2500`;
    p = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()).items || [];
    });
    p.catch(() => eventsCache.delete(id)); // przy błędzie pozwól spróbować ponownie
    eventsCache.set(id, p);
  }
  return p;
}

function eventConcernsCottage(summary: string | undefined, number: number): boolean {
  const s = (summary || '').trim().toLowerCase();
  if (/^wszystkie/.test(s)) return true;
  const m = s.match(/^(?:domek|domki|dom|d)?\s*#?\s*(\d+)(?:\s+do\s+(\d+)|((?:\s*(?:,|\+|&|\bi\b|\boraz\b)\s*\d+)*))/);
  if (!m) return false;
  const first = Number(m[1]);
  if (m[2]) return number >= Math.min(first, Number(m[2])) && number <= Math.max(first, Number(m[2]));
  const nums = [first, ...((m[3] || '').match(/\d+/g) || []).map(Number)];
  return nums.includes(number);
}

const formatDateStr = (date: Date): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getDatesInRange = (startDateStr: string, endDateStr: string): string[] => {
  const dates: string[] = [];
  if (startDateStr === endDateStr) return [startDateStr];
  const current = new Date(startDateStr + 'T12:00:00');
  const end = new Date(endDateStr + 'T12:00:00');
  while (current < end) {
    dates.push(formatDateStr(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

export default function BookingInquiry({ cottageId, cottageName, calendarId, cottageNumber, pricePerDay, onSent }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const fpRef = useRef<any>(null);

  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [bookedRanges, setBookedRanges] = useState<BookedRange[]>([]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const blockedDatesSet = useMemo(() => {
    const set = new Set<string>();
    bookedRanges.forEach((r) => getDatesInRange(r.start, r.end).forEach((d) => set.add(d)));
    return set;
  }, [bookedRanges]);

  useEffect(() => {
    if (CALENDAR_ENABLED && (calendarId || SHARED_CALENDAR_ID)) fetchBookedEvents();
  }, [calendarId, cottageNumber]);

  useEffect(() => {
    let instance: any = null;
    const init = () => {
      if (!inputRef.current || !(window as any).flatpickr) return;
      if (fpRef.current) { try { fpRef.current.destroy(); } catch { /* ignore */ } }

      instance = (window as any).flatpickr(inputRef.current, {
        mode: 'range',
        minDate: 'today',
        locale: 'pl',
        disable: Array.from(blockedDatesSet),
        dateFormat: 'Y-m-d',
        onDayCreate: (_o: any, _s: any, _fp: any, dayElem: HTMLElement & { dateObj: Date }) => {
          if (!dayElem?.dateObj) return;
          const dateStr = formatDateStr(dayElem.dateObj);
          if (blockedDatesSet.has(dateStr)) {
            dayElem.classList.add('booked-day', 'flatpickr-disabled');
            dayElem.setAttribute('title', 'Termin zajęty');
            dayElem.style.pointerEvents = 'none';
          }
        },
        onChange: (selected: Date[], _s: string, inst: any) => {
          if (selected.length === 2) {
            const [start, end] = selected;
            const cur = new Date(start.getTime());
            let blocked = false;
            while (cur < end) {
              if (blockedDatesSet.has(formatDateStr(cur))) { blocked = true; break; }
              cur.setDate(cur.getDate() + 1);
            }
            if (blocked) {
              setRangeError('Wybrany zakres zawiera już zarezerwowane dni. Wybierz inny termin.');
              setCheckInDate(''); setCheckOutDate('');
              inst?.clear();
              return;
            }
            setRangeError(null);
            setCheckInDate(formatDateStr(start));
            setCheckOutDate(formatDateStr(end));
          } else {
            setRangeError(null);
            setCheckInDate(''); setCheckOutDate('');
          }
        },
      });
      fpRef.current = instance;
    };

    const iv = setInterval(() => {
      if ((window as any).flatpickr) { init(); clearInterval(iv); }
    }, 100);
    return () => {
      clearInterval(iv);
      if (instance) { try { instance.destroy(); } catch { /* ignore */ } }
    };
  }, [blockedDatesSet]);

  const fetchBookedEvents = async () => {
    if (!CALENDAR_ENABLED || (!calendarId && !SHARED_CALENDAR_ID)) return;
    setLoading(true);
    setError(null);
    setRangeError(null);
    try {
      // własny kalendarz domku (jeśli ustawiony) + wydarzenia z wspólnego kalendarza dotyczące tego domku
      const own = calendarId ? await fetchCalendarEvents(calendarId) : [];
      const shared = SHARED_CALENDAR_ID && SHARED_CALENDAR_ID !== calendarId
        ? (await fetchCalendarEvents(SHARED_CALENDAR_ID)).filter((ev: any) => eventConcernsCottage(ev.summary, cottageNumber))
        : [];
      const relevant = [...own, ...shared];
      const ranges: BookedRange[] = relevant
        .map((ev: any) => {
          if (ev.start?.date) return { start: ev.start.date, end: ev.end.date };
          if (ev.start?.dateTime) return { start: ev.start.dateTime.split('T')[0], end: ev.end.dateTime.split('T')[0] };
          return { start: '', end: '' };
        })
        .filter((r: BookedRange) => r.start && r.end);
      setBookedRanges(ranges);
    } catch (err) {
      console.error('Fetch Events Error:', err);
      setError('Nie udało się pobrać zajętych terminów. Możesz mimo to wybrać termin i wysłać zapytanie – sprawdzimy dostępność.');
    } finally {
      setLoading(false);
    }
  };

  const nights = (() => {
    if (!checkInDate || !checkOutDate) return 0;
    const d1 = new Date(checkInDate + 'T12:00:00');
    const d2 = new Date(checkOutDate + 'T12:00:00');
    return Math.ceil(Math.abs(d2.getTime() - d1.getTime()) / 86400000);
  })();
  const hasPrice = pricePerDay > 0;
  const totalPrice = nights * pricePerDay;
  const priceLabel = hasPrice ? `${totalPrice} zł` : 'do ustalenia';
  const isPhoneValid = phone.replace(/\D/g, '').length >= 9;
  const isDatesSelected = !!checkInDate && !!checkOutDate && nights > 0 && !rangeError;
  const canSubmit = isDatesSelected && fullName.trim() && isPhoneValid && email.trim() && termsAccepted && !sending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSending(true);
    setSendError(null);
    try {
      await sendInquiry({
        cottage: cottageName,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights,
        price: priceLabel,
        name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        notes: notes.trim(),
      });
      setFullName(''); setEmail(''); setPhone(''); setNotes('');
      setCheckInDate(''); setCheckOutDate(''); setTermsAccepted(false);
      fpRef.current?.clear();
      onSent();
    } catch (err: any) {
      console.error(err);
      setSendError(
        err?.message === 'NOT_CONFIGURED'
          ? 'Wysyłanie zapytań nie jest jeszcze skonfigurowane. Prosimy o kontakt telefoniczny.'
          : 'Nie udało się wysłać zapytania. Spróbuj ponownie lub zadzwoń do nas.'
      );
    } finally {
      setSending(false);
    }
  };

  const inputCls =
    'w-full bg-tawerna-dark border border-tawerna-gold/40 focus:border-tawerna-gold focus:outline-none rounded-lg p-3 text-base text-white placeholder-white/45';
  const labelCls = 'block text-sm font-bold text-tawerna-cream mb-1 flex items-center gap-1.5';

  return (
    <div className="bg-[#120a06]/95 border border-tawerna-gold/25 rounded-2xl p-5 shadow-lg text-left w-full">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-tawerna-gold/15">
        <h4 className="font-display font-black text-lg text-white leading-tight">Wybierz termin pobytu</h4>
        {(CALENDAR_ENABLED && (calendarId || SHARED_CALENDAR_ID)) && (
          <button
            type="button"
            onClick={fetchBookedEvents}
            disabled={loading}
            className="flex items-center gap-1 text-tawerna-sand hover:text-white px-2 py-1 rounded-md text-xs border border-tawerna-gold/20 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Odśwież
          </button>
        )}
      </div>

      {error && (
        <div className="bg-amber-950/40 border border-amber-500/25 text-tawerna-sand text-sm rounded-lg p-3 mb-4 flex gap-2">
          <AlertCircle className="w-4 h-4 text-tawerna-gold shrink-0 mt-0.5" /> <span>{error}</span>
        </div>
      )}
      {rangeError && (
        <div className="bg-red-950/80 border border-red-500/60 text-red-200 text-sm rounded-lg p-3 mb-4 flex gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" /> <span>{rangeError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls} htmlFor={`calendar-${cottageId}`}>
            Termin pobytu (kliknij dzień przyjazdu, potem dzień odjazdu)
          </label>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-tawerna-gold z-10 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              id={`calendar-${cottageId}`}
              placeholder="Kliknij, aby wybrać termin…"
              className={`${inputCls} pl-10 cursor-pointer font-mono`}
              readOnly
              required
            />
          </div>
        </div>

        {(CALENDAR_ENABLED && (calendarId || SHARED_CALENDAR_ID)) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="text-emerald-300 font-medium">● Wolny termin</span>
            <span className="text-red-300 font-medium line-through">✕ Termin zajęty</span>
            <span className="text-blue-300 font-medium">■ Twój wybór</span>
          </div>
        )}

        {isDatesSelected && (
          <div className="bg-tawerna-gold/15 border border-tawerna-gold/30 p-3 rounded-lg flex justify-between items-center text-sm">
            <div>
              <p className="text-white font-bold">Podsumowanie pobytu:</p>
              <p className="text-tawerna-cream">Przyjazd: <strong className="text-white">{checkInDate}</strong></p>
              <p className="text-tawerna-cream">
                Odjazd: <strong className="text-white">{checkOutDate}</strong> ({nights} {nights === 1 ? 'noc' : 'nocy'})
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-tawerna-sand">Cena łączna:</p>
              <strong className="text-tawerna-gold text-lg font-black">{priceLabel}</strong>
            </div>
          </div>
        )}

        <div className={`space-y-3.5 transition-opacity ${isDatesSelected ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="flex items-center gap-1.5 pb-1 border-b border-tawerna-gold/20">
            <span className="text-xs font-mono font-bold text-tawerna-gold uppercase tracking-wider">Twoje dane</span>
            {!isDatesSelected && <Lock className="w-3.5 h-3.5 text-tawerna-sand/50" />}
          </div>

          <div>
            <label className={labelCls}><User className="w-4 h-4 text-tawerna-gold" /> Imię i nazwisko *</label>
            <input type="text" disabled={!isDatesSelected || sending} value={fullName} onChange={(e) => setFullName(e.target.value)}
              placeholder={isDatesSelected ? 'np. Jan Kowalski' : 'Wybierz najpierw termin'} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}><Phone className="w-4 h-4 text-tawerna-gold" /> Telefon *</label>
            <input type="tel" disabled={!isDatesSelected || sending} value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder={isDatesSelected ? 'np. 798550017' : 'Wybierz termin'} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}><Mail className="w-4 h-4 text-tawerna-gold" /> E-mail *</label>
            <input type="email" disabled={!isDatesSelected || sending} value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder={isDatesSelected ? 'np. jan@gmail.com' : 'Wybierz termin'} className={inputCls} />
            <span className="text-xs text-tawerna-sand/80 block mt-1">Na ten adres wyślemy kopię zapytania i odpowiedź</span>
          </div>
          <div>
            <label className={labelCls}><FileText className="w-4 h-4 text-tawerna-gold" /> Uwagi (opcjonalnie)</label>
            <textarea rows={3} disabled={!isDatesSelected || sending} value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="np. liczba gości, dzieci, zwierzęta, specjalne życzenia…" className={`${inputCls} resize-none`} />
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer select-none bg-tawerna-dark/40 p-3 rounded-xl border border-tawerna-gold/20">
          <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-amber-500 cursor-pointer shrink-0" />
          <span className="text-sm text-tawerna-cream leading-snug">
            Akceptuję <a href="#regulamin" className="text-tawerna-gold font-bold underline">Regulamin</a> i{' '}
            <a href="#polityka-prywatnosci" className="text-tawerna-gold font-bold underline">Politykę Prywatności</a> oraz
            wyrażam zgodę na przetwarzanie danych osobowych w celu odpowiedzi na zapytanie.
          </span>
        </label>

        {sendError && (
          <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-lg text-sm text-red-200 flex gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" /> <span>{sendError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`w-full py-4 font-sans font-black text-lg rounded-xl flex items-center justify-center gap-2 shadow-lg ${
            canSubmit
              ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white cursor-pointer'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700/30'
          }`}
        >
          {sending ? (<><RefreshCw className="w-5 h-5 animate-spin" /> Wysyłanie…</>) : (<><Send className="w-5 h-5" /> WYŚLIJ ZAPYTANIE</>)}
        </button>
      </form>
    </div>
  );
}
