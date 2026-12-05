# Voice-over script: the demo video

A pitch, not a narration. It says who made Word by Word and why, who it is for and why it belongs on
glasses. The demo plays underneath and shows what the words mean; the voice-over never describes the
screen.

- **Shape:** three parts. **A:** Sonia talks while the demo shows the small features, with no app speech.
  **B:** the app speaks (the order at the counter) and Sonia is silent. **C:** Sonia talks again while
  the demo shows practice and the saved words; the app's sound is muted in the editor.
- **Length:** about 310 words at a calm 150 words a minute (about 2:05), plus about 30 s for the order:
  about **2:50** in all. The video must stay under 3:00. If it runs long, trim "Not a word." and the
  sentence "Each word comes back…" first.
- **Times: not set yet.** The run (`DEMO_Video`) is being rebuilt to fit this pitch; see
  "Prompt for the laptop session" below. Until then, `recording-sheet.md` still describes the 4 Dec run.
  Once the new run exists, its times go next to each section.

## The pitch

### Part A: Sonia talks (about 80 s, no app speech)

| # | On screen (planned) | Say |
|---|---|---|
| 1 | The street, a slow look around | "Hi, my name is Sonia, and this is Word by Word, my language-learning app for Snap Spectacles. When I moved from Hungary to London, I couldn't speak English. Not a word." |
| 2 | Pointing at the car, then the bus: their labels show | "So I learned the way children do. A child doesn't open a grammar book. A parent points: that's a car, that's a bus, that's a dog. The word comes with the thing, again and again, until it sticks." |
| 3 | One or two more street labels | "In London, I did the same. Everything I couldn't name, I looked up, standing right in front of it. And it stuck." |
| 4 | Walking to the café and in | "But most of us learn languages at a desk, or on a phone. Then we walk into a café, and the words aren't there." |
| 5 | At the counter: ingredient labels, the tomato's card, Listen (a short pause for the word), Save | "Here's how it works. Look at something, and its name appears on it, in the language you're learning. Hear it. Save it." |
| 6 | A slow look along the counter, a few labels | "It's for anyone learning a new language, and anyone visiting a country where they don't speak it." |
| 7 | (continues) | "And it belongs on glasses. On a phone you look down and lose the moment. Here your eyes stay up and your hands stay free." |
| 8 | Turning to the barista | "Let me order a sandwich." |

### Part B: the app speaks, Sonia is silent (about 30 s)

The barista greets ("Jó napot! Mit kér?"), the sandwich is ordered, "Mit kér bele?" is answered with ham,
cheese and tomato, "Elvitelre" (takeaway) is answered to "here or takeaway?", and he ends with
"Jó étvágyat!". His words show under his face with their meaning, and the phrase card shows what to say.

### Part C: Sonia talks, app muted (about 60 s)

| # | On screen (planned) | Say |
|---|---|---|
| 9 | Stepping back, sitting at a table | "It doesn't only teach. It's designed to show what's said to you, and what to say back. Help to get by today, and words to keep." |
| 10 | The palm menu, Practice: two pairs matched, the board closed; then Words saved by date, by category (Café), A to Z | "While I wait, there's a quick round of matching: today's words and their meanings, mixed with older ones. Here it's English to Hungarian. For now it starts from English, but it's built to work between any two languages. Each word comes back after a day, three days, a week and two weeks. And to find a word again, I can look by the day I saved it, by category, or A to Z." |
| 11 | A slow, quiet view across the café | "Today it runs in the Lens Studio preview: the café is 3D and the barista is scripted. Next, real glasses and a real microphone. Then the same subtitles could help people who are deaf or hard of hearing." |
| 12 | (continues) | "Word by Word. The way children learn, the way I learned English, now for any language, anywhere." |

## What each line stands on (so nothing is overclaimed)

- **1–3:** Sonia's own story, in her words: she moved from Hungary to London without English and learned
  by looking up the names of the things around her. The idea of vocabulary-first learning, the way
  children learn, is the design brief's (`design-brief.md`, top).
- **4, 7:** the brief's "Why it belongs on glasses": on a phone you look down, type or photograph the item
  and break the conversation; on glasses the word is on the thing and your eyes and hands stay free.
- **5:** every object in the café, on the street and in the park carries its word, attached in advance.
  This shows the interaction, not object recognition. On real glasses a camera and a model would have to
  find the objects; that is not built. Saved words are kept per language pair and survive closing the
  Lens (`DC8`, then `DC9`).
- **6:** who it is designed for. No user testing is claimed.
- **Part B:** the barista is scripted. There is no microphone and no speech recognition in this build:
  "Said it (demo)" stands in for him hearing you, and nothing you say is recorded or sent anywhere.
- **9:** "designed to": in this build his lines and their meaning are scripted. Showing what a real
  person says would need speech recognition, which is not built.
- **10:** Mixed review mixes this visit's words with earlier ones. A word answered right comes back after
  about 1, 3, 7 and 14 days, and a mistake makes it due again. This is a simple starting schedule, not a
  proven method, so don't say "learned" or "mastered". The saved words open By date added, By category
  or A to Z. The demo goes from English into five languages (Hungarian, German, Spanish, French,
  Italian), so "for now it starts from English" is true. The design is for any pair: the words, phrases
  and voices are content. Other starting languages are not built.
- **11:** everything was tested in the Lens Studio preview with automated LEAF scenarios, not yet on
  glasses. Subtitles for people who are deaf or hard of hearing are a possible future use, not a feature.

## Prompt for the laptop session

Send this to the local Claude Code session that can run Lens Studio:

```
I'm re-recording the demo video for Word by Word with a new voice-over pitch. Start from
the branch claude/vigilant-thompson-m7gj6u (PR #1), or from main if PR #1 is merged. Read
devpost/voiceover-script.md (the pitch, word for word), devpost/recording-sheet.md and the
top of README.md first. Then rebuild the DEMO_Video LEAF run (Assets/Tests/Leaf/DEMO_Video.ts,
prepared by DEMO_Prepare) so the picture matches what I'm saying. The video must be under
3:00; aim for the run to be about 2:50.

The run has three parts. In parts A and C I talk; the app must be silent there except where
noted (pointing already plays no sound). In part B only the app speaks.

PART A: I introduce myself and the idea (about 80 s, no app speech)
1. Street, about 35 s (pitch sections 1-3). Look around slowly, then point (hover only, no
   clicks) at the car (autó), then the bus (busz), then one or two more street things
   (villamos, bicikli, megálló), so their labels show roughly as I name them in section 2.
   Check that these objects exist and carry labels in the street scene; use the nearest
   ones if not.
2. To the café, about 10 s (section 4). Walk to the door and in. Skip the "Ordering?"
   offer, or show it for a moment and close it with ✕.
3. At the counter, about 12 s (section 5). Hover over two or three sandwich ingredients
   (paradicsom, sajt, sonka) so labels show, then open the tomato's card, press Listen
   (the one sound in part A, with a QUIET gap of about 2 s around it) and Save.
4. About 17 s (sections 6-8). Look slowly along the counter and the coffee station,
   hovering a few labels. The barista must not start talking during part A.

PART B: The order (about 30 s, I'm silent, the app's voices play)
5. The barista greets: "Jó napot! Mit kér?". Order a sandwich; he asks "Mit kér bele?";
   answer with ham, cheese and tomato (the multi-filling phrase "Kérek sonkát, sajtot és
   paradicsomot a szendvicsembe." if the phrase helper supports it, otherwise ham and
   cheese). Show his subtitle with its meaning and the phrase card as usual.
6. For "Itt fogyasztja vagy elvitelre?" answer "Elvitelre" so he ends with "Jó étvágyat!"
   and there is no table question. Don't change the barista's real behaviour; if a
   demo-only shortcut seems better, ask me first.

PART C: Keeping the words, and the close (about 60 s, I talk, I'll mute the app in my editor)
7. About 10 s (section 9): step back from the counter and sit at a table.
8. About 12 s (first half of section 10): the palm menu, then Practice, Mixed review
   (today's words plus DEMO_Prepare's earlier ones); match two pairs; close the board.
9. About 13 s (second half of section 10): Words saved, By date added, then By category,
   Café, then A to Z.
10. About 22 s (sections 11-12): a quiet, slow view across the café.

Then run DEMO_Prepare and DEMO_Video, fix any failures, and report the DEMO beat / AUDIO /
QUIET times. Put the new times next to each section in devpost/voiceover-script.md (keep
the pitch word for word and keep the honesty notes) and rewrite devpost/recording-sheet.md
for the new run, including the editing steps (mute the app in part C). Commit on a new
branch and open a PR against main; don't push to main.
```
