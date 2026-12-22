# Temele site-ului

Tema se alege din **Administrare → Gestiune teme** (`/admin?tab=teme`). Se vede pe toate paginile publice la următoarea încărcare. Administrarea rămâne în tema implicită.

| Temă        | Decor             | Opțiune                   |
| ----------- | ----------------- | ------------------------- |
| Implicită   | fără              | fără                      |
| Crăciun     | ghirlandă și brad | ninsoare                  |
| Anul Nou    | artificii         | confetti                  |
| Paște       | ouă încondeiate   | petale                    |
| Mărțișor    | șnur alb-roșu     | petale, oprite la început |
| 1 Decembrie | bandă tricoloră   | fără                      |

Tema nu se schimbă singură la o dată. O activezi și o oprești tu.

## Temă nouă

1. Adaugă o intrare în `src/config/themes.ts`: cheie, nume, descriere, culori, ghirlandă, decor și opțiuni.
2. Rulează `pnpm test`. Testul verifică un contrast de minimum 4,5:1 și că tema nu atinge administrarea.
3. Rulează `pnpm test:e2e`. Fiecare temă este verificată pe telefon și pe calculator.

Nu este nevoie de migrare.

## Cum funcționează

- Alegerea stă în `site_settings`, cheia `site_theme`. Fiecare schimbare se scrie în `audit_logs`.
- `/site-theme.css` trimite regulile temei active. La tema implicită fișierul este gol.
- Serverul ține tema în memorie 30 de secunde. Dacă baza de date nu răspunde, rămâne ultima temă citită sau cea implicită.
- Efectele se încarcă numai când sunt pornite și nu apar la ofertă, contact, prețuri și paginile legale.

- În tema întunecată, culorile sezoniere nu se aplică. Ghirlanda, decorul și efectele rămân.

## Revenire fără administrare

```sql
DELETE FROM site_settings WHERE key = 'site_theme';
```
