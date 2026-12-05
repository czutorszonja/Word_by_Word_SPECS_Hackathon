# Recording sheet: the demo video

One page for recording day. The video must be under 3 minutes. The run **is** the whole video: it opens
across the road from the café for your opening lines and ends on a quiet view of the café for your
closing lines. It takes **2 min 56 s** (176.0 s on 5 Dec; takes vary by a second or two, and a slow PC can
add a few seconds). Your closing line ends with it.
The voice-over is in **[voiceover-script.md](voiceover-script.md)**: what to say, and when (the times
are next to each line). The same lines as a page to read while recording: the "Word by Word Pitch" artifact
(`recording-guide.html`).

The video has three parts:

- **A (0:00 to 1:32):** you talk; the app is silent except three short sounds (1:09, 1:20 and 1:23).
- **B (1:32 to 2:05):** the order. Only the app speaks; you are silent.
- **C (2:05 to 2:56):** you talk; the app's sound is **muted in your editor**.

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
4. Stop the recorder after the view of the café (about 2:56). When it finishes, the Lens jumps back to the
   street: trim that off.
5. **Clear Run at start** (empty) before you save the project.

**Another take:** run `DEMO_Prepare` again first (it resets the demo profile to the earlier visit), then
`DEMO_Video`.

## What happens when (5 Dec run)

The Logger prints `DEMO beat <name> at <s>` at each beat, `QUIET <stretch> at …` for each stretch left for
your lines, `GAP <name> at …` for a short sound from the app, and `AUDIO <clip> start …` for every sound the
Lens plays. Times are from the start of `DEMO_Video`.

| Time | Part | On screen |
|---|---|---|
| 0:00 | A | Across the road from the café; the car's label (*autó*, 0:06), then the bus stop's (*megálló*, 0:10) |
| 0:16 | A | In at the door (nothing shows, nothing is asked) |
| 0:22 | A | A slow look along the glass case: each pastry's label, then the bread's |
| 0:57 | A | The palm menu with the language (Home, Hungarian, Sound, Menu), until about 1:06 |
| 1:07 | A | The cocoa roll: its card says **"kakaós csiga"** (1:09), Save |
| 1:18 | A | The sandwich: its card says **"szendvics"** (1:20), **How do I ask?**: *Egy szendvicset kérek.* plays (1:23) |
| 1:27 | A | Up to the counter; turning to the barista |
| 1:32 | B | He greets: *Jó napot! Mit kér?* (1:34); the sandwich is said |
| 1:38 | B | *Mit kér bele?*; ham, cheese and tomato each say their word (1:40 to 1:46); the phrase *Kérek sonkát, sajtot és paradicsomot a szendvicsembe.* (1:47) |
| 1:54 | B | *Itt fogyasztja vagy elvitelre?*; *Elvitelre, kérem.* (2:00); *Jó étvágyat!* (2:03) |
| 2:05 | C | Back from the counter, sitting at table 8 |
| 2:14 | C | The menu, Practice: Mixed review; all three pairs matched; the board closed |
| 2:28 | C | Words saved → by date → by category (Park) → A to Z |
| 2:42 | C | A slow, quiet look across the café |
| 2:56 | – | End |

## Editing

1. **Lay the voice-over over the recording** using the times above (or the `QUIET` lines in the Logger).
   Each quiet stretch is timed for its lines at a calm 150 words a minute.
2. **Part A (0:00 to 1:32):** keep the app's sound. It is silent apart from a few soft clicks and three
   short sounds: "kakaós csiga" at 1:09, "szendvics" at 1:20 and "Egy szendvicset kérek." at 1:23.
3. **Part B (1:32 to 2:05):** no voice-over. The app's voices carry it: the barista, each word, and the
   phrases.
4. **Part C (2:05 to 2:56): mute the app's sound** (cut or silence the recording's audio from 2:05 to the
   end). Practice says three words (2:19 to 2:24) and the menu clicks; the voice-over goes on top.
5. Trim the jump back to the street after 2:56. Keep the whole video under 3:00.
6. Optional: a short fade in at 0:00 and out at the end.

## If something goes wrong

- **The preview freezes or stops halfway:** check Lens Studio isn't minimised and the PC didn't lock. Run
  `DEMO_Prepare` again, then `DEMO_Video`.
- **The view starts in the wrong place:** in the Preview, reset the camera, then start again from
  `DEMO_Prepare`.
- **A grey sky and a grid floor show:** the backdrop went back to "Plane". Pick `Plain Studio` again.
- **The take ran over 3:00** (a slow PC): shorten the stretches in `SEC` at the top of `DEMO_Video.ts`
  (the close, `close`, is 14 s; your last two lines start during the saved words).
- **The Logger says `ran … s over`:** that stretch's moves took longer than its lines; the run goes on, the
  later times shift by that much.
- **It fails with "demo profile not prepared":** `DEMO_Prepare` wasn't run just before it. Run it, then
  `DEMO_Video`.
