# Fauner testavimo planas (W15)

Versija: 2026-12-09. Testuojamas prototipas: https://sarunasmaurusaitis-droid.github.io/fauner/

## 1. Ką testuojame

Pagrindinius srautus, kuriuos W11 tyrimas parodė kaip svarbiausius:

1. Gyvūno paieška su filtrais ir profilio peržiūra.
2. Užklausos „Noriu priglausti“ siuntimas.
3. Globėjo atsakymas: užklausų dėžutė, „Pakviesti susitikti“, „Pasirinkti“, „Rado namus“.
4. Administratoriaus darbas: skelbimų ir prieglaudų paraiškų tikrinimas.

## 2. Metodai ir būdai

| Metodas | Tipas | Ką tikrina | Kas atlieka | Kur | Trukmė |
|---|---|---|---|---|---|
| Testas su garsiu mąstymu | Formatyvinis, stebimas | Ar žmogus atlieka užduotis be pagalbos, kur suklumpa | 5 nauji testuotojai, stebi 2 komandos nariai | Gyvai arba per nuotolinį pokalbį su ekrano bendrinimu | ~20 min. vienam |
| Apklausa SUS + UEQ-S | Suminis | Naudojamumas (SUS) ir emocinis įspūdis (UEQ-S) | ≥ 10 respondentų | Google Forms, nuotoliu | ~5 min. |
| Testai pagal roles | Funkcinis | Ar veikia ieškotojo, globėjo, prieglaudos ir administratoriaus scenarijai | Komanda | Beta paskyros | ~30 min. rolei |
| Įrenginių testai | Funkcinis | Išdėstymas ir mygtukai telefone, planšetėje, kompiuteryje | Komanda | Tikri įrenginiai ir naršyklės įrankiai | ~20 min. įrenginiui |
| Našumo patikra | Techninis | Puslapių ir nuotraukų įkėlimo laikas | Komanda | Chrome Lighthouse, telefono 4G | ~15 min. |

## 3. Testuotojai

| Grupė | Kiek | Kodėl |
|---|---|---|
| Ieškantys gyvūno (18–35 m., studentai, jaunos šeimos) | 3 | Pagrindiniai vartotojai, W11 tyrime didžiausia grupė |
| Gyvūno atidavėjai (privatūs globėjai) | 1 | Tikrina skelbimo kūrimą ir užklausų valdymą |
| Prieglaudos atstovas arba savanoris | 1 | Tikrina prieglaudos rolę |
| Apklausos respondentai (mišri grupė) | ≥ 10 | SUS ir UEQ-S balams reikia bent 10 atsakymų |

Testuotojai nebuvo dalyvavę W11 tyrime, kad pirmą kartą matytų naujus srautus. Jų asmens duomenų nerenkame: fiksuojame tik amžiaus grupę, rolę ir įrenginį.

## 4. Testo su garsiu mąstymu scenarijus

Įžanga testuotojui: „Testuojame svetainę, ne tave. Galvok garsiai: sakyk, ką matai, ko ieškai ir ką ketini daryti. Jei nežinai, ką daryti, pasakyk.“

| Nr. | Užduotis | Sėkmė, kai | Ką fiksuojame |
|---|---|---|---|
| 1 | Rask šunį Kaune, kuris tinka butui, ir atidaryk jo profilį | Atidarytas tinkamo šuns profilis | Laikas, ar naudojo filtrus, klaidingi paspaudimai |
| 2 | Išsiųsk užklausą šiam šuniui | Užklausa išsiųsta, matomas patvirtinimas | Ar rado mygtuką telefone, ar formos laukai aiškūs |
| 3 | (prisijungus kaip globėjui) Atsakyk į gautą užklausą ir pakviesk susitikti | Užklausos būsena „Pakviestas susitikti“ | Ar aišku, kurio gyvūno užklausa ir kas ją siuntė |

Stebėtojas pildo lapą: užduotis, laikas, pagalbos prašymai, kritiniai incidentai (kas sustabdė ar suklaidino), citatos.

## 5. Apklausa

**SUS** (1 – visiškai nesutinku, 5 – visiškai sutinku):

1. Manau, kad naudočiausi šia svetaine dažnai.
2. Svetainė man pasirodė be reikalo sudėtinga.
3. Svetainė buvo paprasta naudotis.
4. Manau, kad man reikėtų techninės pagalbos, norint ja naudotis.
5. Įvairios svetainės funkcijos gerai suderintos tarpusavyje.
6. Svetainėje per daug nenuoseklumo.
7. Manau, kad dauguma žmonių greitai išmoktų ja naudotis.
8. Svetainė buvo labai nepatogi naudotis.
9. Naudodamasis jaučiausi užtikrintai.
10. Prieš pradėdamas naudotis turėjau daug ko išmokti.

**UEQ-S** (7 balų skalė tarp priešingybių): trukdanti – padedanti; sudėtinga – paprasta; neefektyvi – efektyvi; paini – aiški; nuobodi – įtraukianti; neįdomi – įdomi; įprasta – išradinga; sena – moderni.

Papildomi klausimai: kuri užduotis buvo sunkiausia; ar pasitikėtumėte svetaine atiduodami ar priglausdami gyvūną; ką pakeistumėte.

## 6. Numatomi rezultatai ir UX tikslai

| Rodiklis | Tikslas | Palyginimas |
|---|---|---|
| SUS balas | ≥ 80 | W11 apklausoje 84,4; vidurkis pagal Sauro 68 |
| Užduotys atliktos be pagalbos | ≥ 90 % | 5 testuotojai × 3 užduotys |
| 1 užduoties laikas | ≤ 2 min. | Paieška su filtrais |
| UEQ-S pragmatinė kokybė | > 0,8 | Teigiamas įvertinimas pagal UEQ-S |
| Puslapio įkėlimas telefone | < 3 s | Lighthouse, 4G |
| Kritinės klaidos rolių testuose | 0 | Visi scenarijai praeina |

Tikėtinos problemos (pagal W11 tyrimą): užklausos mygtuko pastebimumas telefone, užklausos būsenų supratimas, pasitikėjimas duomenų sauga. Šias vietas po W13 pataisėme, todėl tikimės, kad testas tai patvirtins.

## 7. Resursai ir laikas

| Kas | Kur |
|---|---|
| Prototipas | GitHub Pages + Supabase (ES) |
| Testinės paskyros | 3 beta prieglaudos, 10 beta vartotojų, administratorius (prisijungimai pas komandą, ne repozitorijoje) |
| Duomenys | 26 gyvūnai, 6 užklausos su žinutėmis |
| Apklausa | Google Forms |
| Rezultatų suvestinė | Lentelė: testuotojas, užduotis, laikas, sėkmė, incidentai, citatos |

Testavimas vyksta po W15 pristatymo, rezultatai pristatomi kitame etape.
