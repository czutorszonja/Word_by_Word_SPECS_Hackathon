// WbwVoiceBank.ts — hands all the clips to WbwClips when the lens starts.
// Owns: being the only script that imports the two clip tables. Sits on the same object as WbwMain.
// Must NOT: be imported by any other script (see WbwClips.ts).
import {AUDIO} from "./WbwAudioBank"
import {addClips} from "./WbwClips"
import {LANG_AUDIO} from "./WbwLangAudio"

@component
export class WbwVoiceBank extends BaseScriptComponent {
  onAwake(): void {
    addClips(AUDIO)
    addClips(LANG_AUDIO)
  }
}
