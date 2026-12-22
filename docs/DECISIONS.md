# Decizii

## Mod de lucru

- Proprietarul a cerut execuția tuturor fazelor fără opriri pentru aprobare. Schițele ghidurilor sunt în `docs/GUIDES_OUTLINES.md`, iar articolele au fost scrise direct.
- Repo-ul GitHub se numește `SBT-Software-Website`, pentru că GitHub nu acceptă spații.

## Versiuni

- TypeScript 6 și ESLint 9, nu 7 și 10: `typescript-eslint` și `eslint-plugin-react` nu le acceptă încă.
- pnpm 11, nu 12: versiunea 12 este un binar nativ pe care Windows Smart App Control îl blochează pe calculatorul de dezvoltare.
- `css-what` și `parse5` sunt forțate la versiunile reparate. `parse5` contează direct, pentru că analizăm HTML de la necunoscuți.

## Arhitectură

- **CSP strict cu pagini statice.** Un nonce ar obliga randarea dinamică. După build calculăm hash-ul fiecărui script inline, iar `proxy.ts` trimite politica potrivită paginii.
- **Fără `upgrade-insecure-requests`.** Toate resursele sunt de pe același domeniu, iar HSTS acoperă restul.
- **Meniul mobil folosește `popover`.** Se deschide și se închide fără JavaScript.
- **MDX compilat la build** cu `@mdx-js/mdx`, ca să validăm frontmatter-ul cu Zod și să putem folosi conținut de test.
- **Engleza, mai târziu:** paginile românești rămân la rădăcină, engleza vine sub `/en`, cu propriul layout și `hreflang`.
- **PostgreSQL portabil** (`embedded-postgres`) pentru dezvoltare și e2e, PGlite pentru testele unitare. În CI rulează PostgreSQL în container.

## Identitate vizuală

Schimbată la 22 decembrie 2026, la cererea proprietarului. Prima variantă, galben cu negru și litere groase, arăta ca o firmă de construcții. Textul de aici înlocuiește secțiunea 7 din planul inițial.

- **Direcția: previzualizare live.** Prima pagină are o unealtă care redesenează un site-exemplu după numele firmei și domeniu. Vizitatorul vede software care face ceva util.
- **Culori:** mentă `#D3F3E2`, pin `#08312A`, verde `#00684A`, alb și roz `#FF7FB0`. Rozul apare doar ca semn mic sau sub text de culoarea pinului.
- **Fonturi:** Gabarito la titluri, Onest la text, servite de pe domeniul nostru.
- **Exemplele** (stocuri, fișă de service, ofertă, rezultat de căutare) sunt desenate în cod și marcate „Exemplu”. Nu arată clienți, prețuri sau rezultate.
- **Numele scris în unealtă** rămâne în browser: nu este trimis, salvat sau înregistrat.
- **Semnul mărcii** este cursorul roz de după nume.
- Temele sezoniere păstrează aceleași roluri de culoare. Ferestrele-exemplu nu se colorează după temă.
- Tema întunecată urmează setarea dispozitivului, iar butonul din antet o schimbă. Alegerea stă în `localStorage`. Un script scurt din `<head>` o aplică înainte de prima afișare; hash-ul lui intră în politica de securitate la build. Fără JavaScript, site-ul rămâne luminos.
- Ferestrele de exemplu rămân luminoase în tema întunecată, pentru că arată produse, nu site-ul nostru.

## Formulare

- Honeypot: cererea se salvează ca `spam`, fără email. Dacă un om îl completează din greșeală prin autofill, cererea nu se pierde.
- Trimiterea prea rapidă (sub 3 secunde) primește un mesaj și poate fi repetată.
- Limită: 5 cereri în 10 minute pe adresă. Cheia este un HMAC al adresei și al intervalului, șters după expirare.
- Emailul pleacă după răspuns. Eșecurile se marchează `failed` și se reiau cu `pnpm leads:retry`, de rulat din cron la 5 minute, cel mult 8 încercări.
- Fără JavaScript formularul nu poate trece de Turnstile. Pagina arată datele de contact, iar un POST clasic duce la `/formular-indisponibil`, ca datele să nu ajungă în URL.
- Păstrare propusă: 12 luni, apoi anonimizare cu `pnpm leads:cleanup`, zilnic din cron. Așteaptă confirmarea proprietarului.

## Administrare, teme și ofertă

- Planul inițial nu avea administrare. Proprietarul a cerut-o pe 22 decembrie 2026, împreună cu managerul de teme, după modelul proiectului GlobalECR.
- Păstrat de acolo: registrul de teme cu listă albă, opțiuni pe temă, confirmare la activare, jurnal de audit, memorie de 30 de secunde, administrarea mereu în tema implicită.
- Schimbat: tema vine ca foaie de stil (`/site-theme.css`), nu ca script. Merge fără JavaScript și nu clipește.
- Animațiile au buton de oprire, cerut de WCAG 2.2.2.
- Conturile de administrare se creează numai din linia de comandă. Măsurile de protecție și riscurile acceptate sunt în `docs/SECURITATE.md`.
- Codul QR pentru verificarea în doi pași se generează pe server cu `uqr`, fără alte dependențe. TOTP este scris cu `node:crypto` și verificat cu vectorii din RFC 6238.
- Configuratorul nu adună prețuri lipsă și nu afișează un total fals. PDF-ul se face din fereastra de printare, fără o bibliotecă în plus.

## SEO

- Roboții AI de căutare și de antrenare sunt permiși, pentru că scopul este vizibilitatea. Se schimbă în `src/config/crawlers.ts`.
- FAQ-ul nu are marcaj `FAQPage`: Google nu mai afișează aceste rezultate din 7 mai 2026.
- `llms.txt` nu a fost adăugat: Google spune că nu ajută și nu strică.
- Analiza completă și pașii următori sunt în `docs/SEO.md`.
- Pagina `/proiecte` răspunde 404 și lipsește din meniu și sitemap până există primul proiect.

## Juridic, verificat la 22 decembrie 2026

- Platforma europeană SOL/ODR a fost închisă la 20 iulie 2025 prin [Regulamentul (UE) 2024/3228](https://eur-lex.europa.eu/eli/reg/2024/3228/oj). Linkul nu apare pe site.
- Subsolul fiecărei pagini are pictograma SAL, cu link la `reclamatiisal.anpc.ro`, și un link vizibil la `www.anpc.ro`. Datele sunt în `src/config/legal.ts`.
- `public/anpc-sal.png` este fișierul publicat pe [anpc.ro/sal](https://www.anpc.ro/sal), nemodificat. Are 201 x 50 px, deși sursele secundare vorbesc de 250 x 50 px. Nu l-am întins și nu l-am redesenat.
- Linkul vizibil la ANPC vine din Ordinul ANPC 505/2026, citit pe site-uri juridice, nu în Monitorul Oficial. Verificarea juridică rămâne în `docs/TODO_OWNER.md`.

## Buget de JavaScript

Primul build de producție: 146–151 KB gzip la prima încărcare. Limita este 160 KB, în `performance-budget.json`, verificată în CI.

## Citirea paginilor verificate

`cheerio` a fost înlocuit cu `htmlparser2`. Arborele construit de `cheerio` avea timp pătratic: o pagină ostilă de 2 MB ținea serverul blocat peste 40 de secunde.
