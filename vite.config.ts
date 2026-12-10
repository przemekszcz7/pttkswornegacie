import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import fs from 'fs';
import {marked} from 'marked';

// Wstawia treść regulaminu z src/content/regulamin.json (edytowalnego w panelu) do regulamin.html
function regulaminFromJson(): Plugin {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return {
    name: 'regulamin-from-json',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!html.includes('<!--REGULAMIN_SECTIONS-->')) return html;
        const file = path.resolve(__dirname, 'src/content/regulamin.json');
        const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
        const sections = (data.paragrafy || [])
          .map((p: any, i: number) => {
            const body = marked.parse(p.tresc || '', {breaks: true, async: false}) as string;
            const last = i === data.paragrafy.length - 1;
            const meta = last
              ? `<div class="footer-meta"><span>Status: Obowiązujący</span><span style="color: var(--color-gold); font-weight: 600;">Regulamin obowiązuje od dnia: ${esc(data.obowiazujeOd || '')}.</span></div>`
              : '';
            return `      <section class="section-card">\n        <h2><span class="badge-num">${esc(p.numer || '')}</span> ${esc(p.tytul || '')}</h2>\n        <div class="tresc">${body}</div>\n        ${meta}\n      </section>`;
          })
          .join('\n\n');
        return html.replace('<!--REGULAMIN_SECTIONS-->', sections);
      },
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), regulaminFromJson()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          privacy: path.resolve(__dirname, 'polityka-prywatnosci.html'),
          regulamin: path.resolve(__dirname, 'regulamin.html'),
          cookies: path.resolve(__dirname, 'polityka-cookies.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
