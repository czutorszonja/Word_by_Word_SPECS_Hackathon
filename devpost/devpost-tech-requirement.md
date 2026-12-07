Word by Word is a new Lens for Snap Spectacles. I planned it with the Devpost Learn skill pack in Claude Code, and built it with CLAD (the ls-clad plugin and the Lens Studio MCP) in Lens Studio. The repo shows both steps: the skill pack was added on day one (commit `7c9173d`, 17 Nov), and the design brief it wrote was approved and committed the next day (`1c7755c`). Every script and scene change came after that.

**Planning**

- **Devpost Learn skill pack (plan-lens):** installed in Claude Code (it's in the repo at `.agents/skills/plan-lens`). It interviewed me about the idea, checked it against the AR design rules and the preview's limits, and wrote [`devpost/design-brief.md`](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/design-brief.md): why it belongs on glasses, where things live, when they show, the done criteria, what's out of scope, and a "Build notes for CLAD" section that the build followed.

**Building**

- **Claude Code (the coding agent):** I directed it and checked every step in the preview. It wrote all 50 TypeScript scripts and made the scene changes through CLAD.
- **CLAD, the ls-clad plugin:** gave the agent its Lens Studio skills. I used the skills for preview interaction (pointing and pinching with the hand ray in the preview), preview inspection (a screenshot after each change to check layout and readability), writing and running LEAF scenarios, and build-mesh (text-to-3D asset jobs).
- **Lens Studio MCP:** the live connection between the agent and the open editor. `ExecuteEditorCode` built and changed the scene (the street, the café, seating the guests, swapping props), `run_leaf_scenario` ran the tests, `InjectPreviewGesture` checked real pointer and pinch input, and the asset tools brought in an icon (`IconSelector`, `ConvertSvgToTexture`). `PreviewInteractTool` stalled Lens Studio on my machine, so I stopped using it.
- **Lens Studio:** the editor and the place the Lens runs. The project started from the Specs template in 5.23.2 and moved to 5.25.1 on 4 Dec. The demo video is recorded in the Lens Studio preview.
- **Spectacles Interaction Kit:** all the hand input: the hand ray for pointing at objects, pinch to open a word card, and hand tracking for the palm menu. I raised the ray's reach from 5 m to 25 m so you can point at words across the street.
- **Spectacles UI Kit:** the panels, buttons and layout for the word cards, menus, saved words and the practice board.
- **LEAF:** automated tests in the Lens Studio preview. 13 scenarios check the done criteria from the design brief (all passed in the last full run, on 4 Dec). Another scenario plays the whole demo hands-free for the video. Lens Studio 5.25.1 had no LEAF panel, so I added a "Run at start" field to start a scenario when the preview loads.
- **Lens Studio's built-in generators:** text-to-3D and image generation made the street models (tram stop, car, bench, fountain, trees) and some textures.

**Supporting tools outside Snap:** Blender, to prepare the Microsoft Rocketbox people (MIT licence); Telnyx voice clones for the Hungarian audio and the video narration; Microsoft neural voices (edge-tts) for German, Spanish, French and Italian.

The full history is in the [build log](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/build-log.md) and about 290 [dated screenshots](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/tree/main/devpost/development-timeline).
