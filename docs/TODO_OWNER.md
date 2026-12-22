# Ce trebuie să ne dai

`pnpm check:launch` arată ce mai lipsește. Valorile se completează în fișierele indicate.

## Blochează lansarea

- [ ] Numele final și domeniul: `src/config/brand.ts`
- [ ] Telefon, WhatsApp și email public: `src/config/brand.ts`
- [ ] Denumire legală, CUI, număr la registrul comerțului, sediu social: `src/config/company.ts`
- [ ] Program: `src/config/company.ts`
- [ ] Dacă primiți clienți la o adresă sau mergeți voi după echipamente: `acceptsVisits`, `visitAddress`
- [ ] Confirmarea păstrării cererilor timp de 12 luni: `leadRetentionMonths`
- [ ] Verificarea juridică a celor patru documente din `src/content/legal`, apoi `legalReview: aprobat`
- [ ] Verificarea obligațiilor ANPC și SAL în vigoare, inclusiv pictograma din subsol: fișierul oficial are 201 x 50 px, sursele citite cer 250 x 50 px
- [ ] Acces SMTP, Turnstile și găzduire, numai prin variabile de mediu (`.env.example`)

## Confirmați că este adevărat

Aceste afirmații descriu cum lucrați. Sunt pe site și trebuie să fie reale:

- [ ] Un singur partener răspunde de fiecare proiect, iar prețul îl stabiliți toți trei (`/despre`)
- [ ] Ofertele sunt scrise și au preț fix
- [ ] Domeniul se înregistrează pe firma clientului, iar codul se predă după plata integrală
- [ ] Conținutul pachetelor de site: `src/config/pricing.ts`
- [ ] Reparația începe numai după acordul clientului și există o fișă de service
- [ ] Demonstrația programului de gestiune este gratuită
- [ ] Tehnologiile listate la `/software-la-comanda`
- [ ] Serverele din Uniunea Europeană pentru aplicațiile clienților

- [ ] Lista de produse și servicii din configurator: `src/config/offers.ts`

## Nu blochează lansarea

- [ ] Verificarea în doi pași pentru fiecare partener, la prima autentificare. Codurile de rezervă se păstrează în afara calculatorului
- [ ] Pașii pentru server din `docs/SECURITATE.md`: firewall, HTTPS, copii de siguranță, actualizări
- [ ] Conturile de administrare pentru parteneri: `pnpm admin:user adresa@firma.ro` pe server
- [ ] Prețul programului de gestiune și al celorlalte produse fără preț: `src/config/offers.ts`

- [ ] Logo final. Acum numele este scris cu fontul site-ului
- [ ] Numele, rolurile, datele de contact și pozele celor trei parteneri. Secțiunea este ascunsă până atunci
- [ ] Prețuri de pornire, costul și durata diagnosticării, garanția, termenul de ridicare: `src/config/pricing.ts`
- [ ] Durata obișnuită pentru un site: `websiteDuration`
- [ ] Capturi de ecran cu programul de gestiune: `src/config/store-app.ts` și `public/`
- [ ] Cifrele marcate în `docs/GUIDES_OUTLINES.md`
- [ ] Autorul fiecărui ghid: `authorId` din frontmatter
- [ ] Primul proiect, cu acordul clientului: `src/content/proiecte`
- [ ] Profil Google Business, cu același nume, telefon și program ca pe site
- [ ] Bing Places, Google Search Console și Bing Webmaster Tools, după ce există domeniul
- [ ] Adresele profilurilor oficiale ale firmei (Google, Facebook, LinkedIn), pentru `sameAs`
- [ ] Recenzii reale, cerute după fiecare lucrare. Fără recompense
- [ ] Lucrări făcute în Brăila, cu detalii reale, dacă vreți o pagină separată pentru Brăila
- [ ] Adresa Umami, dacă vreți statistici
