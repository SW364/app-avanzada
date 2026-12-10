# CalcuVerbs-Advanced — PRD

## Original problem statement
Implement the data structure and conjugation modules for: 1) VOZ PASIVA (M1.A modals + be + PP; M2.A the 4 tenses am/is/are, was/were, has/have been, had been + PP) and 2) MODO BAT (M1.A modals + be able to + verb; M2.A the 4 tenses). Select person, tense/modal, verb, and generate the sentence in EN + ES. No microphone or random exercises yet. Follow the official CalcuVerbs manuals (PDFs).

## User choices
- Verb catalog taken from the PDFs (M2.A, M3.A, M4.A lists)
- Local logic only (no backend), works offline
- Affirmative, negative and interrogative forms
- CalcuVerbs style: rainbow CV logo, dark blue titles, blue for present tenses, yellow for past tenses

## Architecture
- Expo Router: `/` (Home), `/module/[id]`, `/conjugator?module&mode&key`, `/table?module&mode&key&verb`
- `src/data/verbs.ts` (131 verbs, Spanish participle generated automatically), `src/data/curriculum.ts` (sections, chapters, manual codes), `src/logic/conjugate.ts` (EN/ES engine with gender/number agreement)
- Fonts: Caveat + Fredoka (expo-font); icons: @react-native-vector-icons/ionicons

## Implemented (June 2026)
- Home with the 2 modules; module screen with M1.A (modal grid) and M2.A (color-coded chapters with Mm/MM codes)
- Conjugator: modal/tense chips, 7 pronouns, verb sheet with search + group filter, form segment, EN/ES result card (BAT negative includes "unable to")
- Full table for all 7 people for each form
- Testing: 14/14 passed (iteration_1)

## Update: UI matching the original app (June 2026)
- The UI was rebuilt to match the original repo github.com/SW364/calcuverbsApk: blue gradient background, Nunito fonts, "Módulos" grid (2 columns, colored cards with H pill), practice screen with drag carousels (subject + auxiliary/tense), verb modal (Regulares/Irregulares tabs, search), "Generar" button, AFIRMATIVA + NEGATIVA/PREGUNTA cards with the auxiliary highlighted, plus the Spanish translation in italics
- Menu: Solo inglés / Inglés → Español
- Routes: /, /practice/[pv-m1a|pv-m2a|bat-m1a|bat-m2a]
- Testing: iteration_2 18/18 passed

## Update: 160 verbs + B nomenclature (June 2026)
- M1.A (modals for Voz Pasiva and BAT) uses the official list of 160 verbs (93 regular / 67 irregular)
- BAT: cards MM1.B (modals), MM2.B Presente, MM3.B Pasado, MM4.B Presente Perfecto, MM5.B Pasado Perfecto
- Removed the "Capítulo ..." subtitle under the carousel
- Reflexive verbs agree with the subject in BAT (disculparme, disculparnos)
- Testing: iteration_5 passed

## Update: AA chapters + M2.A verbs (June 2026)
- Voz Pasiva: Mm1.AA Presente, Mm2.AA Pasado, Mm3.AA Presente Perfecto, Mm4.AA Pasado Perfecto. Each tense is fixed (no auxiliary selector); the structure is applied automatically from the subject
- M2 modules (Voz Pasiva AA and BAT MM2.B–MM5.B) use only the 30 M2.A verbs (no tabs)
- Testing: iteration_6 passed

## Update: official structure (June 2026)
- Home: 2 cards (Voz Pasiva, Modo BAT) → /section/[id]
- Voz Pasiva: 8 modules (AA: Mm1–Mm4.AA, AB: Mm5–Mm8.AB with being / been being). The M1.A modals module was removed
- BAT: MM1.B (May, Must, Shall, Will, Might, Gonna, Wanna, Should, Would), MM2.B–MM5.B with fixed tenses
- Catalogs: Mm1/MM1 = 160 verbs, Mm2/MM2 = 30 invariable verbs, Mm3/MM3 = 58 regular verbs, Mm4/MM4 = 42 irregular verbs, MM5.B = invariable verbs (provisional), Mm5–Mm8.AB = 160, invariable, regular, irregular (assumed)
- Testing: iteration_7 passed

## Update: single verb catalog (June 2026)
- All 13 modules (Voz Pasiva and BAT) use the 160-verb list (Regulares/Irregulares). Voz Pasiva uses the past participle; BAT uses the infinitive

## Update: branding (June 2026)
- Icon, Android adaptive icon, splash and favicon now use the CalcuVerbs CV logo on a white background (#FFFFFF) to match the image
- app.json name: "CalcuVerbs Advanced" (bundle IDs unchanged). The splash stays visible until the fonts load

## Update: main menu (June 2026)
- New main menu (/): CV logo, "Hola y Bienvenidos a CalcuVerbs-Advanced", Módulos / Videos / Mis Notas buttons, link to www.CalcuVerbs.com
- The previous home screen moved to /modules (Voz Pasiva / Modo BAT); Videos and Mis Notas are placeholders
- Testing: iteration_9 passed

## Update: Mis Notas + Escuchar Frases (June 2026)
- Mis Notas: create, edit (autosave), delete; stored on the device (storage util)
- Escuchar Frases: speaker button on each card; backend /api/tts (OpenAI tts-1, voice nova, Emergent LLM key) cached in Mongo; the app downloads the mp3 and plays it with a single expo-audio player (silent mode, stops on back/background/Generar). Does not depend on the phone's TTS engine
- Testing: iterations 10-11 passed

## Update: audio in external APK (June 2026)
- Bug: APKs built with the user's own Expo/EAS lacked .env, so EXPO_PUBLIC_BACKEND_URL was empty and audio never played
- Fix: app.json extra.backendUrl fallback (read via expo-constants), 2 retries, download with a streaming fallback, prefetch after Generar
- The fallback currently points to the preview URL; after Publish it should be switched to the production URL

## Update: Practice (local) (June 2026)
- New "Practice" button in the main menu → /drill: topics (Todos, Passive AA/AB, BAT MM1.B, BAT MM2–MM5, Gerundios & Ain't, Regulares/Irregulares), modes Mixto/Completar/Pronunciar, local infinite exercise generator (src/practice/generator.ts), local evaluation with contractions/variants (src/practice/evaluate.ts), streak/correct-answer stats in device storage
- Voice: TTS with expo-speech (user's tts.ts, device voice); STT with expo-speech-recognition (src/utils/stt.ts), on-device when available, friendly messages and an Open Settings button when the mic is blocked
- The user installs the native packages locally (npx expo install) and builds with EAS; the Emergent preview cannot bundle these modules

## Update: clearer Practice + goals + notes per module (June 2026)
- Practice: one answer method per exercise (speak/type/choose), locked after the first answer; "TU TAREA" box with a specific instruction and "El hueco ___ es: …"
- Goals: XP and levels (Principiante → Maestro CalcuVerbs), daily goal of 15, rounds of 10 with dots and a final summary, streak with a bonus every 5
- Notes: each module (practice/[id]) has a button → /notes?module=id (filtered list; new notes are linked to the module); Mis Notas shows a badge with the module or "General"

## Backlog
- P1: Continuous chapters for Voz Pasiva (Mm5–8.AB: being / been being)
- P1: BAT appendices (gerund, "Ain't"); the 160-verb list from the BAT manual
- P2: Microphone / pronunciation practice, random exercises, progress tracking

## Update (Dec 2026) — Voz Pasiva verbs, BAT Can/Could note, Pasado Participio drill
- Added to M1 catalog (used by all Voz Pasiva/BAT screens): award, bear/born, bless/blessed, explain, lead/led, promote (warn, remember, break already present). "I was born" → "Yo nací".
- BAT MM1.B: Can & Could in auxiliary selector; selecting them shows only an explanatory note (no "can be able to") with correct forms + audio; Generate/cards hidden.
- Drill: participle exercises say "Pasado Participio (past participle)"; hint blanks the correct slot; new passive-context variant ("I was ___." → warned) limited to transitive verbs.
- Installed missing expo-speech-recognition dependency (was referenced in app.json but missing in package.json).
## Backlog
- P2: Natural Spanish for other special passives (e.g., "fui nacido" in other tenses).
