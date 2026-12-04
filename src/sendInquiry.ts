import { USTAWIENIA } from './content';

export interface InquiryData {
  cottage: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  price: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
}

async function sendOne(templateId: string, params: Record<string, string>) {
  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: USTAWIENIA.emailjsServiceId,
      template_id: templateId,
      user_id: USTAWIENIA.emailjsPublicKey,
      template_params: params,
    }),
  });
  if (!res.ok) throw new Error(await res.text());
}

/** Wysyła podsumowanie do właściciela ORAZ kopię do klienta (EmailJS). */
export async function sendInquiry(d: InquiryData) {
  const { emailjsServiceId, emailjsPublicKey, emailjsTemplateOwnerId, emailjsTemplateClientId, emailTo } = USTAWIENIA;
  if (!emailjsServiceId || !emailjsPublicKey || !emailjsTemplateOwnerId) {
    throw new Error('NOT_CONFIGURED');
  }

  const summary = [
    `Domek: ${d.cottage}`,
    `Przyjazd: ${d.checkIn}`,
    `Odjazd: ${d.checkOut} (${d.nights} ${d.nights === 1 ? 'noc' : 'nocy'})`,
    `Cena orientacyjna: ${d.price}`,
    '',
    `Imię i nazwisko: ${d.name}`,
    `Telefon: ${d.phone}`,
    `E-mail: ${d.email}`,
    `Uwagi: ${d.notes || '—'}`,
  ].join('\n');

  const params = {
    cottage: d.cottage,
    check_in: d.checkIn,
    check_out: d.checkOut,
    nights: String(d.nights),
    price: d.price,
    guest_name: d.name,
    guest_phone: d.phone,
    guest_email: d.email,
    notes: d.notes || '—',
    summary,
    reply_to: d.email,
  };

  // 1) do właściciela – MUSI się udać
  await sendOne(emailjsTemplateOwnerId, { ...params, to_email: emailTo });

  // 2) kopia do klienta – jeśli się nie uda, nie psujemy zgłoszenia
  if (emailjsTemplateClientId) {
    try {
      await sendOne(emailjsTemplateClientId, { ...params, to_email: d.email });
    } catch (e) {
      console.warn('Nie udało się wysłać kopii do klienta', e);
    }
  }
}
