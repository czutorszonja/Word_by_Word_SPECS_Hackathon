## Inspiration

**Word by Word is a Lens for Snap Spectacles that teaches you a language on the things around you.** I built it on my own in Lens Studio. I designed it, directed a coding agent and checked every step. The agent wrote the TypeScript and built the scene through Snap's CLAD tools. The whole Lens Studio project is public: [github.com/czutorszonja/Word_by_Word_SPECS_Hackathon](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon).

When I moved from Hungary to London, I didn't speak English. I learned the way a child does, one thing at a time, by looking up the name of whatever was in front of me. Most of us learn from a book or a phone app, and then at a real café counter the words are gone. I wanted the word to be right there on the object, at the moment I needed it.

The idea also comes from the Hungarian Napszótár books, which teach ten everyday words a day. From language teaching I took two simple ideas: you learn from things you already half understand, and you learn whole phrases, not single words. I had already built for Specs and experimented with Lens Studio, so this time I could spend my time on the learning: what to show, when, and how little.

## What it does

**You point at something through Specs and its name appears on it, in the language you're learning, with the English underneath.** You pinch to hear it and save it. For things you can order, you get a ready phrase to say at the counter. Then you practise your new words while you wait for your coffee.

It's for people who have just moved abroad, like I did, and for visitors who want to order without pointing at the menu. The demo is set in a Budapest bakery-café, Kifli Kávézó, in Hungarian, explained in English. Hungarian is my own language and it's hard for English speakers. If the idea works there, it should carry over to other languages.

A translate app gives you a word. Here the word comes with a phrase you can use straight away, the grammar is done for you, help waits until you need it, and practice fills the time you'd spend waiting anyway.

**Why glasses:** on a phone you look down, type or take a photo, and the conversation breaks. On Specs the labels sit in 3D on each object and stay there as you move. Your eyes stay on the barista, the menu comes up on your palm, and you pinch to choose.

- **Point at things:** about 240 objects in the café and the street have a label. The olives say "olívabogyó · olives", the tram stop outside says "megálló · stop". A label only appears for things in your line of sight, not for things behind a wall.
- **Word card:** a pinch opens the card and plays the word. It has "Listen" and "Save", and for things you can order, "How do I ask?".
- **Use it live:** "How do I ask?" on the sandwich gives you one phrase: "Egy szendvicset kérek." Hungarian adds -t to the thing you ask for (uborka becomes uborkát), and the Lens does that for you. "Uborka nélkül, kérem." means "No cucumber, please."
- **The barista:** his lines show as a subtitle just under his face, with the English beneath, like "Jó napot! Mit kér?" If you wait a couple of seconds, a small "You could say" hint appears.
- **Choose a table:** he asks "Hányas asztalnál ül?", the tables say "szabad · free" or "foglalt · taken", and you answer "A nyolcas asztalnál ülök."
- **Practise while you wait:** a quiet matching board of your saved words, like perec and kakaós csiga. It ends with "4 words reviewed.", never "learned". Words come back after about 1, 3, 7 and 14 days. That's a simple starting schedule, not a proven method.
- **Saved words:** sort them by category, by date or A to Z. Each word has a small picture, all in one flat cartoon style drawn by my own scripts. Your words are kept between sessions, separately for each language pair.
- **Palm menu:** hold up your open palm and four round buttons appear: Home, your language, Sound, Menu.
- **Five languages:** the design works for any pair of languages. This build goes from English into Hungarian, German, Spanish, French and Italian. About 100 words have audio in every language. The barista only speaks Hungarian.

**What's real and what isn't:** the 3D café, street and people stand in for real life, so I could show the Lens in the Lens Studio preview. The product is the learning layer. Labels are attached to objects in advance, so there's no object recognition yet. The barista follows a script. There's no microphone: a "Said it (demo)" card stands in for speaking. Everything was tested in the Lens Studio preview. Testing on my own Specs comes next.

## How I built it

- **Lens Studio 5.25.1:** the whole project was built and recorded in it (I upgraded from 5.23 on 4 Dec). The first commit, on 17 Nov 2026, is the empty Specs template with the Interaction Kit and UI Kit. Every script came after that.
- **Planning:** in the first two days I wrote a [design brief](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/design-brief.md) with the Devpost Learn Specs skill pack (plan-lens).
- **CLAD and the Lens Studio MCP:** I directed Claude Code, which worked inside Lens Studio through the CLAD plugin and the Lens Studio MCP tools. It built and changed the scene with Editor API code, imported assets, took preview screenshots to check layouts, drove the hand ray and pinch in the preview, and ran LEAF tests with `run_leaf_scenario`. I looked at every step in the preview and sent it back when something was wrong.
- **TypeScript:** 50 scripts in [`Assets/Scripts`](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Scripts), about 14,700 lines. The scene parts are `BaseScriptComponent`s and the logic sits in plain modules. `WbwVocabStore` keeps your saved words, `WbwReviewModel` decides when a word comes back, and `WbwDemoBarista` runs the barista's script.
- **Spectacles Interaction Kit and UI Kit:** the hand ray and pinch, hand tracking for the palm menu, and UI Kit panels and buttons. I raised the ray's reach from 5 m to 25 m so you can point at words out in the street. The Lens is also set up to register with the Specs system palm menu (not yet tried on glasses).
- **LEAF tests in the Lens Studio preview:** 13 [scenarios](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Tests/Leaf) act out the café visit step by step, and all 13 passed in the last full run, on 4 Dec. Another scenario, `DEMO_Video`, plays the whole demo hands-free. 18 unit tests cover the word store, the review schedule and what can be seen from where. All 18 passed on 4 Dec.
- **Audio:** 594 clips. 190 are Hungarian, made with Telnyx voice clones (my voice for the learner, a second voice for the barista). The other four languages have 101 each, from Microsoft neural voices.
- **People and street:** Microsoft Rocketbox avatars (MIT licence), prepared in Blender and animated in the Lens with breathing, blinks, eye contact and mouth shapes. The street models come from Lens Studio's built-in generators.

**Build history:** the repo has more than 110 commits between 17 Nov and 7 Dec 2026, a [build log](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/build-log.md) with every problem and fix, and about 290 [dated screenshots](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/devpost/development-timeline). The demo video is a screen recording of Lens Studio (a Scene panel flyover, then the preview), with slow parts sped up to fit the narration. It's narrated by a clone of my own voice, made with Telnyx text-to-speech.

## Challenges I ran into

- **"It feels like a game":** I kept feeling it while watching the demo. I asked for a second opinion, redesigned the café visit, and cut the chimes, success jingles, counters and mode labels.
- **Lens Studio crashing:** on my laptop (RTX 3050, 4 GB), Blender renders next to Lens Studio caused hangs and a crash. My rule now: no Blender GPU renders while Lens Studio is open.
- **Preview limits:** the preview stops when the PC locks, and it resets about every 50 minutes when the sign-in token refreshes, which cut long LEAF runs short. In 5.25.1 there was no LEAF panel, so I couldn't start tests from the editor. I added a "Run at start" option that launches a scenario when the preview loads.
- **People that looked like toddlers:** my first generated people had big heads and short bodies, so I switched to Rocketbox avatars. Seating them was the hardest part, because their feet went through the table bases. I tuned each guest one at a time.
- **Reading on a narrow see-through display:** I softened the colours, made the phrase boxes bigger twice, and fixed the conversation strip running off the bottom. My rule now: every card has one thing to read first, and everything else is smaller.

## Accomplishments that I'm proud of

- **A whole café visit:** point, hear, save, order, choose a table and practise, played in one automated run of about three minutes in the preview.
- **Feedback at the Specs pop-up:** at the Snap Specs pop-up in Los Angeles I got my own pair, showed my work in progress and asked for feedback. I changed the Lens based on what I heard there. The palm menu is one of those changes.
- **Your words stay yours:** each word is saved with when you last reviewed it, separately for each language pair. Tests and the demo use their own profiles, so they never touch your list.

## What I learned

- Fewer words on screen help more than extra features. The interface got calmer every time I removed something.
- Help that waits a moment works better than help that's always there. When the hint was always on, I read the card instead of looking at the barista.
- The build log became my memory. Each new AI coding session starts blank, so it reads the log first.
- Some things only the glasses can show. Palm detection can't really be tested in the preview.

## What's next for Word by Word

- Testing it on my own Specs, especially the palm menu.
- Listening through the microphone instead of the "Said it (demo)" card.
- Using location and the camera, with an AI model, to find real food and drink instead of labels attached in advance.
- New word sets for other places: a restaurant, a gym, a shop.
- Letting native speakers replace any clip with their own recording.