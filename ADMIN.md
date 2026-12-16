# Paneli i rezervimeve të PitchBook

Klienti e përfundon rezervimin në Cal.com përmes faqes `/fushat`. Ti e sheh te `/admin`. PitchBook i lexon rezervimet drejtpërdrejt nga Cal.com kur hap ose rifreskon panelin. Anulimet dhe ndryshimet bëhen në Cal.com. Për këtë panel nuk duhet Supabase.

## 1. Vendos skedarët në projekt

Hap projektin e përditësuar në VS Code. Dosja kryesore përmban skedarët `package.json` dhe `package-lock.json`. Nëse po kalon nga versioni i mëparshëm, ruaj së pari ndryshimet lokale dhe përditëso të gjithë projektin, përfshirë paketat dhe fotot e reja.

## 2. Aktivizo hyrjen dhe leximin e rezervimeve

1. Hyr në [Cal.com → Settings → Developer → API Keys](https://app.cal.com/settings/developer/api-keys) me llogarinë që ka qasje te rezervimet e sallave. Krijo një çelës për këtë faqe. Nëse mund të zgjedhësh lejet, mjafton leximi i rezervimeve.
2. Gjenero një fjalëkalim të ri për administratorin me menaxherin tënd të fjalëkalimeve. Përdor të paktën 16 karaktere të rastësishme. Mbaje të ndarë nga çelësi i API-së dhe fjalëkalimi i llogarisë Cal.com.
3. Në VS Code, hap ose krijo `.env.local` pranë `package.json`. Ruaj vlerat ekzistuese. Shto rreshtat që mungojnë dhe plotëso dy të parët lokalisht.

```dotenv
ADMIN_PASSWORD=
CALCOM_API_KEY=
CALCOM_FIELD_1=https://cal.com/arbr-demiri-ezpfbq/football-field-1
CALCOM_FIELD_2=
CALCOM_FIELD_3=
CALCOM_FIELD_4=
```

Mos dërgo sekretet në chat dhe mos i ngarko në GitHub. Mbaji vetëm në server, pa prefiksin `NEXT_PUBLIC_`. Për publikim, vendos vlerat në konfigurimin privat të hostimit dhe rindërto projektin. Përdor HTTPS dhe kufizo tentativat e hyrjes te hostimi.

## 3. Lidh sallat

| Variabla | Salla |
| --- | --- |
| CALCOM_FIELD_1 | Gjimanzi |
| CALCOM_FIELD_2 | Debresh Outdoor |
| CALCOM_FIELD_3 | Debresh Indoor |
| CALCOM_FIELD_4 | Petre |

Krijo një [event në Cal.com](https://app.cal.com/event-types) për çdo sallë që mungon. Vendos linkun publik të secilit event te variabla përkatëse. Sallat pa link mbeten në demonstrim. Rezervimet e demonstrimit ruhen në shfletues dhe nuk shfaqen në panel.

Te [Availability](https://app.cal.com/availability) zgjidh Europe/Skopje dhe aktivizo të shtatë ditët. Vendos intervalet 00:00–02:00 dhe 20:00–mesnatë, me kohëzgjatje dhe interval fillimi 60 minuta. Aplikoje orarin te secili event. Kontrollo kufirin e datave të ardhshme, njoftimin minimal dhe konfliktet e kalendarit. Për rezervime të njëkohshme në salla të ndryshme, përdor burime ose kalendarë të pavarur. Shiko edhe [CALCOM.md](CALCOM.md).

Paneli përputh emrin e përdoruesit dhe emrin e eventit nga linku publik. Për link të formës `cal.com/team/...`, vendos edhe ID-në numerike të eventit në `CALCOM_EVENT_ID_1`, `CALCOM_EVENT_ID_2`, `CALCOM_EVENT_ID_3` ose `CALCOM_EVENT_ID_4` sipas sallës. ID-ja gjendet në adresën e faqes kur redakton eventin në Cal.com. Nëse vendos ID, ajo ka përparësi për përputhjen. Çdo sallë duhet të ketë event të veçantë. Çelësi duhet të ketë qasje te të gjitha eventet që dëshiron të shohësh.

## 4. Hap panelin

1. Në PowerShell, nga dosja e projektit, ekzekuto `npm install` nëse mungojnë paketat. Rinis serverin me `npm run dev` pas ndryshimit të `.env.local`.
2. Hape adresën e faqes me `/admin` në fund dhe hyr me fjalëkalimin e administratorit. Hyrja mbetet e çaktivizuar derisa të vendosësh një fjalëkalim të vlefshëm.
3. Zgjidh datën e fillimit për të parë shtatë mbrëmje. Kliko një ditë për ta veçuar. Për shembull, termini i së shtunës në 01:00 shfaqet me mbrëmjen e së premtes dhe me datën reale të së shtunës.
4. Kërko sipas emrit ose kontaktit, filtro sipas sallës dhe statusit dhe shtyp **Rifresko** për të marrë të dhënat e fundit. Krahasoji me një rezervim të njohur për të njëjtin event në Cal.com.
5. Shtyp **Dil** kur të mbarosh. Seanca skadon pas tetë orësh. Ndryshimi i fjalëkalimit në server i zhvlerëson seancat ekzistuese.
