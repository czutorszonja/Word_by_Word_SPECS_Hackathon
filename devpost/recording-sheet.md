# Recording sheet: the demo video

One page for recording day. The video must be under 3 minutes. The run **is** the whole video: it opens
with a quiet look along the street for your opening line and ends on a quiet view of the café for your
closing line. It takes about **2 min 40 s** (159.9 s with the new voices and the slower head turns on 5 Dec; takes vary by a few seconds,
and a slow PC can add up to about 15 s).
The voice-over is in **[voiceover-script.md](voiceover-script.md)**: what to say, and on which cue.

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
7. Show it is Lens Studio: the judges of an earlier project doubted a preview recording was really Lens
   Studio. Either record the whole Lens Studio window, or keep about 2 s of the full window at the start
   before cutting to the Preview.

## The run

Lens Studio 5.25.1 has no LEAF panel, so the demo is started from the `LeafIndex` object:

1. In the Scene Hierarchy, select **LeafIndex**. In the Inspector, type **`DEMO_Prepare`** into
   **Run at start** and press Enter. The preview restarts and runs it (about 10 s). The Logger shows
   `PASSED: DEMO_Prepare`. This is the "earlier visit": it saves the pretzel and the savoury scone in the
   separate demo profile. Your own saved words are not touched.
2. **Start the recorder.**
3. Type **`DEMO_Video`** into **Run at start** and press Enter. The preview restarts and the demo plays
   by itself. The Logger shows `DEMO done in … s` and `PASSED: DEMO_Video` at the end.
4. Stop the recorder after the view of the café (about 2:40). When it finishes, the Lens jumps back to the
   street: trim that off.
5. **Clear Run at start** (empty) before you save the project.

**Another take:** run `DEMO_Prepare` again first (each run saves two words in the demo profile), then
`DEMO_Video`.

## What happens when (5 Dec run, new voices)

The Logger prints `DEMO beat <name> at <s>` at each beat, `AUDIO <clip> start …` for every sound the Lens
plays and `QUIET <name> at …` for each pause left for you. Times are from the start of `DEMO_Video` and
can shift by a second or two.

| Time | Beat | On screen |
|---|---|---|
| 0:00 | outside | A quiet look along the street (your opening line), then the tram stop: *megálló · stop*, heard |
| 0:14 | offer | The pin *Kifli Kávézó · café* and "Ordering?" (closed with ✕); in through the door to the counter |
| 0:25 | discover | The ham and the olives: labels first, then each card opened, heard and saved |
| 0:40 | use | **How do I ask?** on the olives, then on the latte: the phrase changes to *Egy tejeskávét kérek.* |
| 0:50 | order | His greeting as a subtitle under his face with its meaning under it, nothing to press; your answer is heard, then said; "here or takeaway?" gets help only after a pause |
| 1:10 | table | Table 8's number is read (*8 = nyolc*), **Sit here**; the reply *A nyolcas asztalnál ülök.*; *Jó étvágyat!* |
| 1:30 | practice | At table 8 the hand comes up with its small menu; Menu → Practice: Mixed review (today's two words and two from the earlier visit); the two new words matched |
| 1:51 | arrives | The order arrives: the board is simply closed |
| 1:54 | words | Words saved → By date added → last 7 days, newest first, then oldest first → By category → Café |
| 2:10 | languages | The hand: Home, then the language: the five languages; French; the cup on the shelf answers *la tasse · cup* and is heard in French |
| 2:24 | close | A quiet view across the café to the counter (your closing line) |
| 2:40 | end | — |

The conversation has both voices: before each "Said it" the phrase card is tapped, so your answer is heard.
There is no "Repeat?" button any more (4 Dec): you read what he said and what it means, as in real life.

## If something goes wrong

- **The preview freezes or stops halfway:** check Lens Studio isn't minimised and the PC didn't lock. Run
  `DEMO_Prepare` again, then `DEMO_Video`.
- **The view starts in the wrong place:** in the Preview, reset the camera, then start again from
  `DEMO_Prepare`.
- **A grey sky and a grid floor show:** the backdrop went back to "Plane". Pick `Plain Studio` again.
- **The take ran over 3:00** (a slow PC): shorten the quiet view at the end (`CLOSING_SEC` in `DEMO_Video.ts`, now 13.5 s); the closing line
  needs about 12.5 s.
- **It fails with "demo profile not prepared":** `DEMO_Prepare` wasn't run just before it. Run it, then
  `DEMO_Video`.
