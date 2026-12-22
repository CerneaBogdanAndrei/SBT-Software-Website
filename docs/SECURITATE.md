# Securitate

Ce protejează codul, ce rămâne de făcut pe server și ce facem la un incident. Verificarea gratuită a site-urilor are propriul document: `THREAT_MODEL_SITE_CHECK.md`.

## Ce este în cod

### Administrare

- Parole păstrate cu scrypt (N=2^15, r=8, p=3). Hash-urile mai vechi se refac la autentificare.
- Minimum 12 caractere. Sunt refuzate parolele repetitive sau făcute din cuvinte comune, email ori numele firmei.
- Verificare în doi pași (TOTP). Este obligatorie pe staging și în producție: fără ea, contul vede numai secțiunea Securitate.
- Un cod nu merge de două ori. Cele 10 coduri de rezervă sunt păstrate numai ca hash.
- Secretul TOTP este criptat cu AES-256-GCM, cu `ADMIN_ENCRYPTION_KEY`. O copie a bazei de date nu este suficientă ca să generezi coduri.
- Sesiunea se închide după 60 de minute fără activitate sau după 12 ore. În bază ajunge numai hash-ul ei.
- Schimbarea parolei și oprirea verificării cer din nou parola și codul, închid celelalte sesiuni și trimit un email.
- Jurnalul de activitate nu poate fi modificat sau șters de aplicație.

### Limite

| Ce                                       | Limită          |
| ---------------------------------------- | --------------- |
| Autentificări de la o adresă             | 10 în 15 minute |
| Parole greșite pentru un cont            | 50 pe oră       |
| Coduri greșite pentru un cont            | 8 în 15 minute  |
| Cereri de ofertă de la o adresă          | 5 în 10 minute  |
| Emailuri de confirmare la aceeași adresă | 2 pe oră        |
| Verificări de la o adresă                | 6 în 10 minute  |
| Verificări ale aceluiași site            | 12 în 10 minute |

Adresele IPv6 se numără pe rețea (`/64`), altfel limita s-ar ocoli ușor.

### Browser și cereri

- Politică de conținut cu hash pentru fiecare script, fără `unsafe-inline`. Pagina de administrare nu încarcă nimic de la terți.
- Încălcările politicii ajung în jurnal ca `csp_violation`, numai cu regula și originea blocată.
- Cererile care schimbă date verifică originea, tipul conținutului și mărimea. Administrarea refuză și cererile pornite de alte site-uri.
- Răspunsul Turnstile este acceptat în producție numai pentru domeniul nostru.
- `/.well-known/security.txt` apare după ce completezi emailul public.

### Bază de date, containere, dependențe

- Site-ul folosește rolul `site_app`. Nu poate schimba structura, nu poate șterge cereri și nu poate modifica jurnalul.
- Baza de date stă într-o rețea fără acces la internet.
- Containerul site-ului rulează fără root, cu fișiere numai pentru citire, fără privilegii și cu limite de memorie și procese.
- Imaginile Docker și acțiunile GitHub sunt fixate prin hash. Dependabot propune actualizările.
- Pachetele publicate de mai puțin de 24 de ore sunt refuzate.
- Aplicația nu pornește pe server cu `SITE_ENV` lipsă sau cu chei slabe, lipsă ori refolosite.
- Emailul se trimite numai prin conexiune criptată.

## Ce faci tu pe server

- [ ] Autentificare SSH numai cu cheie, fără parolă și fără root
- [ ] Firewall: deschise numai porturile 22, 80 și 443
- [ ] Reverse proxy cu HTTPS și redirecționare de la HTTP. Proxy-ul trebuie să rescrie `X-Forwarded-For`, nu să îl preia de la vizitator
- [ ] `TRUSTED_PROXY_HOPS` egal cu numărul real de proxy-uri: 1 pentru un singur proxy, 2 dacă e și Cloudflare în față
- [ ] Dacă folosești Cloudflare, portul 443 acceptă numai adresele Cloudflare
- [ ] Actualizări de securitate automate pentru sistemul de operare
- [ ] Fișierul `.env` cu drepturi `600`
- [ ] Verificare în doi pași pentru GitHub, domeniu, găzduire și email
- [ ] SPF, DKIM și DMARC pentru domeniul de email

### Copii de siguranță

```bash
docker compose exec -T database pg_dump -U app -Fc app | age -r CHEIA_TA_PUBLICA > copie-$(date +%F).dump.age
```

Păstrează copiile pe alt server și încearcă o restaurare la câteva luni. `ADMIN_ENCRYPTION_KEY` se păstrează separat de copii. Copiile conțin date personale, deci se șterg și ele la termen.

## La un incident

1. **Parolă sau telefon pierdut:** `node scripts/admin-user.mjs adresa@firma.ro` pune o parolă nouă și închide sesiunile. `--reset-2fa` șterge verificarea în doi pași. `--remove` șterge contul.
2. **Acces suspect:** vezi jurnalul din Administrare, Securitate, apoi închide toate sesiunile cu `DELETE FROM admin_sessions;`.
3. **Cheie scursă:** schimb-o în `.env` și repornește. După schimbarea `ADMIN_ENCRYPTION_KEY`, fiecare cont are nevoie de `--reset-2fa`.
4. **Date personale expuse:** notează ce, când și câte persoane. Autoritatea pentru protecția datelor se anunță în cel mult 72 de ore dacă există un risc pentru persoane (art. 33 GDPR). Cere ajutor juridic.

## Riscuri acceptate

- Cineva care știe emailul unui administrator și are mai multe adrese IP poate bloca autentificarea acelui cont până la o oră. Sesiunile deschise merg mai departe.
- Cererile nu sunt criptate separat în baza de date. Cheia ar sta pe același server, deci câștigul ar fi mic. Folosește un disc criptat.
- Atacurile mari de trafic nu se opresc în aplicație. Pentru ele e nevoie de Cloudflare sau de protecția furnizorului.
- HSTS include subdomeniile. Toate subdomeniile trebuie să aibă HTTPS.
