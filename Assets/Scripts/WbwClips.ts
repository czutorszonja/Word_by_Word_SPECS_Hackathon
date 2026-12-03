// WbwClips.ts — every clip by key, filled when the lens starts by WbwVoiceBank.
// Owns: the one lookup table WbwAudioController plays from ("w_szek", "de:szek", "sfx_save"…).
// Must NOT: import the banks. Their ~600 requireAsset lines would then be counted again for every script
//           that reaches the audio controller, and Lens Studio walks all of those paths at each import.

const CLIPS: {[key: string]: AudioTrackAsset} = {}

/** Add a bank's clips (WbwVoiceBank, when the lens starts). */
export function addClips(bank: {[key: string]: AudioTrackAsset}): void {
  for (const key of Object.keys(bank)) CLIPS[key] = bank[key]
}

/** A clip: Hungarian and the sounds, or a word of another language ("de:szek"). */
export function clip(key: string): AudioTrackAsset | undefined {
  return CLIPS[key]
}

/** How many clips there are (0 = WbwVoiceBank is not in the scene). */
export function clipCount(): number {
  return Object.keys(CLIPS).length
}
