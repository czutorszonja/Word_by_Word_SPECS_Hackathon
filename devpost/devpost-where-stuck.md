Every problem and fix is logged with dates in my [build log](https://github.com/czutorszonja/Word_by_Word_SPECS_Hackathon/blob/main/devpost/build-log.md). These are the ones that cost me the most, biggest first. Setup: Windows 11 laptop with an RTX 3050 (4 GB), Lens Studio 5.23.2 and then 5.25.1, Claude Code with CLAD and the Lens Studio MCP.

**1. PreviewInteractTool broke the project (26–27 Nov).** The first time the agent used the MCP's `PreviewInteractTool` to pinch something in the preview, it silently installed three packages (AiPreviewAgentInteract, Icons, Motion) and reset the Lens. The Icons package opened a permission dialog, "Loading Icon Atlas – requesting filesystem access (Trust and Load / Block)", behind the minimized main window. Asset import and TypeScript compiling waited on that hidden dialog, so the preview stayed uncompiled and nothing said why. After I clicked Trust and Load, AiPreviewAgentInteract caused 27 compile errors, because it imports `InteractionKit.lspkg/…` and `UIKit.lspkg/…`, while my project has `SpectaclesInteractionKit` and `SpectaclesUIKit`. I moved that package out of the project and stopped using the tool, and drove the hands through LEAF and `InjectPreviewGesture` instead. *Suggestion: ask before installing packages, bring the dialog to the front, and match the installed SIK/UI Kit package names.*

**2. The preview stops when the window is minimized or the PC locks.** No prints, screenshots time out, and LEAF fails with "Failed to get scenario list after 600 attempts". On 2 Dec Lens Studio stopped responding at 05:30 just as a test started (probably a screen lock), and three tests and the demo run were left unrun. I lost a lot of time debugging my own code before learning to check whether the window was minimized first. *Suggestion: keep the preview running in the background, or log a clear "preview paused: window minimized" message.*

**3. The preview resets about every 50 minutes.** When Lens Studio refreshes its sign-in token, the log shows "Requesting tokens refresh" and then "Lens has been reset", and any LEAF run or recording in progress dies with no PASSED or FAILED. I started timing long runs from the "Next OAuth token refresh" log line. *Suggestion: don't reset the preview on a token refresh.*

**4. Upgrading to 5.25.1 (4 Dec).**
- **No LEAF panel:** 5.25.1 doesn't include it, so I couldn't start tests from the editor. I added a "Run at start" field to LeafIndex that starts one scenario when the preview loads.
- **Hidden preview:** the preview tools defaulted to a hidden "Headless Preview", so the agent had to pass `previewName: "Preview 1"` to reach the panel I could see.
- **Very slow for 1.5 hours:** Lens Studio re-compressed every texture (about 8 EtcConvertor processes). The preview became so slow that my real clicks were lost.
- **Files rewritten:** it also changed project files on its own (.gitattributes, .gitignore, .meta files).

**5. Crashes and freezes.**
- **GPU overload:** with Blender renders running next to Lens Studio on a 4 GB GPU, the NVIDIA driver logged "Graphics FECS Exception", and Lens Studio hung, then crashed with "fail-fast 0xc0000409" (21 Nov). Now I never render in Blender while Lens Studio is open.
- **Left open for days:** after five days open, Lens Studio froze as the demo run started, with "Authorization lost" and "MessageEvent: pending message cap (256) reached" in the log. It froze again on 3 Dec. Now I restart it before any long session.
- **Big scene build:** after an `ExecuteEditorCode` build that added 12 generated models, Lens Studio froze for about 10 minutes and only recovered at the next token refresh. One script component came back unbound until I forced a recompile.
- **Mass reimport:** reimporting many TypeScript files at once crashed it with ES_ASSERT.
- **After a crash:** the interactive preview wouldn't reopen ("No camera found in the scene") until a full restart.

**6. Project on OneDrive (18 Nov).** Every TypeScript compile failed with "Failed to perform file operation on folder: …/Cache/TypeScript", because OneDrive's read-only flags blocked the Cache folder. I had to move the whole project out of OneDrive before anything compiled. *Suggestion: warn when a project sits in a synced folder.*

**7. Smaller MCP and Editor API issues.**
- **`run_leaf_scenario`:** it reports a timeout on long scenarios while the scenario keeps running, so I read PASSED or FAILED from the log instead.
- **Creating materials by code:** this failed with "Value is not a native object", so I copied .mat files with new IDs.
- **Material textures:** changing a material's texture with `ExecuteEditorCode` worked in the preview, but the .mat file still pointed at the deleted texture, so a restart would have lost the change.
- **`IconSelector`:** asked for the Material "translate" icon, it returned SIK's own translate.png (a different icon with the same name) and wrote no file. I drew the icon as an SVG and used `ConvertSvgToTexture`.
- **`GenerateFast3DAssets`:** models come centred on their origin, so they sit half underground. `GetBoundingBox` returned only the transform box, so I lifted each model using the mesh's own bounds.
- **Agent tools only connect at session start**, and Lens Studio writes a new key to .mcp.json on every launch. If Lens Studio wasn't open when the agent session started, the tools stayed unavailable (ECONNREFUSED) until a new session.

**8. Things only the glasses can test.** The palm menu (hand pose and the system palm menu) can't really be tried in the preview, so I built a drawn stand-in hand for the demo. SIK's ray also stops at 5 m and the limit isn't exposed as an input, so I couldn't point at words across the street until I raised it to 25 m in code. And a new `@input` keeps the default from its first compile, so later default changes in code were silently ignored, and I renamed inputs to make tuning take effect.
