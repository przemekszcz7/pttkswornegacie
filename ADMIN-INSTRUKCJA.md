# Instrukcja – panel, e-maile, zdjęcia

## 1. Wysyłanie zapytań na e-mail (EmailJS – darmowe, 200 maili/mies.)
Strona nie ma własnego serwera, więc maile wysyła usługa EmailJS. Jednorazowa konfiguracja (ok. 10 min):

1. Załóż konto na https://www.emailjs.com i w **Email Services** dodaj Gmaila (pttkswornegacie@gmail.com). Skopiuj **Service ID**.
2. W **Email Templates** utwórz DWA szablony:

   **Szablon A – do obiektu** (Settings → „To email” wpisz `{{to_email}}`, „Reply-To” wpisz `{{reply_to}}`)
   - Subject: `Nowe zapytanie: {{cottage}} ({{check_in}} – {{check_out}})`
   - Treść: `{{summary}}`

   **Szablon B – kopia dla klienta** („To email”: `{{to_email}}`)
   - Subject: `Kopia Twojego zapytania – Stanica PTTK Swornegacie`
   - Treść: `Dziękujemy za zapytanie! Odpowiemy w ciągu 24 godzin. Oto Twoje podsumowanie:` + `{{summary}}`
3. W **Account → General** skopiuj **Public Key**.
4. Wejdź w panel `https://pttkswornegacie.pl/admin/` → **Ustawienia** i wpisz: Service ID, Public Key, Template ID szablonu A (pole „do obiektu”) i B („kopia dla klienta”). Zapisz (Publish).

Dopóki te pola są puste, formularz pokaże gościowi komunikat, by zadzwonić.

## 2. Panel administracyjny (Decap CMS) – https://pttkswornegacie.pl/admin/
Logowanie przez konto GitHub. Jednorazowo:
1. W pliku `public/admin/config.yml` w linii `repo:` wpisz `login/nazwa-repozytorium`.
2. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**. Homepage: `https://pttkswornegacie.pl`, Callback URL: `https://api.netlify.com/auth/done`. Zapisz **Client ID** i **Client Secret**.
3. Załóż darmowe konto na netlify.com → dodaj dowolną stronę (może być pusta) → **Site configuration → Access & security → OAuth → Install provider → GitHub** i wklej Client ID/Secret. (Netlify służy tylko do logowania; strona zostaje na GitHub Pages.)
4. Wejdź na `/admin/`, zaloguj się. Każda zmiana → **Publish** → po ok. 1–2 min strona sama się przebuduje.

W panelu: **Domki** (19 modułów – opisy, ceny, 8 zdjęć, ID kalendarza Google), **Teksty strony głównej**, **Menu Tawerny**, **Ustawienia** (telefon, adres, e-mail, tekst „Dziękujemy”).
Zamiana zdjęcia: kliknij zdjęcie → „Wybierz inny obraz” → wgraj nowe.

## 3. Kalendarz Google – jeden wspólny dla wszystkich domków
ID wspólnego kalendarza jest wpisane w panelu: **Ustawienia → Wspólny kalendarz Google**. Kalendarz musi być publiczny do odczytu.
Każdą rezerwację dodaj jako wydarzenie całodniowe (od dnia przyjazdu do dnia wyjazdu) z tytułem zaczynającym się od numeru domku:

| Tytuł wydarzenia | Blokuje |
|---|---|
| `Domek 4 – Kowalski` | domek 4 |
| `Domki 4, 5, 6 – grupa` | domki 4, 5 i 6 |
| `Domki 4 do 7 – kolonie` | domki 4, 5, 6 i 7 |
| `Wszystkie domki – remont` | wszystkie domki |

Numer musi być na początku tytułu, a opis po myślniku jest dowolny. Pole „Dodatkowy własny kalendarz” przy domku zwykle zostaw puste; jeśli jest wypełnione, terminy z obu kalendarzy się łączą.
