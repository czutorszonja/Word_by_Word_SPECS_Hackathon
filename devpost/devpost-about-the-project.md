## Inspiration

**Word by Word is a Snap Spectacles Lens, built in Lens Studio, that shows you the names of the things around you in a language you want to learn.** You look at something, you see its name, you hear it, and you can build up from single words to simple sentences.

It comes from how I learn. When I moved from Hungary to London, I didn't speak English. I learned by naming things: whatever was in front of me, I looked up what it was called.

It's also how children learn any language. A baby starts with no language at all. They can learn any sound, because nothing means anything to them yet. Then people talk to them and point at things, and slowly they learn that this is called that, and that is called this. Nobody sits them down with a grammar book. I still think that's the best way to learn a language.

For adults, learning a language usually means finding extra time: sitting down with a course or an app, while Duolingo sends you funny, slightly threatening notifications if you skip a day. But we look at things all day anyway. If you're even a little curious what something is called in another language, the word could just be there, on the thing. Then learning doesn't need extra time, because it happens while you're doing something else.

## What it does

You choose the language you want to learn, look around, and the things you see show their name in that language, with the meaning in your own.

- **The name on the thing:** a small label sits on the object in 3D, with the word on top and the meaning underneath (perec · pretzel, autó · car, megálló · stop). Labels only show for things in your line of sight.
- **Hear it, save it:** pinch a word to open its card. "Listen" plays it, "Save" puts it in your own dictionary, kept separately for each language pair.
- **From words to sentences:** "How do I ask?" shows a ready-made sentence for that word, with the word already in the right form. In Hungarian the thing you ask for takes a -t, so the sandwich becomes "Egy szendvicset kérek." Words can also join up: "Kérek sonkát, sajtot és paradicsomot a szendvicsembe." (ham, cheese and tomato in my sandwich).
- **Subtitles for people:** in the demo, the barista's lines appear under his face with the meaning, and after a moment a suggested reply appears. His lines are scripted for now. With the microphone, they would come from what people actually say.
- **Practice:** a short matching round that mixes today's words with ones you saved earlier. Words you get right come back after about 1, 3, 7 and 14 days. That's a simple starting schedule, not a proven method.
- **Your saved words:** by date, by category or A to Z, each with a small picture. Tap one to hear it again.
- **Palm menu:** hold up your open palm for Home, your language, Sound and the full menu.

It's for anyone who wants to learn a language, not only travellers or people who have moved abroad. You could pick French, Spanish, Chinese, Russian, anything, and start by naming the things around you, then basic sentences, then harder ones. Words and saved lists are stored per language pair, so a new language means adding its words and audio. This build teaches the words in Hungarian, German, Spanish, French and Italian (from English). The sentences and the café conversation are in Hungarian only.

**Why glasses:** you already see the things around you. On a phone you have to stop, look down, and type or take a photo to translate something. Camera translation apps answer when you ask about one thing, and flashcard apps teach words away from the things they name. Here the word stays on the object while you look at it, the words you save come back for practice, and they grow into sentences you can use in the same place. Your hands stay free, so learning fits into what you're already doing.

It also helps with people. A few words and some body language get you a long way, and most people really appreciate it when you try to speak their language. When I didn't speak English yet, people in London were patient and kind to me because I was trying. If you order in a Hungarian café and can name a few things, or say "thank you" and "I'd like this" in Hungarian, people warm to you straight away. The sentences and subtitles are there to give you that bit of confidence to try.

**About the demo:** I set it in a Hungarian street and a bakery-café because one place can show every part in three minutes. The same thing would work at home, in a shop or at work. The 3D street, café and people imitate the real world so the Lens can run in the Lens Studio preview. Labels are attached to the objects in advance, so there's no real object recognition yet. The barista is scripted, and with no microphone yet, a "Said it (demo)" card stands in for speaking. Everything was tested in the preview, not yet on the glasses.

I checked that the real version can be built. At the Specs pop-up in Los Angeles I tried the glasses and asked a developer exactly what they can do: real object recognition, spatial awareness, scanning a room, understanding what's going on and suggesting words that fit. The answer was that all of it is possible on Specs. So the demo shows an app I can now build for real on my own pair.

## How I built it

- **Lens Studio:** the whole project was built and recorded in Lens Studio (5.23, then 5.25.1 from 4 Dec). The first commit, on 17 Nov 2026, is the empty Specs template with the Spectacles Interaction Kit and UI Kit. Every script came after that.
- **Planning:** in the first two days I wrote a [design brief](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/design-brief.md) with the Learn Specs skill pack (plan-lens).
- **CLAD and the Lens Studio MCP:** I designed the Lens and directed Claude Code, which worked inside Lens Studio through the CLAD plugin and the Lens Studio MCP. It wrote the TypeScript and changed the scene with `ExecuteEditorCode`. It used the CLAD skills for preview interaction (pinching words with the hand ray), preview inspection (a screenshot after each change) and LEAF (writing and running the test scenarios). I checked every step in the preview and sent it back when something was wrong.
- **TypeScript:** 50 scripts in [`Assets/Scripts`](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Scripts), about 14,700 lines. For example, `WbwVocabStore` keeps your saved words, `WbwReviewModel` decides when a word comes back, and `WbwDemoBarista` runs the barista's script.
- **Spectacles Interaction Kit and UI Kit:** hand ray and pinch, hand tracking for the palm menu, and UI Kit panels and buttons. I raised the ray's reach from 5 m to 25 m so you can point at words across the street.
- **LEAF tests in the Lens Studio preview:** 13 [scenarios](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/Assets/Tests/Leaf) act out the visit step by step, and all 13 passed in the last full run on 4 Dec. Another scenario plays the whole demo hands-free, and 18 unit tests cover the review schedule and what can be seen from where.
- **Audio:** 594 clips. The 190 Hungarian clips are Telnyx voice clones (my voice for the learner, a second voice for the barista). German, Spanish, French and Italian have 101 each, from Microsoft neural voices.
- **The environment:** a Budapest-style street with a park and a café, and Microsoft Rocketbox people (MIT licence) prepared in Blender and animated in the Lens with breathing, blinking, eye contact and mouth shapes.
- **To try it:** open `Project.esproj` in Lens Studio 5.25.1 and start the Spectacles preview, then pinch the labels with the hand ray.

## Challenges I ran into

While watching the demo I kept feeling it was a game. I asked for a second opinion, then cut the chimes, success jingles, counters and mode labels, and redesigned the café visit so it feels like a normal visit with help when you need it.

A lot of it looked fake at first. The first café was made of blocks, and the first people had big heads and short bodies. I rebuilt the props and switched to Rocketbox people. Seating them was the hardest part, because their feet went through the table bases, so I tuned each guest one at a time.

Lens Studio crashed when I ran Blender renders next to it on my laptop (RTX 3050, 4 GB), so now I never render in Blender while Lens Studio is open. The preview also stops when the PC locks and resets about every 50 minutes, which cut long LEAF runs short. In 5.25.1 there was no LEAF panel, so I added a "Run at start" option that launches a test when the preview loads.

Reading on a narrow see-through display was harder than I expected. I softened the colours, made the phrase boxes bigger twice, and kept one main thing to read on every card.

## Accomplishments that I'm proud of

I care about things looking good, not only working. It wasn't strictly needed for a demo, but I spent a lot of time on the style of the street and the café, and on people who don't look AI-generated, built in Minecraft, or like a children's cartoon. Before, it was blocks of stuff. That can be fine for another idea, but if the Lens is meant to recognise a tomato, a red cube labelled "tomato" isn't good enough for me. Now it's clear what each word points at, and almost everything in view has a name.

I'm also proud that I went to the Specs pop-up in Los Angeles. I'm not from the US. I was visiting my brother in Utah and travelled to LA just for the pop-up, with clear questions. I bought my own Specs and spent a good half hour with a developer, showing my work in progress, asking for feedback and asking lots of questions about what Specs can do. I came away knowing the full version of this idea can be built, and with changes to make. The palm menu came out of that feedback.

And the whole flow works end to end: look, hear, save, ask, practise and review, played in one automated run in the preview.

## What I learned

From my design background, I keep a timeline photo book of the work as it changes. For this project that's about 290 [dated screenshots](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/devpost/development-timeline). It made each change easy to judge against the last one, and it shows anyone looking at the project, or my portfolio, how it grew. Nothing stayed as the first prompt built it: there are more than 110 commits and a [build log](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/build-log.md) with every problem and fix.

I learned that less on screen helps more. The interface got calmer every time I removed something. Help also works better when it waits a moment: when the hint was always on, I read the card instead of looking at the person. And some things only the glasses can show. The palm menu can't really be tested in the preview.

## What's next for Word by Word

- **Build it on my own Specs.** Now that I have them, I can test and build on the real device.
- **Real object recognition and spatial understanding:** using the camera and AI to recognise what's around you and suggest words and sentences that fit the situation, instead of labels placed in advance.
- **Listening through the microphone** instead of the "Said it (demo)" card.
- **Any place, any language:** word sets for home, the street, the supermarket and the office, and sentences in every language, not only Hungarian.
- **Growing with you:** from names of things, to basic sentences, to harder ones.
