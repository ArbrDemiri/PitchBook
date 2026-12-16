# Administrimi i sallave të PitchBook

Secila sallë ka një hyrje te `/admin`. Fjalëkalimi përcakton sallën në server. Hyrja tregon vetëm rezervimet, shënimet, pagesat, klientët dhe raportet e asaj salle. Nuk ka rol me qasje në të gjitha sallat.

## Hyrja

Për çdo sallë krijo një fjalëkalim të rastësishëm e unik me të paktën 16 karaktere. Ruaji në `.env.local` për zhvillim dhe te variablat private të hostimit për publikim. Te Vercel bëj një deploy të ri pas ndryshimit të tyre.

| Salla | Fjalëkalimi | Linku i Cal.com | ID-ja e eventit |
| --- | --- | --- | --- |
| Gjimnazi | `ADMIN_PASSWORD_1` | `CALCOM_FIELD_1` | `CALCOM_EVENT_ID_1` |
| Debresh Outdoor | `ADMIN_PASSWORD_2` | `CALCOM_FIELD_2` | `CALCOM_EVENT_ID_2` |
| Debresh Indoor | `ADMIN_PASSWORD_3` | `CALCOM_FIELD_3` | `CALCOM_EVENT_ID_3` |
| Petre | `ADMIN_PASSWORD_4` | `CALCOM_FIELD_4` | `CALCOM_EVENT_ID_4` |

Fjalëkalimet bosh, të shkurtra ose të përsëritura çaktivizojnë hyrjet përkatëse. Hiq variablën e vjetër `ADMIN_PASSWORD` nga çdo mjedis. Ajo dhe seancat e vjetra nuk pranohen më. Seanca zgjat deri në tetë orë. Ndryshimi i fjalëkalimit zhvlerëson seancat e asaj salle. Në kompjuter të përbashkët shtyp **Dil** pas përdorimit.

## Rezervimet dhe raportet

- Për lexim dhe import nga [Cal.com](CALCOM.md) nevojitet `CALCOM_API_KEY` në server. Përdor ID të ndryshme dhe linke të ndryshme për secilën sallë. Për evente ekipi duhet ID-ja. Anulimet dhe riplanifikimet kryhen në Cal.com.
- Për pagesat, shënimet dhe raportet konfiguro [Supabase](SUPABASE.md). Zgjidh javën dhe shtyp **Importo javën nga Cal.com** për të përfshirë rezervimet e mëparshme. Me webhook aktiv, ngjarjet e reja ruhen automatikisht.
- Hape një rezervim, zgjidh statusin e pagesës, shkruaj shënimin privat dhe shtyp **Ruaj**. Vetëm rezervimet e konfirmuara e të shënuara **Paguar** përfshihen në arkëtime.
- Zgjidh muajin dhe shtyp **Shfaq**. Rezervimet nga mesnata deri para orës 02:00 llogariten te mbrëmja e kaluar sipas orës së Shkupit.

## Dorëzimi pas shitjes

Kufizimet e panelit vlejnë për përdoruesit e aplikacionit. Kush ka kontroll administrativ mbi serverin, projektin Supabase ose llogarinë e përbashkët Cal.com mund të ketë qasje më të gjerë.

Transfero projektet e GitHub, Vercel, Supabase dhe Cal.com. Blerësi duhet të heqë qasjet e shitësit, të çaktivizojë publikimet e vjetra, të zëvendësojë fjalëkalimet dhe çelësat privatë, të përditësojë sekretin e webhook-ut në të dyja anët dhe të revokojë çelësat e mëparshëm. Kontrollo që çdo sallë sheh vetëm të dhënat e veta. Mos vendos sekrete në Git ose në variabla me prefiksin `NEXT_PUBLIC_`.
