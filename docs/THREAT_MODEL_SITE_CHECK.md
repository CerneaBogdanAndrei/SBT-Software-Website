# Model de amenințări: verificarea gratuită a site-ului

Funcția primește de la necunoscuți o adresă și o deschide de pe serverul nostru. Adresa, răspunsul DNS, redirecționările, antetele și conținutul sunt toate controlate de un posibil atacator.

## Ce protejăm

- rețeaua internă a serverului: baza de date, proxy-ul, alte containere
- serviciile de metadate ale furnizorului de cloud
- disponibilitatea site-ului: memorie, procesor, conexiuni
- reputația adresei IP: să nu fim folosiți pentru atacuri asupra altora
- vizitatorii: să nu primească conținut ostil prin pagina noastră

## Amenințări și măsuri

| #   | Amenințare                                                   | Măsură                                                                                                                               | Test                   |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| 1   | Acces la adrese interne, IPv4 și IPv6                        | Se acceptă numai adrese `unicast` publice. Orice altă categorie este refuzată                                                        | intervale blocate      |
| 2   | Adresă IPv4 ascunsă în IPv6 (`::ffff:`, NAT64, 6to4, Teredo) | Aceste categorii nu sunt `unicast`, deci sunt refuzate                                                                               | intervale blocate      |
| 3   | IP scris în zecimal, hexazecimal sau octal                   | Analizorul WHATWG URL îl normalizează înainte de verificare                                                                          | forme ale adresei      |
| 4   | DNS rebinding                                                | Conexiunea se face la adresa deja verificată, nu se rezolvă numele a doua oară                                                       | rebinding              |
| 5   | Un nume cu adrese publice și private                         | Se refuză dacă măcar una nu este publică                                                                                             | răspuns mixt           |
| 6   | Redirecționare spre interior                                 | Fiecare salt trece prin aceleași verificări, cel mult 3 salturi                                                                      | redirecționare internă |
| 7   | Alte protocoale și porturi                                   | Numai `http` și `https`, porturile 80 și 443, fără date de autentificare în adresă                                                   | adrese refuzate        |
| 8   | Răspuns uriaș sau comprimat agresiv                          | Limită pentru octeții primiți și separat pentru cei decomprimați                                                                     | răspuns prea mare      |
| 9   | Server care răspunde foarte lent                             | Termen total pentru întreaga verificare, inclusiv DNS                                                                                | depășirea timpului     |
| 10  | Folosirea noastră pentru atacuri                             | Limită pe adresă, limită de verificări simultane, Turnstile, cel mult câteva cereri pe verificare                                    | limită e2e             |
| 11  | Conținut ostil afișat vizitatorului                          | HTML-ul este doar analizat. Se întorc rezultate fixe și numere, niciodată text din pagină                                            | fără conținut brut     |
| 12  | Scanare de porturi prin mesaje de eroare                     | Eroarea pentru adrese interne este aceeași ca pentru adrese invalide                                                                 | adrese refuzate        |
| 13  | HTML construit ca să blocheze procesorul                     | Citire liniară cu `htmlparser2`, în bucăți de 64 KB cu pauze, cel mult 400 de niveluri, 100.000 de elemente și o secundă de procesor | HTML ostil             |

## Riscuri acceptate

- O verificare arată dacă un site public răspunde. Informația este oricum publică.
- Limita de verificări simultane este pe proces. Cu mai multe instanțe, limita totală crește proporțional.
- Conținutul generat numai prin JavaScript nu se vede, pentru că nu executăm scripturi. Raportul spune asta.

## Reguli pentru modificări

Orice cerere nouă către site-ul verificat trece prin `requestOnce` din `src/lib/site-check/safe-request.ts`. Nu se folosește `fetch` cu o adresă primită de la vizitator.
