# Number Nova v1.0.8

Joc de îmbinare a numerelor pentru PC și telefon. Alege o coloană sau folosește tastele 1–5; P pune jocul pe pauză. Ciocan, Switch și Back folosesc monedele câștigate în joc.

## Publicare

GitHub Pages: Settings → Pages → Source: GitHub Actions. Workflow-ul unic publică directorul `dist`. Supabase: proiectul MyGames, tabela `public.number_nova_progress` din `supabase/schema.sql` (deja instalată pentru această versiune). Nu aplica din nou schema unei baze existente.

Favicon Cosmic 512 și iconiță iPhone: în `dist/assets`. Din Safari: Partajează → Adaugă pe ecranul principal.

## Salvare

Fără cont, progresul se păstrează în browser. Conectarea opțională prin email/parolă salvează runda, monedele, recordul și nivelul deblocat pentru fiecare utilizator. Se folosesc conturile MyGames existente. Înregistrarea publică este dezactivată în proiectul MyGames; această setare comună aplicațiilor este păstrată. Salvările concurente sunt detectate prin revision, fără suprascriere automată a unei runde de pe alt dispozitiv.

Clientul folosește doar cheia publică Supabase și politici RLS pentru datele utilizatorului. Nu există clasament public; scorurile sunt gestionate de client, deci nu sunt potrivite pentru competiții cu premii.

SDK Supabase JS 2.86.0 inclus local în vendor (licență MIT), sursă: https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.86.0/dist/umd/supabase.min.js.

La deschidere și revenire în aplicație, versiunea este verificată automat. Actualizarea se aplică după salvarea rundei curente. Fără conexiune, jocul continuă cu versiunea deja încărcată. La fiecare publicare se actualizează meta app-version, version.json și parametrii versiunii din scripturi.

Pe același domeniu, jocul reutilizează sesiunea MyGames din AI Games. Deconectarea închide sesiunea comună în browser.
