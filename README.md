# Word by Word

[![Word by Word: a Snap Specs Lens built in Lens Studio. Click to watch the demo video](docs/readme/thumbnail.png)](https://www.youtube.com/watch?v=3xIkErMdKm4)

**[Watch the demo video on YouTube (2:56)](https://www.youtube.com/watch?v=3xIkErMdKm4)**: a screen recording of the Lens running in the Lens Studio preview.

**A Snap Specs Lens, built in Lens Studio, that shows you the names of the things around you in a
language you want to learn.** You look at something and see its name, with the meaning in your own
language. You pinch to hear it and save it, you get a ready sentence when you want to ask for it, and the
words you save come back for a short practice over the next two weeks. Little by little, single words grow
into sentences.

## Why I made it

When I moved from Hungary to London, I didn't speak English. I learned the way a child does, one thing at a
time: whatever was in front of me, I looked up what it was called.

Children are the best language learners there are. A baby starts with no language at all and can learn any
sound, because nothing means anything yet. People talk to them and point at things, and slowly they learn
that this is called that. Nobody gives them a grammar book. The idea also draws on the Hungarian
*Napszótár* books (ten everyday words a day), Krashen's comprehensible input and Willis's lexical syllabus:
you learn from things you already half understand, and you learn whole phrases, not only single words.

For adults, learning a language usually means finding extra time for a course or an app that nags you when
you skip a day. But we look at things all day anyway. If you're even a little curious what something is
called in another language, the word can just be there, on the thing, and learning happens while you're
doing something else.

It's for anyone who wants to learn a language, not only travellers or people who have just moved abroad.
The Lens is designed for any language pair. This build teaches about 100 words in Hungarian, German,
Spanish, French and Italian (from English); the sentences and the café conversation are in Hungarian.

**The demo is set in a Hungarian street and a bakery-café**, because one place can show every part in
three minutes: words on things, hearing and saving them, a simple exchange, practice and your saved words.
The idea is much bigger than one café. The same thing works at home, in a shop, at work or on a walk.

![The word card: "uborka · cucumber" with Listen, Save and How do I ask?](docs/readme/learn-word-card.jpg)

> **What's real and what isn't.** The 3D street, café and people imitate the real world so the Lens can run
> in Lens Studio's preview; on real glasses they would be real life. The product is the learning layer on
> top: the labels, cards, sentences, saved words and practice. The objects carry their words in advance, so
> there is no real object recognition yet. The barista is scripted. No microphone is connected in this
> build: a small **Said it (demo)** card stands in for "you spoke". Everything was tested in the Lens Studio
> preview, not yet on glasses.
>
> The real version can be built. At the Snap Specs pop-up in Los Angeles I tried the glasses, showed my
> work in progress and asked a developer what Specs can do: real object recognition, spatial awareness,
> scanning a room, understanding what's going on and suggesting words that fit. I was told all of it is possible on
> Specs. The palm menu came out of the feedback I got there.

### Demo video and build history

- Demo video (2:56): [youtube.com/watch?v=3xIkErMdKm4](https://www.youtube.com/watch?v=3xIkErMdKm4)
- The development timeline (16 stages, 48 screenshots):
  [czutorszonja.github.io/Word_by_Word_SPECS_Hackathon/devpost/timeline](https://czutorszonja.github.io/Word_by_Word_SPECS_Hackathon/devpost/timeline/),
  or [the same timeline on GitHub](devpost/timeline/)
- How it was built, step by step: [`devpost/build-log.md`](devpost/build-log.md), and about 290 dated
  screenshots in [`devpost/development-timeline/`](devpost/development-timeline/)

---

## Why on glasses

If you wear glasses, you're looking at the world anyway. On a phone you would stop, look down, type or
photograph the thing, and break the conversation with the person in front of you. Camera translation apps
answer when you ask about one thing; flashcard apps teach words away from the things they name. On glasses:

- **The word is on the thing.** Labels and cards sit next to the real object, so the word links to what
  you see, and the words you save come back for practice.
- **Your eyes stay up.** The barista's words show as a subtitle just below his face, and the one phrase
  you might say sits right under it.
- **Your hands stay free.** A small pinch selects. No waving, no typing. The menu lives in your palm:
  look at your open hand, and it is there.

It also helps with people. A few words and some body language get you a long way, and most people
appreciate it when you try their language. When I didn't speak English yet, people were patient and kind
because I was trying. Say "thank you" or "I'd like this" in Hungarian in a Budapest café and people warm
to you straight away. The sentences and subtitles give you the confidence to try.

None of this is specific to one language: the words, phrases and voices are content, and the Lens around
them stays the same.

## What you can do

### Arrive
You start on the pavement outside the café, and everything already works: there is no start screen.
Walking in, nothing pops up and nothing starts by itself: no "café detected" note and no offer. Help with
ordering is one tap away on anything you look at (**How do I ask?**), so the app doesn't need to announce it.

Before you go in, the street and park around you answer to pointing too: the tram stop, the post office
across the road, the fountain in the park. These are words you saved on earlier outings, so the street
doubles as a quick review.

![Pointing at the tram stop outside: "megálló · stop"](docs/readme/outside-words-tram-stop.jpg)

### Point at anything, in any order
- **Point** at anything you can see and its name appears beside it, silently: the word you are learning,
  large, and its meaning in your language under it. This works from the first moment, in any mode or
  none, on about 240 things: food, furniture, plants, lamps, the barista, the street and the park (never the other guests). Only what
  you can really see answers: nothing outside answers through the café walls, and nothing inside from the
  street.
- **Pinch** and a calm word card opens with the word and its meaning, and plays the pronunciation.
  **Listen** replays it, **Save** keeps it, and for anything you can order (a coffee, a pastry, a sandwich
  filling, the table) **How do I ask?** shows the one phrase to ask for it.
- **Learn** only adds soft corner brackets on three or four things in view, so you can see what has a word.
- Pointing works the same way in Use it live, so you can look something up mid-conversation.
- About 100 words in all (counter ingredients, pastries, drinks, the menu board, furniture, the door's
  *NYITVA / ZÁRVA* sign, the street and park), each voiced in every language: Hungarian by cloned voices of
  real people (Telnyx), the other four languages by Microsoft neural voices.
- **Human voices.** The first Hungarian clips sounded robotic, like Google Translate, every time you tapped
  a word or heard a sentence. So I cloned my own voice and my brother Levente's on Telnyx, and my personal AI
  assistant, Sonnia, regenerated all 190 Hungarian words and sentences in those voices and swapped them into
  this repo (5 Dec; the `sonnia-bot` commits). My voice is the learner, his is the barista.

### Use it live: help with what you actually want to say
Use it live does not order for you and does not follow a script. You talk to a real person; the glasses
help with the one thing you need next.

- **Ask for what you want.** Point at the latte on the menu board and tap **How do I ask?**: one phrase
  appears, *"Egy tejeskávét kérek."* ("A latte, please."). It works for every drink, pastry and sandwich
  filling, using the language's grammar (*uborka → uborkát*). Changed your mind? Ask for something else
  and the phrase becomes *"Inkább egy forró csokit kérek."* ("Actually, a hot chocolate.")
- **Understand what you're asked.** When the person speaks, their words appear as a subtitle just below
  their face, with the meaning underneath, so you never look away from them. There is nothing to press:
  you read what they said and what it means while they say it.
- **Help only when you need it.** If you hesitate after a question, one reply appears under the subtitle
  ("You could say"). If you answer by yourself, nothing appears.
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

The help never pretends to understand your speech. The barista is a scripted stand-in, kept separate from
the help. There is a voice-activity detector in the code, but no microphone is wired up in this build, so
a small faint **Said it (demo)** in the corner stands in for him hearing you, in the preview and on glasses.

![The barista's line as a subtitle: "Jó napot! Mit kér?"](docs/readme/use-it-live-subtitle.jpg)

### Practice
Optional, whenever you like: open the menu and choose **Practice**. It opens straight on a small matching
board of words **you saved**, on this visit and on earlier ones.

- **Mixed review** (the default): about two words from this visit and two saved earlier. A small
  **Mixed review · Change** switches to **This visit** or **Earlier saved words**. Earlier saved words work
  even if you saved nothing today.
- Four pairs when there are enough words, two or three otherwise. With one word you get that word, its
  meaning and Listen; with none, **Starter words** (coffee, table, chair, window…) and a note on how to
practise your own. The demo's sample words never fill a
  board.
- A correct match dims quietly, plays the word and records a review. A wrong pair says *Try again*,
  quietly, and those words come back sooner. The end says *"4 words reviewed."*, never "learned".
- Matched words stay in your collection and come back later: a simple schedule brings a word back after
  about 1, 3, 7 and 14 days (a starting guess, adjustable). Earlier words that are due, or were in a
  mistake, come first. Matching a word again on the same visit is recorded but does not count as a
  later review.
- Close the board when your order arrives; reopen Practice and the same round is back, cards in the same
  places. **More words** (the arrow at the top, or the button at the end of a round) starts another.

![The matching board at table 8: matched pairs dimmed with a soft checkmark, perec and pretzel still to match](docs/readme/practice-matching.jpg)

### Saved words
One step at a time: first choose how to look at them (**By category**, **By date added**, **A to Z**),
then the category or time range, then the words. By date added can be **Newest first** or **Oldest
first**. Every word has its own small picture, all in one flat style drawn by our own scripts. Tap any word to hear it. Saved words are kept when you
close and reopen the Lens, each with its history: when it was first saved, on which visit, when you last
met it, its reviews and mistakes, and when it is due again. Words saved before this history existed keep
their place and say *date unknown*; no date is made up. The street and park words in the demo are a
labelled *demo sample*, not anyone's real history.

### Languages
The language button in your palm, or **Languages** in the full menu, shows *I speak* and *I'm learning*
and lets you pick another, the way you would before a trip. Every word can be learned in Hungarian,
German, Spanish, French or Italian, with its own voice. The conversation at the counter stays Hungarian:
it is the demo's one scripted conversation.

### The menu in your palm
Hold your open palm up and look at it: four round buttons sit in it, **Home** (put everything away),
**your language**, **Sound** and **Menu**. Tap Menu, or simply look up from your hand, and the full menu
opens where you are looking: Learn, Practice, Use it live, Words saved, Languages and sound. Drop your
hand and the small menu goes. On Specs the Lens registers with the system's own palm menu, which opens the
full menu; the four round buttons are the fallback if that registration is not available.

The preview has no hands, so a clear **DEMO · Menu** card low at the left edge (or the **M** key) raises a
drawn "DEMO hand" with the same buttons; the card then reads **Put down**. In this build the DEMO cards
show on glasses too.

![The small menu in the palm: Home, Hungarian, Sound and Menu on a drawn DEMO hand](docs/readme/palm-menu.jpg)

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
| Platform | Snap Specs (the AR glasses formerly called Spectacles; the developer kits and packages still carry the old name), Lens Studio 5.25.1 |
| Language | TypeScript (`BaseScriptComponent` components) |
| Interaction | Spectacles Interaction Kit (hand ray, pinch, hand tracking for the palm menu), the system palm menu (SystemMenuModule), Spectacles UI Kit (panels, buttons, flex layout) |
| Voice | Pre-made clips: 190 Hungarian clips (Telnyx Ultra clones: Szonja for the learner, Levente for the barista, with Hungarian language boost; `agent/tts/make_hu_voice.py`) and about 100 word clips each in German, Spanish, French and Italian (`agent/tts/lang_packs.py`); a native speaker can replace any clip with a recording under the same name |
| Speaking | `WbwVoiceActivity.ts`, an on-device voice-activity detector, is written but no microphone input is wired in this build; **Said it (demo)** stands in. No speech is sent anywhere |
| Tests | LEAF integration tests that drive the real SIK interactions in the preview |

### How the code is organised

Everything lives in `Assets/Scripts/`. Each file starts with a header saying what it owns and what it must
not do.

| Area | Files |
|---|---|
| Orchestration | `WbwMain.ts` (start-up, arrival, the palm menu and the full menu, mode switching), `WbwSession.ts` (mode, visit, saved words) |
| Vocabulary | `WbwVocabStore.ts` (saved words and their history, per language pair, versioned storage and migration, isolated test and demo profiles), `WbwReviewModel.ts` (review schedule, which words a round uses) |
| Modes | `WbwLearnController.ts`, `WbwOrderController.ts` (Use it live: the help), `WbwPracticeController.ts` |
| Asking | `WbwAskModel.ts` ("How do I ask?", the replies), `WbwDemoBarista.ts` (the scripted stand-in barista, separate from the help) |
| Pointing | `WbwPointing.ts` (the single hover arbiter, pointer reach), `WbwNameLabelUI.ts` (labels beside objects) |
| Sentences | `WbwPhraseHelperModel.ts` (the demo language's grammar, e.g. Hungarian *uborka → uborkát*, "és", "nélkül"), `WbwPhraseHelperUI.ts`, `WbwPhraseChoicesUI.ts` |
| Views | `WbwWordCardUI.ts`, `WbwWordListUI.ts`, `WbwLanguagesUI.ts`, `WbwPalmMenuUI.ts` (the small menu in the palm), `WbwPracticeBoardUI.ts`, `WbwHudUI.ts`, `WbwModeMenuUI.ts`, `WbwSuggestionUI.ts`, `WbwSpeakPromptUI.ts`, `WbwServerCaptionUI.ts`, `WbwSharedUI.ts` (type scale, panels, buttons) |
| Hands | `WbwRaiseHand.ts` (an open palm held up and looked at), `WbwSystemMenu.ts` (registration with the system palm menu) |
| Content | `WbwVocab.ts` (words, phrases, server lines, tables), `WbwAudioBank.ts` / `WbwAudioController.ts` |
| The café | `WbwCafeBuilder.ts`, `WbwServerCharacter.ts`, `WbwHumanRig.ts`, `WbwDiner.ts`, `WbwDoor.ts`, `WbwSignageUI.ts` |

## Run it

1. Install **Lens Studio 5.25.1** or newer (the project was moved to 5.25.1 on 4 Dec; 5.23 opened it before).
2. Clone this repository and open `Word_by_Word_SPECS_Hackhaton.esproj`.
3. In the Preview panel, choose the **Spectacles** device (Lens Studio's name for Specs). For a clean view, pick the
   `PreviewStudio/Plain Studio` backdrop (a black studio, so only the Lens is drawn).
4. Walk forward with the preview controls (WASD and the mouse); there is nothing to start. Hover to point,
   click to pinch. Click the **DEMO · Menu** card (or press **M**) for the palm menu.
5. To try it on Specs, pair your glasses in Lens Studio and send the Lens to the device. On glasses the
   whole stand-in café appears as a full-size virtual walk-through, so you need room: about 7.6 m in front
   of you to start outside, or untick **Start outside** on the café builder to start at the counter. It has
   been tested in the Lens Studio preview only.

### Tests

Open the **LEAF** panel in Lens Studio and run a scenario. Each one matches a done criterion in the design
brief. Lens Studio 5.25.1 does not come with the LEAF panel; without it, set **Run at start** on the
`LeafIndex` component (on the `LeafIndex` object) to a scenario's name: the preview restarts and runs it,
and the result is in the Logger. Clear the field again before saving. It only runs in the editor. Every scenario works in its own vocabulary profile (`test`, or `demo` for the demo run), so tests
never read or change your own saved words.

| Scenario | Checks |
|---|---|
| `DC1_ModeMenu` | menu, mode switching, saved words kept, the step-by-step saved-words viewer, Languages |
| `DC2_Learn` | brackets, silent hover labels, word card, listen, save |
| `DC3_CoffeeOnly` | a coffee-only order: How do I ask? for a latte, help after a pause, reading table numbers without choosing, Sit here, no sandwich questions |
| `DC4_RepeatAndChange` | sound off; the subtitle shows his words and their meaning with nothing to press; Without it on a filling; changing an espresso to a hot chocolate; Learn mid-conversation and back; takeaway with no table question |
| `DC5_Practice` | Practice at a table: four pairs, calm wrong pairs, "4 words reviewed.", reviews recorded |
| `DC6_Entrance` | arrival outside with nothing to start; at the door nothing shows and nothing is asked; NYITVA / ZÁRVA |
| `DC7_OutsideWords` | street and park words outside, pointer reach |
| `DC8_SaveForRestart` then `DC9_SavedAfterRestart` | a saved word survives the Lens restarting with its history; one-word review; Mixed review with one new and one earlier word; a paused round comes back unchanged |
| `DC10_MixedReview` | Mixed review two + two, a mistake and a match recorded, a pool change waits for the next round, close and reopen keeps the round, Earlier saved words only, review timing with a test clock |
| `DC11_SmallCollections` | no words, earlier words only, an empty pool with its "Practise … words" action, one word |
| `DC12_AnyOrder` | with the real mouse ray and no mode: pointing outside and inside in any order, no street word inside, nearly everything in sight names itself, Practice without ordering, ordering left and come back to, no offer while the palm menu is up |
| `DC13_PalmMenu` | the palm menu: up and down, Menu, looking up, Sound, the language, Home, nothing pressed through the hand, one thing open at a time, and the same with the mouse's own ray |
| `DEMO_Prepare` then `DEMO_Video` | not tests: the earlier visit for the demo, then the demo video's shot list played hands-free (see below) |
| `SHOTS_*` | scripted camera tours used for the screenshots |

### Recording the demo

The demo shows one ordinary visit in under three minutes: discover two words at the counter, get help using
them, choose where to sit, practise while waiting, then look through the saved words and switch language.

1. Run **`DEMO_Prepare`** from the LEAF panel. It is the earlier visit: in a separate `demo` profile it
   saves the pretzel and the savoury scone through the real word card. Your own saved words are not touched.
2. Run **`DEMO_Video`** right after it, alone, with the Preview large, the mouse off the Preview and the
   Preview mic off. LEAF restarts the Lens first, so this is a later visit and the two words are
   genuinely earlier saved words.
3. The run (2 minutes 56 seconds), timed for the voice-over: across the
   road, the car's and the bus stop's labels; in at the door; a slow look along the glass case at each
   pastry's label; the palm menu with the language pair; the cocoa roll heard and saved; the sandwich heard and
   How do I ask?; the order with the barista (the app speaks: ham, cheese and tomato in one phrase, takeaway,
   "Jó étvágyat!"); at table 8, Practice with all three words and the saved words by date, by category (Park)
   and A to Z; a quiet view of the café to close.
4. It hides the test tool's own overlay and prints `DEMO beat <name> at <seconds>` for each part, an
   `AUDIO <clip> start …` line for every sound the Lens plays, and `QUIET <name> …` for each gap left for a
   voice-over. To record again, run `DEMO_Prepare` again first (the run saves two words in the demo profile).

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
  ([`devpost/timeline/`](devpost/timeline/) shows them as a visual timeline, also as a
  [web page](https://czutorszonja.github.io/Word_by_Word_SPECS_Hackathon/devpost/timeline/)).
- [`devpost/audio-recording-list.md`](devpost/audio-recording-list.md): every voice clip and its file name.
- [`devpost/acceptance-checks.md`](devpost/acceptance-checks.md): the acceptance checks, what does
  each one and how far it has been verified (latest run: 4 Dec, Lens Studio 5.25.1, all pass).

## Credits and licences

- People: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars and motion clips
  (MIT).
- Chalk lettering: [Kalam](https://fonts.google.com/specimen/Kalam) (SIL Open Font License 1.1).
- Icons on buttons and controls: [Google Material Symbols](https://fonts.google.com/icons) (Apache 2.0).
- Word pictures: the project's own flat-cartoon illustrations, drawn by our own scripts
  (`agent/staging/draw_illustrations*.py`).
- The outside street's models and textures, and the picture of the preview's DEMO hand, were generated
  with Lens Studio's built-in generators; the lawn, sky and shop signs were drawn by our own scripts.
- Voices: Hungarian, Telnyx Ultra voice clones of the maker and her brother (Szonja for the learner, Levente for
  the barista), generated and swapped in by her personal AI assistant Sonnia on 5 Dec, replacing robotic-sounding clips;
  German, Spanish, French and Italian, Microsoft neural voices (via edge-tts). All are pre-made clips.

Details are in [`licenses/README.md`](licenses/README.md).
