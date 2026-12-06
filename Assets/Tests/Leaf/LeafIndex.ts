// LeafIndex.ts — registers the Word by Word LEAF scenarios (one per done criterion in
// devpost/design-brief.md, plus the watchable story tour, the hands-free demo video and the screenshot helpers). Attached to the root SceneObject
// "LeafIndex". Run scenarios one at a time: from the LEAF panel, or (no LEAF plugin: Lens Studio 5.25 wants Leaf 4)
// by writing a scenario's id in "Run at start" and refreshing the preview. Leave it empty in the saved scene.
import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {DefaultScenarioManager} from "Leaf.lspkg/Scenarios/scenario/manager/DefaultLeafScenarioManager"
import {DC1_ModeMenu} from "./DC1_ModeMenu"
import {DC2_Learn} from "./DC2_Learn"
import {DC3_CoffeeOnly} from "./DC3_CoffeeOnly"
import {DC4_RepeatAndChange} from "./DC4_RepeatAndChange"
import {DC8_SaveForRestart} from "./DC8_SaveForRestart"
import {DC9_SavedAfterRestart} from "./DC9_SavedAfterRestart"
import {DC5_Practice} from "./DC5_Practice"
import {DC6_Entrance} from "./DC6_Entrance"
import {DC7_OutsideWords} from "./DC7_OutsideWords"
import {DC10_MixedReview} from "./DC10_MixedReview"
import {DC11_SmallCollections} from "./DC11_SmallCollections"
import {DC12_AnyOrder} from "./DC12_AnyOrder"
import {DC13_PalmMenu} from "./DC13_PalmMenu"
import {DEMO_Prepare} from "./DEMO_Prepare"
import {SHOTS_MenuWords} from "./SHOTS_MenuWords"
import {SHOTS_Barista} from "./SHOTS_Barista"
import {SHOTS_Walkaround} from "./SHOTS_Walkaround"
import {SHOTS_OutsideWords} from "./SHOTS_OutsideWords"
import {SHOTS_Stage24} from "./SHOTS_Stage24"
import {SHOTS_Stage27} from "./SHOTS_Stage27"
import {SHOTS_Story} from "./SHOTS_Story"
import {DEMO_Video} from "./DEMO_Video"

@component
export class LeafIndex extends BaseScriptComponent {
  @input
  @hint("Pick a run: the preview restarts and plays it. For the demo: 1, then (recorder on) 2. Pick None between runs and before saving the scene")
  @widget(new ComboBoxWidget([
    new ComboBoxItem("None", ""),
    new ComboBoxItem("Demo 1: prepare (the earlier visit)", "DEMO_Prepare"),
    new ComboBoxItem("Demo 2: play the demo video", "DEMO_Video"),
    new ComboBoxItem("Test: menu", "DC1_ModeMenu"),
    new ComboBoxItem("Test: Learn", "DC2_Learn"),
    new ComboBoxItem("Test: coffee only", "DC3_CoffeeOnly"),
    new ComboBoxItem("Test: change the order", "DC4_RepeatAndChange"),
    new ComboBoxItem("Test: Practice", "DC5_Practice"),
    new ComboBoxItem("Test: entrance", "DC6_Entrance"),
    new ComboBoxItem("Test: outside words", "DC7_OutsideWords"),
    new ComboBoxItem("Test: save before restart", "DC8_SaveForRestart"),
    new ComboBoxItem("Test: saved after restart", "DC9_SavedAfterRestart"),
    new ComboBoxItem("Test: mixed review", "DC10_MixedReview"),
    new ComboBoxItem("Test: small collections", "DC11_SmallCollections"),
    new ComboBoxItem("Test: any order", "DC12_AnyOrder"),
    new ComboBoxItem("Test: palm menu", "DC13_PalmMenu"),
  ]))
  runAtStart: string = ""

  onAwake(): void {
    if (!this.runAtStart || !global.deviceInfoSystem.isEditor()) return
    print(`LeafIndex: running ${this.runAtStart} (clear "Run at start" before saving the scene)`)
    const ev = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent
    ev.bind(() => { void DefaultScenarioManager.getInstance().startScenario(this.runAtStart).catch((): void => undefined) }) // it logs its own result
    ev.reset(1)
  }

  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "DC1_ModeMenu", typename: DC1_ModeMenu.getTypeName()},
    {id: "DC2_Learn", typename: DC2_Learn.getTypeName()},
    {id: "DC3_CoffeeOnly", typename: DC3_CoffeeOnly.getTypeName()},
    {id: "DC4_RepeatAndChange", typename: DC4_RepeatAndChange.getTypeName()},
    {id: "DC5_Practice", typename: DC5_Practice.getTypeName()},
    {id: "DC6_Entrance", typename: DC6_Entrance.getTypeName()},
    {id: "DC7_OutsideWords", typename: DC7_OutsideWords.getTypeName()},
    {id: "DC8_SaveForRestart", typename: DC8_SaveForRestart.getTypeName()},
    {id: "DC9_SavedAfterRestart", typename: DC9_SavedAfterRestart.getTypeName()},
    {id: "DC10_MixedReview", typename: DC10_MixedReview.getTypeName()},
    {id: "DC11_SmallCollections", typename: DC11_SmallCollections.getTypeName()},
    {id: "DC12_AnyOrder", typename: DC12_AnyOrder.getTypeName()},
    {id: "DC13_PalmMenu", typename: DC13_PalmMenu.getTypeName()},
    {id: "DEMO_Prepare", typename: DEMO_Prepare.getTypeName()},
    {id: "DEMO_Video", typename: DEMO_Video.getTypeName()},
    {id: "SHOTS_MenuWords", typename: SHOTS_MenuWords.getTypeName()},
    {id: "SHOTS_Barista", typename: SHOTS_Barista.getTypeName()},
    {id: "SHOTS_Walkaround", typename: SHOTS_Walkaround.getTypeName()},
    {id: "SHOTS_OutsideWords", typename: SHOTS_OutsideWords.getTypeName()},
    {id: "SHOTS_Stage24", typename: SHOTS_Stage24.getTypeName()},
    {id: "SHOTS_Stage27", typename: SHOTS_Stage27.getTypeName()},
    {id: "SHOTS_Story", typename: SHOTS_Story.getTypeName()},
  ]
}
