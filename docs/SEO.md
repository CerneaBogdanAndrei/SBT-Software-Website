# Analiză SEO, AEO și GEO

Făcută la 22 decembrie 2026, pe HTML-ul trimis de build-ul de producție, cele 22 de pagini din sitemap.

## Ce este în regulă

- Fiecare pagină are un singur `h1`, titlu și descriere proprii și canonical spre ea însăși.
- Textul este în HTML, deci se citește și fără JavaScript. Întrebările închise din acordeon sunt și ele acolo.
- Roboții de căutare și cei AI au voie peste tot, în afară de `/api/`.
- Ghidurile încep cu răspunsul, apoi explică.
- Datele care lipsesc nu apar în datele structurate.

## Ce am corectat

| Problemă                                                            | Corectură                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| Ghidurile primeau 1–3 linkuri din conținut, niciunul de la servicii | Paginile de site, SEO, service și gestiune trimit la ghidul lor |
| `Organization` și `LocalBusiness` nu aveau logo sau imagine         | `/logo.png`, 512 x 512 px, din culorile și inițialele mărcii    |
| `Article` nu avea imagine                                           | Imaginea Open Graph a ghidului                                  |

## Ce lipsește, în ordinea importanței

1. **Domeniul.** Fără el site-ul nu poate fi indexat.
2. **Telefonul, programul și adresa sau modul de preluare.** Fără ele căutările locale nu au ce arăta.
3. **Profilul Google Business**, cu aceleași date ca pe site.
4. **Prețuri de pornire.** Ghidul „Cât costă un site” și `/preturi` nu dau acum nicio sumă, deci nu pot răspunde complet la întrebare.
5. **Autori reali la ghiduri** și prezentarea partenerilor. Acum autorul este firma.
6. **Primul proiect real**, cu acordul clientului, și recenzii reale.
7. **O pagină pentru Brăila**, numai cu lucrări și detalii reale. O copie a paginii de Galați cu alt oraș ar fi conținut dublat.

## Ce nu facem

- Fără `llms.txt`: [Google spune că nu influențează vizibilitatea](https://developers.google.com/search/updates).
- Fără `FAQPage`: rezultatele de acest tip au fost retrase din Google la 7 mai 2026.
- Fără recenzii, cifre sau clienți inventați.
- Fără promisiuni despre poziții în Google sau răspunsuri AI. [Pentru funcțiile AI, Google cere aceleași lucruri ca pentru căutarea obișnuită](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

## Ce nu s-a putut măsura

Poziții, afișări și citări în asistenți AI. Site-ul nu este publicat. Se măsoară după lansare, din Search Console, Bing Webmaster Tools și din vizitele venite cu `utm_source=chatgpt.com`.
