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
> The product is the learning layer on top of it: the labels, cards, phrase help, saved words and practice.
> The café's objects carry their words in advance; that shows the interaction, not recognition of any food
> or place. The barista is scripted, and the microphone only notices *that* you spoke.

---

## Why on glasses

On a phone you would look down, type or photograph the item, and break the conversation with the person in
front of you. On glasses:

- **The word is on the thing.** Labels and cards sit next to the real object, so the word links to what
  you see.
- **Your eyes stay up.** The barista's words show as a subtitle just below his face, and the one phrase
  you might say sits right under it.
- **Your hands stay free.** A small pinch selects. No waving, no typing.

The idea behind it is vocabulary-first learning, the way children learn: many words linked to real things
and their sound, with grammar arriving through example sentences and real exchanges. It was inspired by
the Hungarian *Napszótár* books (ten everyday words a day), Krashen's comprehensible input and Willis's
lexical syllabus. None of this is specific to one language: the words, phrases and voices are content,
and the Lens around them stays the same.

## What you can do

### Arrive
You start on the pavement outside the café. The first time, you choose your languages (*I speak
English*, *I'm learning Hungarian* in the demo); after that the pair is remembered and stays in the menu's
**Languages**. At the door one polite card asks *"Looks like you're at Kifli Kávézó. Want help
ordering?"* (location is simulated in the demo). Nothing starts by itself.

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
- **Here or takeaway.** After a pause, *"Itt eszem."* ("I'll eat here.") appears with one small action,
  **Takeaway instead** (*"Elvitelre, kérem."*). Takeaway ends the order without asking for a table.
- **Your table number.** When asked *"Hányas asztalnál ül?"*, look towards the tables: free ones say
  *szabad · free*, taken ones *foglalt · taken*. Looking at (or tapping) a number only translates it
  (*"8 = nyolc"*); **Sit here** on its pop-up chooses that table, and the reply fills in (*"A nyolcas
  asztalnál ülök."*). You can look at other tables or change your choice.
- **Without it.** For a sandwich filling, the phrase has one small action, **Without it**: *"Uborka
  nélkül, kérem."*
- **Step away and come back.** Opening Learn, Practice or the menu pauses the conversation. Coming back
  shows the person's last question again, with the phrase that was up.
- **One phrase at a time**, the person's face clear above it. Sound is optional: the menu's sound toggle
  turns it off and everything still works as text.

The microphone only shows that you spoke; it never pretends to understand you. In the preview the barista
is a scripted stand-in, kept separate from the help, and a small faint **Said it (demo)** in the corner
stands in for him hearing you.

![The barista's line as a subtitle: "Jó napot! Mit kér?"](docs/readme/use-it-live-subtitle.jpg)

### Practice
Optional, whenever you like: open the menu and choose **Practice**. It opens straight on a small matching
board of words **you saved**, on this visit and on earlier ones.

- **Mixed review** (the default): about two words from this visit and two saved earlier. A small
  **Mixed review · Change** switches to **This visit** or **Earlier saved words**. Earlier saved words work
  even if you saved nothing today.
- Four pairs when there are enough words, two or three otherwise. With one word you get that word, its
  meaning and Listen; with none, a short note on how to save words. The demo's sample words never fill a
  board.
- A correct match turns green, plays the word and records a review. A wrong pair says *Try again*,
  quietly, and those words come back sooner. The end says *"4 words reviewed."*, never "learned".
- Matched words stay in your collection and come back later: a simple schedule brings a word back after
  about 1, 3, 7 and 14 days (a starting guess, adjustable). Earlier words that are due, or were in a
  mistake, come first. Matching a word again on the same visit is recorded but does not count as a
  later review.
- Close the board when your order arrives; reopen Practice and the same round is back, cards in the same
  places. **New round** (the arrow at the top) starts another.

![The matching board at the table](docs/readme/practice-matching.jpg)

### Saved words
One step at a time: first choose how to look at them (**By category**, **By date added**, **A to Z**),
then the category or time range, then the words. Tap any word to hear it. Saved words are kept when you
close and reopen the Lens, each with its history: when it was first saved, on which visit, when you last
met it, its reviews and mistakes, and when it is due again. Words saved before this history existed keep
their place and say *date unknown*; no date is made up. The street and park words in the demo are a
labelled *demo sample*, not anyone's real history.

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
| Voice | 147 pre-made Hungarian clips for the demo (Microsoft neural voices: Noémi for the learner, Tamás for the barista), generated by `agent/tts/make_hu_voice.py`; a native speaker can replace any clip with a recording under the same name |
| Speaking | an on-device voice-activity detector (`WbwVoiceActivity.ts`) notices when the learner has spoken; no speech is sent anywhere |
| Tests | LEAF integration tests that drive the real SIK interactions in the preview |

### How the code is organised

Everything lives in `Assets/Scripts/`. Each file starts with a header saying what it owns and what it must
not do.

| Area | Files |
|---|---|
| Orchestration | `WbwMain.ts` (start-up, arrival, menu, mode switching), `WbwSession.ts` (mode, visit, saved words) |
| Vocabulary | `WbwVocabStore.ts` (saved words and their history, per language pair, versioned storage and migration, isolated test and demo profiles), `WbwReviewModel.ts` (review schedule, which words a round uses) |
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
brief. Every scenario works in its own vocabulary profile (`test`, or `demo` for the demo run), so tests
never read or change your own saved words.

| Scenario | Checks |
|---|---|
| `DC1_ModeMenu` | menu, mode switching, saved words kept, the step-by-step saved-words viewer, Languages |
| `DC2_Learn` | brackets, silent hover labels, word card, listen, save |
| `DC3_CoffeeOnly` | a coffee-only order: How do I ask? for a latte, help after a pause, reading table numbers without choosing, Sit here, no sandwich questions |
| `DC4_RepeatAndChange` | sound off; Without it on a filling; Repeat? and the barista repeating; changing an espresso to a hot chocolate; Learn mid-conversation and back; takeaway with no table question |
| `DC5_Practice` | Practice at a table: four pairs, calm wrong pairs, "4 words reviewed.", reviews recorded |
| `DC6_Entrance` | arrival outside, the door, NYITVA / ZÁRVA |
| `DC7_OutsideWords` | street and park words outside, pointer reach |
| `DC8_SaveForRestart` then `DC9_SavedAfterRestart` | a saved word survives the Lens restarting with its history; one-word review; Mixed review with one new and one earlier word; a paused round comes back unchanged |
| `DC10_MixedReview` | Mixed review two + two, a mistake and a match recorded, a pool change waits for the next round, close and reopen keeps the round, Earlier saved words only, review timing with a test clock |
| `DC11_SmallCollections` | no words, earlier words only, an empty pool with its "Practise … words" action, one word |
| `DEMO_Prepare` then `DEMO_Video` | not tests: the earlier visit for the demo, then the demo video's shot list played hands-free (see below) |
| `SHOTS_*` | scripted camera tours used for the screenshots |

### Recording the demo

The demo shows one ordinary visit: discover two words at the counter, get help using them, choose where to
sit, and review new and earlier words while waiting.

1. Run **`DEMO_Prepare`** from the LEAF panel. It is the earlier visit: in a separate `demo` profile it
   saves the pretzel and the savoury scone through the real word card (and confirms the languages, so the
   pair is remembered). Your own saved words are not touched.
2. Run **`DEMO_Video`** right after it, alone, with the Preview large, the mouse off the Preview and the
   Preview mic off. LEAF restarts the Lens first, so this is a later visit and the two words are
   genuinely earlier saved words.
3. The run: the offer at the door (Not now), Menu → Learn; point at the ham and the olives, hear and save
   them; How do I ask? on the olives, then on the latte (the phrase changes); the barista's greeting with
   the latte phrase under it; Repeat?; "here or takeaway?" with help after a pause; table 4's number read,
   then table 8's, **Sit here**; the table reply; at table 8, Practice in Mixed review (the two new words
   and the two earlier ones); two pairs, the board closed when the order arrives and reopened with the
   same round; the last two pairs, "4 words reviewed."
4. It hides the test tool's own overlay and prints `DEMO beat <name> at <seconds>` for each shot, so a
   voice-over can be timed to the log. To record again, run `DEMO_Prepare` again first (the run saves two
   words in the demo profile).

A coffee-only visit (`DC3_CoffeeOnly`), takeaway (`DC4_RepeatAndChange`) and a restart (`DC8` then `DC9`)
are checked separately.

### Unit tests (no Lens Studio)

The vocabulary store and the review logic are plain TypeScript and have their own tests:

```bash
bash agent/tests/run.sh
```

## Project documents

- [`devpost/design-brief.md`](devpost/design-brief.md): what the product is, the learner's rules, the
  layout, and the done criteria.
- [`devpost/build-log.md`](devpost/build-log.md): the build history, every problem met and how it was
  solved, and the open items.
- [`devpost/development-timeline/`](devpost/development-timeline/): dated screenshots of every stage
  ([`devpost/timeline/index.html`](devpost/timeline/index.html) shows them as a visual timeline).
- [`devpost/audio-recording-list.md`](devpost/audio-recording-list.md): every voice clip and its file name.
- [`devpost/acceptance-checks.md`](devpost/acceptance-checks.md): the 3 Dec acceptance checks, what does
  each one and how far it has been verified.

## Credits and licences

- People: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars and motion clips
  (MIT).
- Chalk lettering: [Kalam](https://fonts.google.com/specimen/Kalam) (SIL Open Font License 1.1).
- Icons: [Google Material Symbols](https://fonts.google.com/icons) (Apache 2.0).
- The outside street's models and textures were generated with Lens Studio's built-in generators; the
  lawn, sky and shop signs were drawn by our own scripts.

Details are in [`licenses/README.md`](licenses/README.md).
