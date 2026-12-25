import { Platform } from "@aircraft/modules/platform";
import { Assembler } from "@aircraft/modules/assembler";
import { Canon } from "@aircraft/modules/canon";
import { Collector } from "@aircraft/modules/collector";
import { Farm } from "@aircraft/modules/farm";
import { Extractor } from "@aircraft/modules/extractor";
import { Junkyard } from "@aircraft/modules/junkyard";
import { House } from "@aircraft/modules/house";
import { Mixer } from "@aircraft/modules/mixer";
import { Grinder } from "@aircraft/modules/grinder";
import { Engine } from "@aircraft/modules/engine";
import { GlassMaker } from "@aircraft/modules/glassMaker";
import { Portal } from "@aircraft/modules/portal";
import { Researcher } from "@aircraft/modules/researcher";

export function getModuleClass(moduleType: string) {
  switch (moduleType) {
    case "Extractor":
      return Extractor;
    case "Platform":
      return Platform;
    case "Canon":
      return Canon;
    case "Farm":
      return Farm;
    case "Junkyard":
      return Junkyard;
    case "House":
      return House;
    case "Mixer":
      return Mixer;
    case "Grinder":
      return Grinder;
    case "Engine":
      return Engine;
    case "GlassMaker":
      return GlassMaker;
    case "Portal":
      return Portal;
    case "Researcher":
      return Researcher;
    case "Assembler":
      return Assembler;
    case "Collector":
      return Collector;
    default:
      throw new Error(`Unknown module: ${moduleType}`);
  }
}
