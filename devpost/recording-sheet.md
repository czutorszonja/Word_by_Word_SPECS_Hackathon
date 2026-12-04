# Recording sheet: the demo video

One page for recording day. The video must be under 3 minutes. The run itself takes about 2 minutes
(124.5 s on 4 Dec), which leaves about 25 s for an intro and 15 s for a close.

## Before you start

1. **Restart Lens Studio** so it starts fresh (it gets slow after a long day). Keep the laptop plugged in.
   Don't minimise Lens Studio or lock the PC while it runs: the preview stops when you do.
2. Close other heavy apps (Blender, games, many browser tabs).
3. **Preview panel:** device **Spectacles**, backdrop **`PreviewStudio/Plain Studio`** (black). Lens Studio
   sometimes switches back to "Plane" after a restart, so check it right before recording.
4. Make the Preview panel big (maximise or undock it). Move the mouse off the Preview and leave it there:
   the run is hands-free, and a mouse over the Preview draws a pointer ray.
5. Preview microphone **off**. Computer sound **on**: the words and the barista are heard, and that is
   part of the demo.
6. Recorder: anything that records the Preview with the computer's sound, e.g. OBS (window capture of
   Lens Studio, cropped to the Preview), or Xbox Game Bar (**Win+Alt+R** records the active window with
   its sound).

## The run

Lens Studio 5.25.1 has no LEAF panel, so the demo is started from the `LeafIndex` object:

1. In the Scene Hierarchy, select **LeafIndex**. In the Inspector, type **`DEMO_Prepare`** into
   **Run at start** and press Enter. The preview restarts and runs it (about 10 s). The Logger shows
   `PASSED: DEMO_Prepare`. This is the "earlier visit": it saves the pretzel and the savoury scone in the
   separate demo profile. Your own saved words are not touched.
2. **Start the recorder.**
3. Type **`DEMO_Video`** into **Run at start** and press Enter. The preview restarts and the demo plays
   by itself. The Logger shows `DEMO done in … s` and `PASSED: DEMO_Video` at the end.
4. Stop the recorder a couple of seconds after the last pair. (When it finishes, the Lens resets to the
   street: trim that off.)
5. **Clear Run at start** (empty) before you save the project.

**Another take:** run `DEMO_Prepare` again first (each run saves two words in the demo profile), then
`DEMO_Video`.

## What happens when (from the 4 Dec run)

The Logger prints `DEMO beat <name> at <s>` at each beat, so the voice-over can be lined up afterwards.
Times are from the start of `DEMO_Video`; they can shift by a second or two.

| Time | Beat | On screen | Suggested voice-over |
|---|---|---|---|
| 0:00 | outside | The street. The tram stop is pointed at: *megálló · stop*, and the word is heard | "Outside, I point at the tram stop: megálló." |
| 0:12 | offer | A few steps on: the pin *Kifli Kávézó · café*, then "Ordering?" (closed with ✕). In through the door | "Near the café, the glasses offer help with ordering. I don't need it yet." |
| 0:24 | discover | At the counter: the ham and the olives are pointed at (their labels show), each card opened, heard and saved | "At the counter, everything I point at has its word. Ham: sonka. Olives: olívabogyó. I save both." |
| 0:37 | use | **How do I ask?** on the olives, then on the latte: the phrase changes to *Egy tejeskávét kérek.* | "How do I ask? gives me the sentence I need. When I look at the latte, it changes." |
| 0:47 | order | The barista's greeting as a subtitle, the latte phrase under it; **Repeat?**; "here or takeaway?" gets help only after a pause | "The barista greets me. His words appear under him, my answer is ready below, and I can ask him to repeat." |
| 1:08 | table | Table 4's number is read (*4 = négy*), then table 8's; **Sit here** on 8; the reply *A nyolcas asztalnál ülök.*; *Jó étvágyat!* | "He asks for my table number. I look at the tables: eight is nyolc." |
| 1:27 | practice | At table 8 the hand comes up with its small menu; Menu → Practice, Mixed review: the two new words and two from the earlier visit; two pairs matched | "While I wait, Practice mixes the two words I just saved with two from an earlier visit." |
| 1:47 | pause | The order arrives: the board is closed, then reopened with the same round | "My order arrives, so I close it. The same round is waiting when I come back." |
| 1:55 | finish | The last two pairs, then Done | "Four words reviewed while my coffee arrives." |
| 2:05 | end | — | — |

## Intro (about 25 s, before the run)

> This is Word by Word, a Lens for Snap Spectacles that teaches you a language where you use it. You see
> the word on the real thing in front of you, hear it, save it, and use it in a sentence straight away.
> On real glasses the café, the barista and the other guests would be real life. Here a 3D café stands in,
> so it can be shown in Lens Studio's preview. The demo is in Hungarian, the voices are generated, and no
> microphone is connected yet: a small "Said it" card stands in for speaking.

## Close (about 15 s, after the run)

> Word by Word works in five languages and wherever you are: the café is one example. Learn a word where
> you need it, use it straight away, and keep it.

Intro + run + close ≈ 25 + 125 + 15 s = **about 2 min 45 s**.

## If something goes wrong

- **The preview freezes or stops halfway:** check Lens Studio isn't minimised and the PC didn't lock. Run
  `DEMO_Prepare` again, then `DEMO_Video`.
- **The view starts in the wrong place:** in the Preview, reset the camera, then start again from
  `DEMO_Prepare`.
- **A grey sky and a grid floor show:** the backdrop went back to "Plane". Pick `Plain Studio` again.
- **It fails with "demo profile not prepared":** `DEMO_Prepare` wasn't run just before it. Run it, then
  `DEMO_Video`.
