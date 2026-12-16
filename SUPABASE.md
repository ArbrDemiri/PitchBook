# Aktivizimi i Supabase në PitchBook

Cal.com vazhdon të kontrollojë disponueshmërinë dhe të konfirmojë rezervimin. Supabase ruan llogaritë e lojtarëve, vlerësimet, të preferuarat, kërkesat për ndeshje dhe regjistrin privat të rezervimeve. Rezervimet demo mbeten në shfletues.

## 1. Përgatit projektin në Windows

1. Në terminalin që po ekzekuton Next.js, shtyp **Ctrl+C**. Ruaj një kopje të projektit ekzistues, përfshirë `.env.local`.
2. Përditëso projektin me `git pull --ff-only origin main` dhe hap në VS Code dosjen që përmban `package.json`. Përdor Node.js 24 LTS. Në terminalin e VS Code ekzekuto `npm ci`.
3. Krijo `.env.local` me variablat e përshkruara më poshtë. Nëse ke një skedar ekzistues me vlera, ruaji ato dhe plotëso vetëm rreshtat që mungojnë. Skedari duhet të jetë pranë `package.json`.

## 2. Krijo tabelat dhe aktivizo hyrjen me email

1. Hape [Supabase Dashboard](https://supabase.com/dashboard), zgjidh **New project** ose një projekt të dedikuar për PitchBook. Ruaje fjalëkalimin e databazës në menaxherin e fjalëkalimeve.
2. Hape **SQL Editor → New query**. Kopjo të gjithë [skedarin SQL](supabase/migrations/202612160001_pitchbook.sql) dhe kliko **Run** vetëm një herë. Nëse ekzistojnë tabela me të njëjtët emra, kontrollo skemën para se të vazhdosh. Mos fshi tabela ekzistuese. Për projektin ekzistues me tabelat e krijuara, kapërce këtë skedar. Ekzekuto [migrimin e raporteve për sallë](supabase/migrations/202612160002_field_reports.sql) pas krijimit të tabelave për të aktivizuar raportin në databazë dhe për të hequr lejen e funksionit të vjetër të përbashkët. Derisa të aplikohet ky migrim, serveri e llogarit raportin nga rezervimet e sallës së identifikuar.
3. Te **Authentication**, aktivizo hyrjen me **Email**, regjistrimin dhe konfirmimin e emailit. Përdor shabllonin standard me link për hyrjen. Te **URL Configuration** vendos si **Site URL** adresën e faqes. Për prova lokale përdor `http://localhost:3000`.
4. Te **Redirect URLs** lejo `http://localhost:3000/`, `http://localhost:3000/fushat` dhe `http://localhost:3000/fushat/*`. Shto edhe adresat përkatëse me domenin tënd HTTPS për publikim. Për hyrjen e lojtarëve jashtë ekipit të Supabase konfiguro një shërbim [SMTP](https://supabase.com/docs/guides/auth/auth-smtp). Shërbimi i paracaktuar i emailit ka kufizime.
5. Te **Connect** dhe **Settings → API Keys** kopjo vlerat në `.env.local`. Lëre aktive Data API për skemën `public`.

| Variabla | Vlera që duhet vendosur |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, zakonisht `https://PROJEKTI.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Çelësi publik `sb_publishable_…` ose çelësi i vjetër `anon` |
| `SUPABASE_SECRET_KEY` | Çelësi privat `sb_secret_…` ose çelësi i vjetër `service_role` |
| `ADMIN_PASSWORD_1` deri te `ADMIN_PASSWORD_4` | Një fjalëkalim unik për secilën sallë, të paktën 16 karaktere. Shih [konfigurimin e panelit](ADMIN.md) |
| `CALCOM_API_KEY` | Çelës nga [Cal.com API Keys](https://app.cal.com/settings/developer/api-keys) për leximin dhe importin e javëve. Opsional kur përdor vetëm webhook-un |
| `CALCOM_WEBHOOK_SECRET` | Sekret i ri, i gjatë e i rastësishëm. Vendose identik edhe te webhook-u i Cal.com |

Vetëm dy variablat me `NEXT_PUBLIC_` shkojnë në shfletues. Mos i dërgo sekretet në chat, në GitHub ose në kodin e faqes. Për hostimin, vendosi te variablat e mjedisit dhe bëj një build të ri. Përdor HTTPS dhe kufizo tentativat e hyrjes në `/admin`.

## 3. Lidh çdo sallë me Cal.com

Te [Event Types](https://app.cal.com/event-types) krijo nga një event 60-minutësh për secilën sallë. Te [Availability](https://app.cal.com/availability) vendos `Europe/Skopje`, çdo ditë nga 20:00 në mesnatë dhe nga 00:00 në 02:00. Kontrollo që sallat e ndryshme të pranojnë rezervime në të njëjtën orë. Shih [udhëzimet e Cal.com](CALCOM.md).

| Salla | Linku publik i eventit | ID numerike nga adresa kur redakton eventin |
| --- | --- | --- |
| Gjimanzi | `CALCOM_FIELD_1` | `CALCOM_EVENT_ID_1` |
| Debresh Outdoor | `CALCOM_FIELD_2` | `CALCOM_EVENT_ID_2` |
| Debresh Indoor | `CALCOM_FIELD_3` | `CALCOM_EVENT_ID_3` |
| Petre | `CALCOM_FIELD_4` | `CALCOM_EVENT_ID_4` |

Vendos linkun publik për secilën sallë. Vendos ID-të për të shmangur paqartësitë kur webhook-u nuk përfshin emrin e organizatorit. Një ID e vendosur ka përparësi ndaj emrit. Për evente ekipi ID-ja është e nevojshme. Eventet pa përputhje unike shpërfillen.

## 4. Aktivizo njoftimet automatike

1. Publiko projektin në hostim me HTTPS. Cal.com duhet ta arrijë adresën nga interneti. `localhost` shërben për prova lokale dhe import manual.
2. Në [Cal.com → Settings → Developer → Webhooks](https://app.cal.com/settings/developer/webhooks) krijo webhook me adresën `https://DOMENI-YT/api/calcom/webhook`. Vendos të njëjtin sekret si `CALCOM_WEBHOOK_SECRET` dhe përdor formatin standard JSON pa shabllon të personalizuar.
3. Zgjidh **Booking Created**, **Booking Cancelled** dhe **Booking Rescheduled**. Nëse kërkon miratim, shto edhe **Booking Requested** dhe **Booking Rejected**. Aktivizo njoftimet për të gjitha eventet përkatëse.
4. Testo me një rezervim që kontrollon ti. Një njoftim i ruajtur jep HTTP 204. Nëse merr 401 kontrollo sekretin, nëse merr 503 kontrollo lidhjen, çelësin privat dhe SQL-në. Përgjigjja `{"ignored":true}` tregon një ngjarje të pambështetur ose pa përputhje unike me sallën. Kontrollo ID-në dhe linkun.

## 5. Verifiko rezultatin

Në terminal ekzekuto `npm run dev` dhe hap [faqen e fushave](http://localhost:3000/fushat). Rinis serverin sa herë ndryshon `.env.local`.

- **Vlerësimet dhe zemrat.** Hyr nga linku në email. Provo zemrën te karta ose galeria. Te faqja e fushës, hap menynë e lojtarit për listën e preferuar. Si vizitor ke listë lokale të veçantë. Te **Vlerësimet** vendos 1–5 yje, emrin publik dhe një koment opsional. Çdo llogari ka një vlerësim të redaktueshëm për sallë. Mesatarja përfshin të gjitha vlerësimet dhe lista shfaq deri në 50.
- **Kërko lojtarë ose kundërshtar.** Hyr me emailin e personit që rezervoi. Një termin i ardhshëm i konfirmuar dhe i regjistruar në Supabase shfaqet poshtë faqes së sallës. Mund të kërkosh 1–22 lojtarë ose një ekip kundërshtar. Të tjerët mund të bashkohen ose të largohen. Vetëm organizatori sheh emrat e pjesëmarrësve. Mesazhi i kërkesës është publik. Anulimi, ndryshimi i orës ose i klientit mbyll kërkesën.
- **Pagesat dhe shënimet.** Hyr te [paneli](http://localhost:3000/admin). Për rezervimet e mëparshme, zgjidh javën dhe kliko **Importo javën nga Cal.com**. Përsërite për javët që dëshiron të përfshihen në raport. Kliko **Pa paguar** te rreshti, zgjidh **Paguar** ose **Nuk erdhi**, shkruaj shënimin privat dhe kliko **Ruaj**. Importet e përsëritura ruajnë shënimet dhe pagesën për të njëjtin UID.
- **Raportet.** Zgjidh muajin dhe kliko **Shfaq**. Arkëtimet përfshijnë vetëm rezervimet e konfirmuara dhe të shënuara **Paguar**. Anulimet dhe mungesat përjashtohen. Ora 00:00 dhe 01:00 llogariten te mbrëmja e kaluar në Shkup. Klientët e rregullt kanë së paku dy termine të kaluara të konfirmuara pa mungesë në atë muaj me të njëjtin email. Raporti bazohet te rezervimet që ndodhen në Supabase. Për një muaj të plotë importo edhe javët para aktivizimit të webhook-ut.

Kontrollo çmimet në `lib/data/fields.ts` përpara importit të parë. Për momentin secila sallë kushton 1 200 MKD për një termin njëorësh. Për çdo UID ruhet çmimi i importit të parë. Kur riplanifikimi krijon UID të ri, kontrollo pagesën e re veçmas. Paneli regjistron arkëtimet manualisht. Nuk proceson karta, rimbursime ose shpenzime dhe nuk llogarit fitimin neto.

Për verifikimin e kodit përdor `npm test`, `npm run lint` dhe `npm run build`. Testet përdorin PostgreSQL lokal në memorie dhe nuk kërkojnë çelësa realë.
