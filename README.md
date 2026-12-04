# Word by Word

**Learn a language where you use it.** Word by Word is a Lens for Snap Spectacles that puts the word in
the language you are learning on the real thing you are looking at, lets you hear it, save it and use it
in a sentence straight away, then practise it while you wait for your coffee.

It works for any language pair: an English speaker in Berlin would see German, a Spanish speaker in Rome
Italian. You choose *I speak* and *I'm learning* when you start, and can change them any time from the
menu.

**The demo is in Hungarian.** It is set in a Budapest bakery-café, explained in English. Hungarian is
the maker's own language, and one most people have never heard spoken, which makes it a good test: if
the glasses can get you through a café order in Hungarian, they can do it in any language.

Point at the olives and you see *olívabogyó · olives*.
Tap, and you hear it. Save it, and a minute later, when the barista asks *"Mit kér bele?"* ("What would you
like in it?"), the sentence you need is ready in front of you. Sit down, and the words you collected
become a short matching game.

![The word card: "uborka · cucumber" with Listen, Save and Use it live](docs/readme/learn-word-card.jpg)

> **About the café in the preview.** On real glasses the café, the barista and the guests would be real
> life. The 3D café in this project exists only so the experience can be shown in Lens Studio's preview.
> The product is the learning layer on top of it: the labels, cards, phrase help and practice.

---

## Why on glasses

On a phone you would look down, type or photograph the item, and break the conversation with the person in
front of you. On glasses:

- **The word is on the thing.** Labels and cards sit next to the real object, so the word links to what
  you see.
- **Your eyes stay up.** The barista's words show as a subtitle next to him, and the sentence you are
  about to say sits on the counter between you.
- **Your hands stay free.** A small pinch selects. No waving, no typing.

The idea behind it is vocabulary-first learning, the way children learn: many words linked to real things
and their sound, with grammar arriving through example sentences and real exchanges. It was inspired by
the Hungarian *Napszótár* books (ten everyday words a day), Krashen's comprehensible input and Willis's
lexical syllabus. None of this is specific to one language: the words, phrases and voices are content,
and the Lens around them stays the same.

## What you can do

### Arrive
You start on the pavement outside the café and choose your languages (*I speak English*, *I'm learning
Hungarian* in the demo). A small "Café detected (demo)" note stands in for location recognition, and the
app suggests what to do here: **Learn**, **Practice** or **Use it live**. Nothing starts by itself.

Before you go in, the street and park around you still answer to pointing: the tram stop, the post office
across the road, the fountain in the park. These are words you saved on earlier outings, so the street
doubles as a quick review.

![Pointing at the tram stop outside: "megálló · stop"](docs/readme/outside-words-tram-stop.jpg)

### Learn
- Three or four things in view get soft corner brackets, so you know what has a word.
- **Point** at something and its name appears beside it, silently: the word you are learning, large, and
  its meaning in your language under it.
- **Pinch** and a calm word card opens with the word and its meaning, and plays the pronunciation.
  **Listen** replays it, **Save** keeps it, and for anything you can order (a coffee, a pastry, a sandwich
  filling, the table) **How do I ask?** shows the one phrase to ask for it.
- Pointing works the same way in Use it live, so you can look something up mid-conversation.
- The demo has 36 café words: ingredients on the sandwich counter, pastries, drinks, the menu board,
  the door's *NYITVA / ZÁRVA* (open / closed) sign and more, all voiced by a Hungarian neural voice.

### Use it live: help with what you actually want to say
Use it live does not order for you and does not follow a script. You talk to a real person; the glasses
help with the one thing you need next.

- **Ask for what you want.** Point at the latte on the menu board and tap **How do I ask?**: one phrase
  appears, *"Egy tejeskávét kérek."* ("A latte, please."). It works for every drink, pastry and sandwich
  filling, using the language's grammar (*uborka → uborkát*). Changed your mind? Ask for something else
  and the phrase becomes *"Inkább egy forró csokit kérek."* ("Actually, a hot chocolate.")
- **Understand what you're asked.** When the person speaks, their words appear as a subtitle just below
  their face, with the meaning underneath, so you never look away from them.
- **Help only when you need it.** If you hesitate after a question, one reply appears under the subtitle
  ("You could say"). If you answer by yourself, nothing appears.
- **Didn't catch it?** **Repeat?** on the subtitle shows how to ask them to say it again: *"Elnézést,
  megismételné?"*
- **Your table number.** When asked *"Hányas asztalnál ül?"*, glance at your table's number and the reply
  fills in (*"A nyolcas asztalnál ülök."*).
- **One phrase at a time**, the person's face clear above it. Sound is optional: the menu's sound toggle
  turns it off and everything still works as text.

The microphone only shows that you spoke; it never pretends to understand you. In the preview the barista
is a scripted stand-in, kept separate from the help, and a small faint **Said it (demo)** in the corner
stands in for him hearing you.

![The barista's line as a subtitle: "Jó napot! Mit kér?"](docs/readme/use-it-live-subtitle.jpg)

### Practice
Optional, whenever you like: open the menu and choose **Practice**. It uses only words you saved, two to
four pairs with pictures and their meanings, shuffled. Match the pairs; each correct match plays the word.
Leave halfway and the set is still there when you come back.

![The matching board at the table](docs/readme/practice-matching.jpg)

### Saved words
One step at a time: first choose how to look at them (**By category**, **By date added**, **A to Z**),
then the category or time range, then the words. Tap any word to hear it. Saved words are kept when you
close and reopen the Lens.

### Languages
The menu's **Languages** shows the pair you chose, *I speak* and *I'm learning*, and lets you pick
another, the way you would before a trip. The demo carries one word pack (English → Hungarian); the
other languages are listed and say they are not in this demo, rather than pretending to switch.

### The menu
On Specs, raising an open hand opens the menu next to your palm: Learn, Practice, Use it live, Words
saved, Languages and a sound toggle. In the preview a small, faint **Menu (demo)** in the corner of the
view stands in for the gesture.

---

## The café (the demo stand-in)

![A cut-away overview of the café: entrance, counters, barista, seating and guests](docs/readme/cafe-overview.jpg)

A spacious Budapest bakery-café built at real scale (centimetres):

- **Counters.** A pastry case and a green-tiled sandwich counter with 15 ingredients.
- **Coffee bar and walls.** A coffee station, a chalk menu board, tables with number cards, and a small
  street and park outside.
- **People.** The barista and the seated guests are rigged
  [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars (MIT). The barista
  breathes, blinks, keeps eye contact, moves his mouth while he speaks and nods when you answer.

## Tech

| | |
|---|---|
| Platform | Snap Spectacles, Lens Studio 5.23 |
| Language | TypeScript (`BaseScriptComponent` components) |
| Interaction | Spectacles Interaction Kit (hand ray, pinch, raised-hand menu), Spectacles UI Kit (panels, buttons, flex layout) |
| Voice | 147 pre-made Hungarian clips for the demo (Telnyx Ultra clones: Szonja for the learner, Levente for the barista, with Hungarian language boost), generated by `agent/tts/make_hu_voice.py`; a native speaker can replace any clip with a recording under the same name |
| Speaking | an on-device voice-activity detector (`WbwVoiceActivity.ts`) notices when the learner has spoken; no speech is sent anywhere |
| Tests | LEAF integration tests that drive the real SIK interactions in the preview |

### How the code is organised

Everything lives in `Assets/Scripts/`. Each file starts with a header saying what it owns and what it must
not do.

| Area | Files |
|---|---|
| Orchestration | `WbwMain.ts` (start-up, arrival, menu, mode switching), `WbwSession.ts` (saved words, mode) |
| Modes | `WbwLearnController.ts`, `WbwOrderController.ts` (Use it live: the help), `WbwPracticeController.ts` |
| Asking | `WbwAskModel.ts` ("How do I ask?", repeat, the replies), `WbwDemoBarista.ts` (the scripted stand-in barista, separate from the help) |
| Pointing | `WbwPointing.ts` (the single hover arbiter, pointer reach), `WbwNameLabelUI.ts` (labels beside objects) |
| Sentences | `WbwPhraseHelperModel.ts` (the demo language's grammar, e.g. Hungarian *uborka → uborkát*, "és", "nélkül"), `WbwPhraseHelperUI.ts`, `WbwPhraseChoicesUI.ts` |
| Views | `WbwWordCardUI.ts`, `WbwWordListUI.ts`, `WbwLanguagesUI.ts`, `WbwSetupPanelUI.ts`, `WbwPracticeBoardUI.ts`, `WbwHudUI.ts`, `WbwModeMenuUI.ts`, `WbwSuggestionUI.ts`, `WbwSpeakPromptUI.ts`, `WbwServerCaptionUI.ts`, `WbwSharedUI.ts` (type scale, panels, buttons) |
| Content | `WbwVocab.ts` (words, phrases, server lines, tables), `WbwAudioBank.ts` / `WbwAudioController.ts` |
| The café | `WbwCafeBuilder.ts`, `WbwServerCharacter.ts`, `WbwHumanRig.ts`, `WbwDiner.ts`, `WbwDoor.ts`, `WbwSignageUI.ts` |

## Run it

1. Install **Lens Studio 5.23** or newer.
2. Clone this repository and open `Word_by_Word_SPECS_Hackhaton.esproj`.
3. In the Preview panel, choose the **Spectacles** device. For a clean view, pick the
   `PreviewStudio/Plain Studio` backdrop (a black studio, so only the Lens is drawn).
4. Press Start on the setup panel and walk forward with the preview controls (WASD and the mouse).
   Hover to point, click to pinch.
5. To try it on Specs, pair your Spectacles in Lens Studio and send the Lens to the device.

### Tests

Open the **LEAF** panel in Lens Studio and run a scenario. Each one matches a done criterion in the design
brief:

| Scenario | Checks |
|---|---|
| `DC1_ModeMenu` | menu, mode switching, saved words kept, the step-by-step saved-words viewer, Languages |
| `DC2_Learn` | brackets, silent hover labels, word card, listen, save |
| `DC3_CoffeeOnly` | a coffee-only order: How do I ask? for a latte, help after a pause, the table, no sandwich questions |
| `DC4_RepeatAndChange` | sound off; Repeat? and the barista repeating; changing an espresso to a hot chocolate |
| `DC5_Practice` | Practice at a table with saved words |
| `DC6_Entrance` | arrival outside, the door, NYITVA / ZÁRVA |
| `DC7_OutsideWords` | street and park words outside, pointer reach |
| `DC8_SaveForRestart` then `DC9_SavedAfterRestart` | a saved word survives the Lens restarting; Practice with only saved words, two pairs, progress kept |
| `DEMO_Video` | not a test: the demo video's shot list played hands-free in under three minutes (see below) |
| `SHOTS_*` | scripted camera tours used for the screenshots |

### Recording the demo

`DEMO_Video` plays the whole visit like a person doing it, at a pace to talk over: the setup outside, the
street words, the offer at the door, saving two words and asking how to ask for a latte, the barista's
greeting, asking him to repeat, the order with help only after a pause, reading the table number,
practising the two saved words at the table, the saved words and the language settings. Run it alone from the LEAF panel with the Preview large and the mouse off the Preview; it hides
the test tool's own overlay and prints `DEMO beat <name> at <seconds>` for each shot, so a voice-over can
be timed to the log.

## Project documents

- [`devpost/design-brief.md`](devpost/design-brief.md): what the product is, the learner's rules, the
  layout, and the done criteria.
- [`devpost/build-log.md`](devpost/build-log.md): the build history, every problem met and how it was
  solved, and the open items.
- [`devpost/development-timeline/`](devpost/development-timeline/): dated screenshots of every stage
  ([`devpost/timeline/index.html`](devpost/timeline/index.html) shows them as a visual timeline).
- [`devpost/audio-recording-list.md`](devpost/audio-recording-list.md): every voice clip and its file name.

## Credits and licences

- People: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars and motion clips
  (MIT).
- Chalk lettering: [Kalam](https://fonts.google.com/specimen/Kalam) (SIL Open Font License 1.1).
- Icons: [Google Material Symbols](https://fonts.google.com/icons) (Apache 2.0).
- The outside street's models and textures were generated with Lens Studio's built-in generators; the
  lawn, sky and shop signs were drawn by our own scripts.

Details are in [`licenses/README.md`](licenses/README.md).
