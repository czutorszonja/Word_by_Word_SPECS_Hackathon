# Recording sheet: the demo video

One page for recording day. The video must be under 3 minutes. The run **is** the whole video: it opens
across the road from the café for your opening lines and ends on a quiet view of the café for your
closing lines. It takes **2 min 50 s** (170.2 s on 5 Dec; takes vary by a second or two, and a slow PC can
add a few seconds). Your last line ends about 6 s after it, so hold the final frame about 6 s.
The voice-over is in **[voiceover-script.md](voiceover-script.md)**: what to say, and when (the times
are next to each line). The same lines as a page to read while recording: the "Word by Word Pitch" artifact
(`recording-guide.html`).

The video has three parts:

- **A (0:00 to 1:18):** you talk; the app is silent except two short sounds (0:53 and 1:00).
- **B (1:18 to 1:51):** the order. Only the app speaks; you are silent.
- **C (1:51 to 2:50):** you talk; the app's sound is **muted in your editor**.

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
4. Stop the recorder after the view of the café (about 2:50). When it finishes, the Lens jumps back to the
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
| 0:00 | A | Across the road from the café; the car's label (*autó*, 0:07), then the bus stop's (*megálló*, 0:11) |
| 0:21 | A | In at the door: the pin *Kifli Kávézó · café* shows by itself (nothing is asked) |
| 0:27 | A | Along the glass case: the pastries' labels one by one, the bread, then the sandwich's label |
| 0:53 | A | The sandwich's card says **"szendvics"** (0:53); Save; **How do I ask?**: *Egy szendvicset kérek.* plays (1:00) |
| 1:10 | A | Up to the counter; turning to the barista (about 1:16) |
| 1:18 | B | He greets: *Jó napot! Mit kér?* (1:19); the sandwich is said |
| 1:23 | B | *Mit kér bele?*; ham, cheese and tomato each say their word (1:26 to 1:31); the phrase *Kérek sonkát, sajtot és paradicsomot a szendvicsembe.* (1:33) |
| 1:39 | B | *Itt fogyasztja vagy elvitelre?*; *Elvitelre, kérem.* (1:46); *Jó étvágyat!* (1:49) |
| 1:51 | C | Back from the counter, sitting at table 8 |
| 2:00 | C | The menu, Practice: Mixed review; two pairs matched; the board closed |
| 2:14 | C | Words saved → by date → by category (Café) → A to Z |
| 2:27 | C | A slow, quiet look across the café |
| 2:50 | – | End (hold the last frame about 6 s for your closing line) |

## Editing

1. **Lay the voice-over over the recording** using the times above (or the `QUIET` lines in the Logger).
   Each quiet stretch is timed for its lines at a calm 150 words a minute.
2. **Part A (0:00 to 1:18):** keep the app's sound. It is silent apart from a few soft clicks and the two
   short sounds: "szendvics" at 0:53 (1.4 s) and "Egy szendvicset kérek." at 1:00 (2 s).
   Leave a breath in your lines there, or lower the app's sound under your voice.
3. **Part B (1:18 to 1:51):** no voice-over. The app's voices carry it: the barista, each word, and the
   phrases.
4. **Part C (1:51 to 2:50): mute the app's sound** (cut or silence the recording's audio from 1:51 to the
   end). Practice says two words (about 2:06 and 2:08) and the menu clicks; the voice-over goes on top.
5. Trim the jump back to the street after 2:50, and hold the last frame about 6 s for your closing line.
   Keep the whole video under 3:00; if your take runs long, drop "so I can show the idea" first.
6. Optional: a short fade in at 0:00 and out at the end.

## If something goes wrong

- **The preview freezes or stops halfway:** check Lens Studio isn't minimised and the PC didn't lock. Run
  `DEMO_Prepare` again, then `DEMO_Video`.
- **The view starts in the wrong place:** in the Preview, reset the camera, then start again from
  `DEMO_Prepare`.
- **A grey sky and a grid floor show:** the backdrop went back to "Plane". Pick `Plain Studio` again.
- **The take ran over 3:00** (a slow PC): shorten the stretches in `SEC` at the top of `DEMO_Video.ts`
  (the close, `close`, is 23 s; its lines need about 29 s at 155 words a minute, which is why the last
  frame is held).
- **The Logger says `ran … s over`:** that stretch's moves took longer than its lines; the run goes on, the
  later times shift by that much.
- **It fails with "demo profile not prepared":** `DEMO_Prepare` wasn't run just before it. Run it, then
  `DEMO_Video`.
