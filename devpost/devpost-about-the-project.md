## Inspiration

**Word by Word is a Snap Spectacles Lens, built in Lens Studio, that shows you the names of the things around you in a language you want to learn.** You look at something, you see its name, you hear it, and little by little single words grow into sentences.

It comes from how I learn. When I moved from Hungary to London, I didn't speak English. I learned the way a child does, one thing at a time: whatever was in front of me, I looked up what it was called.

I think children are the best language learners there are. A baby starts with no language at all. They can learn any sound, because nothing means anything to them yet. Then people talk to them and point at things, and slowly they learn that this is called that, and that is called this. Nobody sits them down with a grammar book. The idea also comes from the Hungarian Napszótár books, which teach ten everyday words a day, and from two simple ideas in language teaching: you learn from things you already half understand, and you learn whole phrases, not only single words.

For adults, learning a language usually means finding extra time: sitting down with a course or an app, while Duolingo sends you funny, slightly threatening notifications if you skip a day. But we look at things all day anyway. If you're even a little curious what something is called in another language, the word could just be there, on the thing. Then learning doesn't need extra time. It happens while you're doing something else, wherever you are.

I had already built for Specs and experimented with Lens Studio before, so this time I could spend my energy on the learning itself: what to show, when, and how little.

## What it does

You choose the language you want to learn and look around. The things you see show their name in that language, with the meaning in your own. You pinch a word to hear it and save it. For things you can ask for, you get a ready sentence to say. Later, you practise your new words, and the ones you saved come back over the next two weeks.

It's for anyone who wants to learn a language, not only travellers or people who have just moved abroad. You could pick French, Spanish, Chinese, Russian, anything, and start by naming the things around you, then basic sentences, then harder ones.

**Why glasses:** if you wear glasses, you're looking at the world anyway. On a phone you have to stop, look down, and type or take a photo to translate something, and whatever you were doing stops with it. On Specs the labels sit in 3D on each object and stay there as you move. Camera translation apps answer when you ask about one thing, and flashcard apps teach words away from the things they name. Here the word stays on the object while you look at it, the words you save come back for practice, and they grow into sentences you can use in the same place. Your hands stay free, your eyes stay on the person in front of you, the menu comes up on your palm, and you pinch to choose.

It also helps with people. A few words and some body language get you a long way, and most people really appreciate it when you try to speak their language. When I didn't speak English yet, people in London were patient and kind to me because I was trying. If you order in a Hungarian café and can name a few things, or say "thank you" and "I'd like this" in Hungarian, people warm to you straight away. The sentences and subtitles are there to give you the confidence to try.

What you can do in this build:

- **The name on the thing:** about 240 objects in the street, the park and the café have a label, with the word on top and the meaning underneath: "perec · pretzel", "olívabogyó · olives", "megálló · stop". A label only appears for things in your line of sight, not for things behind a wall.
- **Hear it, save it:** a pinch opens the word card and plays the word. It has "Listen" and "Save", and for things you can order, "How do I ask?".
- **From words to sentences:** "How do I ask?" shows a ready-made sentence with the word already in the right form. Hungarian adds -t to the thing you ask for, so the sandwich becomes "Egy szendvicset kérek." Words join up too: ask for ham, cheese and tomato and you get "Kérek sonkát, sajtot és paradicsomot a szendvicsembe." And "Uborka nélkül, kérem." means "No cucumber, please."
- **Subtitles for people:** the barista's lines appear just under his face, with the English beneath, like "Jó napot! Mit kér?" If you wait a couple of seconds, a small "You could say" hint appears with a reply. In the demo his lines are scripted. With the microphone, they would come from what people actually say.
- **Choose a table:** he asks "Hányas asztalnál ül?", the tables say "szabad · free" or "foglalt · taken", and you answer "A nyolcas asztalnál ülök."
- **Practise while you wait:** a quiet matching round that mixes today's words with ones you saved on earlier visits, like perec and kakaós csiga. It ends with "4 words reviewed.", never "learned". Words come back after about 1, 3, 7 and 14 days. That's a simple starting schedule, not a proven method.
- **Your saved words:** sort them by date, by category or A to Z. Each word has a small picture, all in one flat style drawn by my own scripts. Tap one to hear it again. Your words are kept between sessions, separately for each language pair.
- **Palm menu:** hold up your open palm and four round buttons appear: Home, your language, Sound and the full menu.
- **Languages:** words and saved lists are stored per language pair, so a new language means adding its words and audio. This build teaches words in Hungarian, German, Spanish, French and Italian (from English). The sentences and the café conversation are in Hungarian only.

**About the demo:** the demo is there to show the whole idea, which is much bigger than one café. I set it in a Hungarian street and a bakery-café because one place can show every part in three minutes: words on things, hearing and saving them, a simple exchange, practice and your saved words. The same thing would work at home, in a shop, at work or on a walk.

**What's real and what isn't:** the 3D street, café and people imitate the real world so the Lens can run in the Lens Studio preview. Labels are attached to the objects in advance, so there's no real object recognition yet. The barista follows a script, and with no microphone yet, a "Said it (demo)" card stands in for speaking. Everything was tested in the preview, not yet on the glasses.

I checked that the real version can be built. At the Specs pop-up in Los Angeles I tried the glasses and asked a developer exactly what they can do: real object recognition, spatial awareness, scanning a room, understanding what's going on and suggesting words that fit. The answer was that all of it is possible on Specs. So the demo shows an app I can now build for real on my own pair.

## How I built it

- **Lens Studio:** the whole project was built and recorded in Lens Studio (5.23, then 5.25.1 from 4 Dec). The first commit, on 17 Nov 2026, is the empty Specs template with the Spectacles Interaction Kit and UI Kit. Every script came after that.
- **Planning:** in the first two days I wrote a [design brief](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/design-brief.md) with the Learn Specs skill pack (plan-lens): why it belongs on glasses, where things live, when they show, and what's out of scope.
- **CLAD and the Lens Studio MCP:** I designed the Lens and directed Claude Code, which worked inside Lens Studio through the CLAD plugin and the Lens Studio MCP. It wrote the TypeScript and changed the scene with `ExecuteEditorCode`. It used the CLAD skills for preview interaction (pinching words with the hand ray), preview inspection (a screenshot after each change) and LEAF (writing and running the test scenarios with `run_leaf_scenario`). I looked at every step in the preview and sent it back when something was wrong or didn't feel right.
- **TypeScript:** 50 scripts in [`Assets/Scripts`](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Scripts), about 14,700 lines. The scene parts are `BaseScriptComponent`s and the logic sits in plain modules: `WbwVocabStore` keeps your saved words, `WbwReviewModel` decides when a word comes back, and `WbwDemoBarista` runs the barista's script.
- **Spectacles Interaction Kit and UI Kit:** the hand ray and pinch, hand tracking for the palm menu, and UI Kit panels and buttons. I raised the ray's reach from 5 m to 25 m so you can point at words across the street. The Lens is also set up to register with the Specs system palm menu (not yet tried on glasses).
- **LEAF tests in the Lens Studio preview:** 13 [scenarios](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Tests/Leaf) act out the visit step by step, and all 13 passed in the last full run on 4 Dec. Another scenario, `DEMO_Video`, plays the whole demo hands-free, and 18 unit tests cover the review schedule and what can be seen from where.
- **Audio:** 594 clips. The 190 Hungarian clips are Telnyx voice clones (my voice for the learner, a second voice for the barista). German, Spanish, French and Italian have 101 each, from Microsoft neural voices.
- **The environment:** a Budapest-style street with a park and a café. The people are Microsoft Rocketbox avatars (MIT licence), prepared in Blender and animated in the Lens with breathing, blinking, eye contact and mouth shapes.
- **Build history:** more than 110 commits between 17 Nov and 7 Dec 2026, a [build log](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/build-log.md) with every problem and fix, and about 290 [dated screenshots](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/devpost/development-timeline). The [demo video](https://www.youtube.com/watch?v=3xIkErMdKm4) is a screen recording of Lens Studio (a Scene panel flyover, then the preview), narrated with a clone of my own voice made with Telnyx text-to-speech.
- **To try it:** open `Word_by_Word_SPECS_Hackhaton.esproj` in Lens Studio 5.25.1 and start the Spectacles preview, then pinch the labels with the hand ray.

## Challenges I ran into

The biggest one was a feeling: watching the demo, it felt like a game. That's not what I wanted. I want it to feel like a normal day with a quiet helper. I asked for a second opinion, then cut the chimes, success jingles, counters and mode labels, and redesigned the café visit so help is there when you need it and out of the way when you don't.

A lot of it looked fake at first. The first café was made of blocks, and the first people had big heads and short bodies, like toddlers. I rebuilt the props and switched to Rocketbox people. Seating them was the hardest part, because their feet went through the table bases, so I tuned each guest one at a time.

Reading on a narrow see-through display was harder than I expected. I softened the colours, made the phrase boxes bigger twice, and fixed the conversation strip running off the bottom of the view. My rule now: every card has one thing to read first, and everything else is smaller.

Then the practical problems. Lens Studio crashed when I ran Blender renders next to it on my laptop (RTX 3050, 4 GB), so now I never render in Blender while Lens Studio is open. The preview stops when the PC locks and resets about every 50 minutes, which cut long LEAF runs short. In 5.25.1 there was no LEAF panel, so I added a "Run at start" option that launches a test when the preview loads.

## Accomplishments that I'm proud of

**An environment that shows the idea properly.** I care about things looking good, not only working. It wasn't strictly needed for a demo, but I spent a lot of time on the style of the street and the café, and on people who don't look AI-generated, built in Minecraft, or like a children's cartoon. Before, it was blocks of stuff. That can be fine for another idea, but if the Lens is meant to recognise a tomato, a red cube labelled "tomato" isn't good enough for me. Now it's clear what each word points at, and almost everything in view has a name.

**Going to the Specs pop-up in Los Angeles.** I'm not from the US. I was visiting my brother in Utah and travelled to LA just for the pop-up, with clear questions. I bought my own Specs and spent a good half hour with a developer, showing my work in progress, asking for feedback and asking lots of questions about what Specs can do. I came away knowing the full version of this idea can be built, and with changes to make. The palm menu came out of that feedback.

**A whole visit that works end to end.** Look, hear, save, ask, order, choose a table and practise, played in one automated run of about three minutes in the preview.

**Your words stay yours.** Each word is saved with when you last reviewed it, separately for each language pair. Tests and the demo use their own profiles, so they never touch your list.

## What I learned

**Keep a timeline photo book.** This comes from my design background. I took about 290 dated screenshots as I built. They made each change easy to judge against the last one, and they show anyone looking at the project, or my portfolio, how it grew. Nothing stayed the way the first prompt built it: there are more than 110 commits behind it.

**Less on screen helps more.** The interface got calmer every time I removed something, and fewer words on screen helped more than extra features.

**Help should wait a moment.** When the hint was always on, I read the card instead of looking at the person. Now it appears only if you pause.

**The build log became my memory.** Each new AI coding session starts blank, so it reads the log first. It kept the work consistent over three weeks.

**Some things only the glasses can show.** The palm menu can't really be tested in the preview, which is one more reason I'm glad I now have my own pair.

## What's next for Word by Word

- **Build it on my own Specs**, starting with the palm menu and how the labels feel in a real room.
- **Real object recognition and spatial understanding:** using the camera and AI to recognise what's around you and suggest words and sentences that fit the situation, instead of labels placed in advance.
- **Listening through the microphone** instead of the "Said it (demo)" card.
- **Any place, any language:** word sets for home, the street, the supermarket and the office, and sentences in every language, not only Hungarian.
- **Growing with you:** from names of things, to basic sentences, to real conversations.
- **Real voices:** letting native speakers replace any clip with their own recording.
