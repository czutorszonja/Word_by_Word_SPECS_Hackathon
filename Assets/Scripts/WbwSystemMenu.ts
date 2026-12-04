// WbwSystemMenu.ts — this Lens's menu in the glasses' own palm menu (Lens Studio 5.25+).
// 4 Dec (learner, after trying Specs): the palm has the system's own buttons; looking up shows the app's pages.
// The system asks the Lens to open or close its menu; the Lens says back whether it is open.
// Owns: the registration and keeping the system told. Not in the public typings yet (the namespace is empty), so it is
//       looked up at run time; without it `ready` stays false and WbwRaiseHand is the way in.
// Must NOT: open anything itself (WbwMain does).
interface Registration {
  onStateRequestedEvent: {add: (cb: (e: {requestedState: unknown}) => void) => void}
  setState: (s: unknown) => void
}

export class WbwSystemMenu {
  /** The system's palm menu can open this Lens's menu. */
  ready = false
  private reg: Registration | null = null
  private states: {Open: unknown; Closed: unknown} | null = null
  private isOpen: () => boolean = () => false
  private told = false

  /** `isOpen`: is a menu, list or language panel open; `request`: the system asks for it open (true) or closed. */
  start(isOpen: () => boolean, request: (open: boolean) => void): void {
    this.isOpen = isOpen
    try {
      const mod = require("LensStudio:SystemMenuModule")
      if (!mod || !mod.registerLensMenu) return
      const st = mod.State ?? (globalThis as {[k: string]: any}).SystemMenuModule?.State
      mod.registerLensMenu().then((reg: Registration) => {
        this.states = st ?? null
        reg.onStateRequestedEvent.add((e) => {
          const open = this.states ? e.requestedState === this.states.Open : !this.isOpen()
          request(open)
          this.tell(this.isOpen())
        })
        this.reg = reg
        this.ready = true
        print(`WbwSystemMenu: registered with the system's palm menu (states known: ${!!st})`)
      }).catch((e: unknown) => print(`WbwSystemMenu: not available (${e})`))
    } catch (e) {
      print(`WbwSystemMenu: not available (${e})`)
    }
  }

  /** Every frame: the menu may also close by itself. */
  update(): void {
    if (this.reg && this.isOpen() !== this.told) this.tell(this.isOpen())
  }

  private tell(open: boolean): void {
    this.told = open
    if (!this.reg || !this.states) return
    try {
      this.reg.setState(open ? this.states.Open : this.states.Closed)
    } catch (e) {
      print(`WbwSystemMenu: setState failed (${e})`)
    }
  }
}
