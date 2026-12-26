# AutoPlace

Alat za auto-placeve i preprodavače u BiH: analiza uvoza vozila iz Njemačke, Austrije i Švicarske, trošak, zarada i praćenje vozila. Jedna aplikacija služi više firmi, a svaka vidi samo svoje podatke.

## Pokretanje

```bash
npm install
cp .env.example .env.local   # upiši Supabase URL i publishable ključ
npm run dev                  # http://localhost:3000
```

Bez `.env.local` aplikacija radi na demo podacima i ne traži prijavu.

| Komanda | Šta radi |
|---|---|
| `npm run dev` | pokreće aplikaciju za rad |
| `npm run build` | pravi verziju za objavu (isto radi Vercel) |
| `npm run lint` | traži greške u kodu |
| `npm run test:db` | pusti sve migracije na probnoj bazi u memoriji i provjeri da firme ne vide tuđe podatke |
| `npm run geometry` | pravi `app/geometry.css` iz `lib/geometry.mjs` |

## Gdje je šta

```
app/                  stranice: svaki folder je jedna adresa (app/vehicles → /vehicles)
  login/              prijava i registracija
  company/            nova firma ili ulazak s kodom, odmah poslije registracije
  dashboard/ vehicles/ sales/ tasks/ transport/ locations/ reports/ team/ settings/
  layout.tsx          okvir oko svih stranica (font, meni)
  globals.css         boje i osnovni stil
components/           dijelovi ekrana koji se ponavljaju
  ui.tsx              osnovni elementi: dugme, polje, tabela, panel
  app-shell.tsx       meni, pretraga i zaglavlje
  company-members.tsx zaposleni, uloge i odobravanje
data/
  types.ts            oblik podataka u aplikaciji
  mockData.ts         demo podaci
lib/                  logika bez izgleda
  finance.ts          ulaganje, zarada, ROI
  import-assumptions.ts  stope i procjena uvoza
  store.ts            demo stanje (dok stranice ne pređu na bazu)
  labels.ts           bosanski nazivi statusa i uloga
  sourcing/           izvori oglasa (OLX, kasnije službeni API)
  supabase/           veza s bazom: klijenti, prijava, tipovi
supabase/migrations/  historija baze: svaki fajl je jedna izmjena, redom
scripts/              pomoćne skripte (geometrija, test baze)
proxy.ts              prije svake stranice provjeri prijavu
```

## Kako teče jedan zahtjev

1. `proxy.ts` provjeri je li korisnik prijavljen. Ako nije, šalje ga na `/login`.
2. `components/app-shell.tsx` pročita profil. Ko nema firmu ili čeka odobrenje ide na `/company`.
3. Stranica traži podatke preko `lib/supabase/client.ts`.
4. Baza (RLS) vraća samo redove njegove firme i samo ono što njegova uloga smije vidjeti. Ovo je prava zaštita, a prva dva koraka samo usmjeravaju korisnika.

Na demo podacima su još: početna, vozila, prodaja, zadaci, transport, lokacije i izvještaji. Prava baza: prijava, firma i tim.

## Izmjena baze

1. Novi fajl u `supabase/migrations`. Primijenjene fajlove ne mijenjaj, nego dodaj sljedeći.
2. `npm run test:db`
3. Primijeni na Supabase, pa ponovo generiši `lib/supabase/database.types.ts` (taj fajl se ne piše ručno).

Svaka nova tabela s podacima firme treba `company_id` i pravilo `company_isolation`. Ako ga zaboraviš, `test:db` pada.

## Grane

- `master`: produkcija.
- `autoplace-ui`: novi rad. Svaki push pravi preview na Vercelu.

## Geometrija (radijusi i visine kontrola)

Ista metoda kao na stranicama Nexora i Elite Rent a Car. Svaki ugniježđeni par je upisan jednom u `lib/geometry.mjs` kao `[vanjski radijus, border, padding]`, a unutrašnji radijus se računa: `unutra = vani − (border + padding)`, a kad je razmak veći od radijusa, `unutra = razmak − vani`. `npm run geometry` iz toga pravi `app/geometry.css` (Tailwind tokeni `rounded-panel`, `rounded-dropdown-inner`, `h-control`…), a `prebuild` provjerava da je fajl ažuran i da su parovi koncentrični. Dugmad, ikone-dugmad, bedževi i trake napretka su pilule. Glavne kontrole su visoke 44 px, male 36 px.
