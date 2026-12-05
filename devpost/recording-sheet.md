# Recording sheet: the demo video

One page for recording day. The video must be under 3 minutes. The run **is** the whole video: it opens
across the road from the café for your opening lines and ends on a quiet view of the café for your
closing lines. It takes **2 min 49 s** (169.4 s on 5 Dec; takes vary by a second or two, and a slow PC can
add a few seconds).
The voice-over is in **[voiceover-script.md](voiceover-script.md)**: what to say, and when (the times
are next to each section).

The video has three parts:

- **A (0:00 to 1:15):** you talk; the app is silent except two short pauses (0:51 and 0:58).
- **B (1:15 to 1:48):** the order. Only the app speaks; you are silent.
- **C (1:48 to 2:49):** you talk; the app's sound is **muted in your editor**.

## Before you start

1. **Restart Lens Studio** so it starts fresh (it gets slow after a long day). Keep the laptop plugged in.
   Don't minimise Lens Studio or lock the PC while it runs: the preview stops when you do.
2. Close other heavy apps (Blender, games, many browser tabs).
3. **Preview panel:** device **Spectacles**, backdrop **`PreviewStudio/Plain Studio`** (black). Lens Studio
   sometimes switches back to "Plane" after a restart, so check it right before recording.
4. Make the Preview panel big (maximise or undock it). Move the mouse off the Preview and leave it there:
   the run is hands-free, and a mouse over the Preview draws a pointer ray.
5. Preview microphone **off**. Computer sound **on**: record the app's sound, so part B has the voices.
   (Parts A and C are muted or talked over in the edit.)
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
4. Stop the recorder after the view of the café (about 2:49). When it finishes, the Lens jumps back to the
   street: trim that off.
5. **Clear Run at start** (empty) before you save the project.

**Another take:** run `DEMO_Prepare` again first (it resets the demo profile to the earlier visit), then
`DEMO_Video`.

## What happens when (5 Dec run)

The Logger prints `DEMO beat <name> at <s>` at each beat, `QUIET <pitch section> at …` for each stretch
left for your lines, `GAP <name> at …` for a short pause while the app says something, and
`AUDIO <clip> start …` for every sound the Lens plays. Times are from the start of `DEMO_Video`.

| Time | Part | Pitch | On screen |
|---|---|---|---|
| 0:00 | A | 1 | Across the road from the café, facing it; a few steps to the kerb |
| 0:13 | A | 2 | Over the road: the car's label (*autó*, 0:17), then the bus stop's (*megálló*, 0:24) |
| 0:28 | A | 3 | On the café's pavement: the bicycle (*bicikli*, 0:29), then the sign on the door (*nyitva*, 0:33) |
| 0:37 | A | 4 | To the door: the pin *Kifli Kávézó · café* and "Ordering?", closed with ✕; in, to the pastry case |
| 0:46 | A | 5 | Two pastry labels; the sandwich's card opens and says **"szendvics"** (pause, 0:51); Save |
| 0:56 | A | 6-8 | **How do I ask?**: *Egy szendvicset kérek.*, tapped and heard (pause, 0:58); up to the counter, two labels; turning to the barista (about 1:13) |
| 1:15 | B | – | He greets: *Jó napot! Mit kér?* (1:16), under his face with its meaning; the sandwich is said |
| 1:20 | B | – | *Mit kér bele?*; the ham, the cheese and the tomato are pointed at, each says its word (1:23 to 1:28); the phrase grows to *Kérek sonkát, sajtot és paradicsomot a szendvicsembe.*, heard at 1:30 |
| 1:36 | B | – | *Itt fogyasztja vagy elvitelre?*; after a pause *Itt eszem.* is offered, **Takeaway instead** gives *Elvitelre, kérem.* (1:43); *Jó étvágyat!* (1:46), no table question |
| 1:48 | C | 9 | Back from the counter, seated at table 8 |
| 1:59 | C | 10 | The hand, Menu → Practice: Mixed review (today's sandwich, the earlier pretzel and scone); two pairs matched; the board closed |
| 2:13 | C | 10 | Words saved → By date added (this week) → By category → Café → A to Z |
| 2:28 | C | 11-12 | A slow, quiet view across the café |
| 2:49 | – | – | End |

## Editing

1. **Lay the voice-over over the recording** using the times above (or the `QUIET` lines in the Logger).
   Each quiet stretch is timed for its lines at a calm 150 words a minute.
2. **Part A (0:00 to 1:15):** keep the app's sound. It is silent apart from a few soft clicks (0:39, 0:51,
   0:53) and the two pauses: "szendvics" at 0:51 (1.4 s) and "Egy szendvicset kérek." at 0:58 (2 s).
   Leave a breath in your lines there, or lower the app's sound under your voice.
3. **Part B (1:15 to 1:48):** no voice-over. The app's voices carry it: the barista, each word, and the
   phrases.
4. **Part C (1:48 to 2:49): mute the app's sound** (cut or silence the recording's audio from 1:48 to the
   end). Practice says two words (about 2:05 and 2:07) and the menu clicks; the voice-over goes on top.
5. Trim the jump back to the street after 2:49. Keep the whole video under 3:00; if your take runs long,
   trim "Not a word." and the sentence "Each word comes back…" first.
6. Optional: a short fade in at 0:00 and out at the end.

## If something goes wrong

- **The preview freezes or stops halfway:** check Lens Studio isn't minimised and the PC didn't lock. Run
  `DEMO_Prepare` again, then `DEMO_Video`.
- **The view starts in the wrong place:** in the Preview, reset the camera, then start again from
  `DEMO_Prepare`.
- **A grey sky and a grid floor show:** the backdrop went back to "Plane". Pick `Plain Studio` again.
- **The take ran over 3:00** (a slow PC): shorten the stretches in `SEC` at the top of `DEMO_Video.ts`
  (the close, `s1112`, is 21 s; its lines need about 21 s at 150 words a minute, a little less if you
  speak faster).
- **The Logger says `ran … s over`:** that stretch's moves took longer than its lines; the run goes on, the
  later times shift by that much.
- **It fails with "demo profile not prepared":** `DEMO_Prepare` wasn't run just before it. Run it, then
  `DEMO_Video`.
