# Voice-over script: the demo video

A pitch, not a narration. It says who made Word by Word and why, who it is for and why it belongs on
glasses. The demo plays underneath and shows what the words mean; the voice-over never describes the
screen.

- **Shape:** three parts. **A:** Sonia talks while the demo shows the small features, with no app speech.
  **B:** the app speaks (the order at the counter) and Sonia is silent. **C:** Sonia talks again while
  the demo shows practice and the saved words; the app's sound is muted in the editor.
- **Length:** Sonia's own pitch (5 Dec), lightly trimmed to fit: about 335 words at a natural 155 words a
  minute (about 2:10), plus about 33 s for the order. The run takes **2:50** (170.2 s); the last line ends
  about 6 s later, so hold the final frame about 6 s. The video stays under 3:00. If it runs long, drop
  "so I can show the idea" first.
- **Times:** from the start of `DEMO_Video` (5 Dec run). Takes can shift by a second or two. The same
  sheet as a page to read while recording: [`recording-guide.html`](recording-guide.html). How to record
  and edit: `recording-sheet.md`.
- **Two short sounds in part A:** at 0:53 the card says "szendvics" (1.4 s) and at 1:00 the phrase
  "Egy szendvicset kérek." plays (2 s). Leave a breath there, or talk over them quietly.

## The pitch

### Part A: Sonia talks (0:00 to 1:18)

| Time | On screen | Say |
|---|---|---|
| 0:00 | Across the road from the café; the car's label at 0:07, the bus stop's at 0:11 | "Hi, my name is Sonia, and this is Word by Word, my language learning app for Snap Spectacles. When I moved from Hungary to London, I couldn't speak English. So I learned the way children do." |
| 0:13 | Over to the café and in at the door (0:21); the pin "Kifli Kávézó · café" shows by itself | "A child doesn't open a grammar book. A parent points at something and says its name. The child copies them. Again and again, and eventually they know: that thing is called that." |
| 0:26 | Inside, along the glass case: the pastries' labels one by one | "In London, I did the same. Everything I couldn't name, I looked up, right there in front of it. And if I was lucky, someone nice would say it for me a few times, until it finally stuck." |
| 0:41 | The bread, then the sandwich's label (about 0:48) | "But most of us learn languages at a desk, from a book, or on a phone. Then we step up to a real person in a real café, and the words are just… gone." |
| 0:53 | The sandwich's card says "szendvics" (**sound**, 1.4 s); Save (0:56); How do I ask? (0:58); the phrase plays at 1:00 (**sound**, 2 s) | "That's what I'm trying to change with this app. Here's how it works. Look at something, and its name appears right on it, in the language you're learning. Tap it, and you can hear how it's pronounced, and save it to your dictionary." |
| 1:10 | Up to the counter | "It's for anyone learning a new language, or anyone visiting a country where they speak a different language." |
| 1:16 | Turning to the barista | "Let me order a sandwich." |

### Part B: the app speaks, Sonia is silent (1:18 to 1:51)

The barista greets ("Jó napot! Mit kér?", 1:19) and the sandwich is said; "Mit kér bele?" (1:23) is
answered with ham, cheese and tomato, each pointed at and saying its word (1:26 to 1:31), and the one phrase
grows into "Kérek sonkát, sajtot és paradicsomot a szendvicsembe." (heard at 1:33, 6.3 s). "Itt fogyasztja
vagy elvitelre?" (1:39) is answered "Elvitelre, kérem." (1:46), and he ends with "Jó étvágyat!" (1:49).
His words show under his face with their meaning, and the phrase card shows what to say.

### Part C: Sonia talks, app muted (1:51 to 2:50, last line to about 2:56)

| Time | On screen | Say |
|---|---|---|
| 1:52 | Back from the counter, sitting down at table 8 | "It doesn't just teach. It's designed to show you what's said to you, and what to say back." |
| 2:00 | The menu, Practice: Mixed review, two pairs matched; from 2:14 Words saved by date, by category, A to Z | "While I wait, there's a quick round of matching: today's words and their meanings, mixed with words I saved before. Here it's English to Hungarian. For now it starts from English, but it's built to work between any two languages. And I can find my saved words by date, by category, or A to Z." |
| 2:27 | A slow, quiet look across the café | "This is the Lens Studio preview. The café is 3D and the barista is scripted, so I can show the idea. On real glasses, the café and the people would be real, and the same help would work in any real place. The subtitles could even help people who are deaf or hard of hearing." |
| 2:48 | Still the café; the run ends at 2:50, hold the last frame | "That's Word by Word. Just a small thing for learning words where you actually need them. Thank you for watching." |

## What each line stands on (so nothing is overclaimed)

- **1–3:** Sonia's own story, in her words: she moved from Hungary to London without English and learned
  by looking up the names of the things around her. The idea of vocabulary-first learning, the way
  children learn, is the design brief's (`design-brief.md`, top). On screen the street has a car and a bus
  stop (the stop stands in for a bus; there is no bus or tram).
- **4:** the brief's "Why it belongs on glasses": on a phone you look down, type or photograph the item
  and break the conversation; on glasses the word is on the thing and your eyes and hands stay free.
- **5:** every object in the café, on the street and in the park carries its word, attached in advance.
  This shows the interaction, not object recognition. On real glasses a camera and a model would have to
  find the objects; that is not built. Saved words are kept per language pair and survive closing the
  Lens (`DC8`, then `DC9`).
- **6:** who it is designed for. No user testing is claimed.
- **Part B:** the barista is scripted. There is no microphone and no speech recognition in this build:
  "Said it (demo)" stands in for him hearing you, and nothing you say is recorded or sent anywhere.
  The three fillings join into one sentence because asking for a second and a third filling while he
  waits for "Mit kér bele?" adds them to the phrase (5 Dec, up to four); the voice is the recorded
  pieces played one after another.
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

Done on 5 Dec: the times above come from the rebuilt run. Two changes Sonia asked for along the way: the
street opens across the road from the café with no look-around, and inside, the sandwich (not the tomato)
is the word heard, saved and asked about before the order. The prompt, as sent:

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
