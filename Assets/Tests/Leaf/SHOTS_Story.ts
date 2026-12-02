// SHOTS_Story.ts — LEAF scenario "SHOTS_Story". Not a test: plays DEMO_Video and holds each story moment still for
// the development-timeline screenshots, so the pictures follow the visit from the street to the last matched pair
// (2 Dec, learner: "follow the story on the screenshots too"). Run DEMO_Prepare first, as for the video.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {DEMO_Video, setStoryHold} from "./DEMO_Video"
import {log} from "./WbwLeafHelpers"

@component
export class SHOTS_Story extends Scenario {
  async run(): Promise<void> {
    setStoryHold(7)
    try {
      const demo = this.sceneObject.createComponent(DEMO_Video.getTypeName()) as DEMO_Video
      await demo.run()
      log("SHOTS done")
    } finally {
      setStoryHold(0)
    }
  }
}
