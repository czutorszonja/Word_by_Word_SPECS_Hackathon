# Voice-over script: the demo video

The pitch to record over `DEMO_Video`. It talks about the idea and what the app can do, including what the
picture alone can't show. It is fitted into the quiet gaps, so it never talks over the Lens's own voices (the
words, the barista, your answers) or over a sentence that has just appeared to be read.

- **Length:** the run is about **2:40** (159.9 s on 5 Dec, with the new voices and slower head turns; a slow PC can add up to about
  15 s). The video stays under 3:00.
- **How to place each line:** start it on its **cue** (something you hear or see). The times are from the
  5 Dec run with the new voices and shift by a second or two between takes. The Logger prints `DEMO beat …`, `AUDIO …`
  and `QUIET …` lines with the exact times of your take, if you want to line it up precisely.
- **Pace:** calm, about 150 words a minute. Every line fits its gap at that pace with a little room to spare.
- **"Lens" in the table:** what the app itself says in that moment. Stay silent there.

| # | Time | Cue | Say |
|---|---|---|---|
| 1 | 0:00 | the street, before anything happens | "This is Word by Word, for Snap Spectacles. Learn a language where you actually use it." |
| | 0:07 | **Lens:** *megálló* (the tram stop) | — |
| 2 | 0:09 | right after *megálló* | "Point at anything, and its word appears right on it, and you can hear it." |
| 3 | 0:14 | the pin and "Ordering?" appear | "Arriving at a café, it offers help once. Nothing starts by itself." |
| 4 | 0:19 | walking in through the door | "This café is a 3D stand-in for the preview. On glasses, it's the real place." |
| | 0:28 | **Lens:** *sonka* (ham) | — |
| 5 | 0:29 | right after *sonka* | "About two hundred and forty things here have a word. The other guests never do." |
| | 0:36 | **Lens:** *olívabogyó* (olives) | — |
| 6 | 0:38 | right after *olívabogyó* | "Saved. And 'How do I ask?' gives me one correct sentence for exactly this thing." |
| | 0:45 | **Lens:** *tejeskávé* (latte) | — |
| 7 | 0:47 | right after *tejeskávé* | "I look at the latte, and the sentence follows." |
| | 0:52 | **Lens:** barista: *Jó napot! Mit kér?* | — |
| 8 | 0:55 | right after his greeting | "I just read him. My eyes stay up." |
| | 0:58 | **Lens:** your answer *Egy tejeskávét kérek.*, then his *Itt fogyasztja vagy elvitelre?* | — |
| 9 | 1:05 | right after his question (the pause) | "If I hesitate, help appears." |
| | 1:08 | **Lens:** *Itt eszem.*, then *Hányas asztalnál ül?* | — |
| 10 | 1:13 | turning to the tables | "Looking at a table reads its number…" |
| | 1:17 | **Lens:** *nyolc* | — |
| 11 | 1:19 | right after *nyolc* | "…and I choose where I sit." |
| | 1:24 | **Lens:** *A nyolcas asztalnál ülök.*, then *Jó étvágyat!* | — |
| 12 | 1:30 | walking to table 8 | "On glasses I'd simply speak. In this preview a small 'Said it' card stands in, and nothing I say is recorded." |
| 13 | 1:40 | the hand comes up | "My menu lives in my palm." |
| 14 | 1:43 | the practice board appears | "While I wait, today's words, mixed with earlier ones." |
| | 1:46 | **Lens:** *sonka* and *olívabogyó*, in either order (each Hungarian card says its word when tapped) | — |
| 15 | 1:51 | the board closes | "The coffee's here, so I just close it." |
| 16 | 1:57 | the saved words open | "Everything I save stays: newest first, oldest first, or by where I met it." |
| 17 | 2:03 | the café words show | "Each word keeps its own history, and comes back for review after one, three, seven and fourteen days." |
| 18 | 2:10 | the hand comes up again | "And it isn't a Hungarian app: five languages, each with its own voice. Switch, and every word changes with you." |
| | 2:21 | **Lens:** *la tasse* (French) | — |
| 19 | 2:26 | the view of the café | "Built and tested in the Lens Studio preview. Next come real glasses and a real microphone. Word by Word: learn a word where you need it, use it straight away, and keep it." |
| | 2:40 | the run ends (the Lens jumps back to the street: cut there) | — |

## What each line stands on (so nothing is overclaimed)

- **2, 5:** every object in the café, on the street and in the park carries its word (about 240 things,
  about 100 words). The other guests are deliberately never labelled. The words are attached in advance:
  this shows the interaction, not object recognition.
- **3, 4:** the pin and the one offer are real behaviour. The location is simulated in the demo, and the
  café, the barista and the guests stand in for real life.
- **6:** saved words are kept per language pair and survive closing the Lens (tested: `DC8`, then `DC9`).
- **8, 9:** his words and their meaning show under his face, and a reply appears only after a 2-second pause.
- **12:** there is no microphone and no speech recognition in this build. "Said it (demo)" stands in.
  Nothing you say is recorded or sent anywhere.
- **13:** on Specs the menu lives in the palm. Here a drawn "DEMO" hand stands in, not yet tried on glasses.
- **14, 17:** Mixed review mixes this visit's words with earlier ones. A word answered right comes back
  after about 1, 3, 7 and 14 days, and a mistake makes it due again. This is a simple starting schedule, not
  a proven method, so don't say "learned" or "mastered".
- **18:** labels, word cards and voices come in Hungarian, German, Spanish, French and Italian. The
  conversation at this café stays in Hungarian (the languages panel says so).
- **19:** everything was tested in the Lens Studio preview with automated LEAF scenarios, not yet on glasses.

## If you re-record the voices

The Lens's own clips are timed by the app, not by this table. If the new voice recordings are longer or
shorter, the cues stay the same, and the times move a little: run `DEMO_Prepare`, then `DEMO_Video`, and
read the `AUDIO` lines in the Logger.
