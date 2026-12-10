import strona from './content/strona.json';
import ustawienia from './content/ustawienia.json';
import domkiFile from './content/domki.json';
import menuFile from './content/menu.json';
import regulaminFile from './content/regulamin.json';

export const STRONA = strona;
export const USTAWIENIA = ustawienia;
export const DOMKI = domkiFile.domki;
export const MENU = menuFile.sekcje;
export const REGULAMIN = regulaminFile;

export type Domek = (typeof domkiFile.domki)[number];

/** Zamienia ścieżkę zapisaną w panelu (np. /uploads/foto.jpg) na działający adres. */
export function asset(path: string | undefined | null): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
