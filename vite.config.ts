import { defineConfig } from "vite";
import path from "path";

export default defineConfig(({ mode }) => ({
  base: mode === "gh-pages" ? "/shotantik/" : mode === "itch" ? "./" : "/",

  resolve: {
    alias: {
      "@events": path.resolve(import.meta.dirname, "src/events"),
      //Player
      "@aircraft": path.resolve(import.meta.dirname, "src/player/aircraft"),
      "@tasks": path.resolve(import.meta.dirname, "src/player/tasks"),
      "@moving": path.resolve(import.meta.dirname, "src/player/moving"),
      "@resources": path.resolve(import.meta.dirname, "src/player/resources"),
      "@roads": path.resolve(import.meta.dirname, "src/player/roads"),
      "@workers": path.resolve(import.meta.dirname, "src/player/workers"),
      //Ui
      "@camera": path.resolve(import.meta.dirname, "src/ui/camera"),
      "@compass": path.resolve(import.meta.dirname, "src/ui/compass"),
      "@construction": path.resolve(import.meta.dirname, "src/ui/construction"),
      "@header": path.resolve(import.meta.dirname, "src/ui/header"),
      "@joystick": path.resolve(import.meta.dirname, "src/ui/joystick"),
      "@logo": path.resolve(import.meta.dirname, "src/ui/logo"),
      "@pause": path.resolve(import.meta.dirname, "src/ui/pause"),
      "@questlist": path.resolve(import.meta.dirname, "src/ui/questlist"),
      "@research": path.resolve(import.meta.dirname, "src/ui/research"),
      "@shooting": path.resolve(import.meta.dirname, "src/ui/shooting"),
      "@speed": path.resolve(import.meta.dirname, "src/ui/speed"),
      "@themes": path.resolve(import.meta.dirname, "src/ui/themes"),
      "@tutorial": path.resolve(import.meta.dirname, "src/ui/tutorial"),
      "@ui-config": path.resolve(import.meta.dirname, "src/ui/ui-config"),
      "@ui-coordinator": path.resolve(
        import.meta.dirname,
        "src/ui/ui-coordinator",
      ),
      //World
      "@chunks": path.resolve(import.meta.dirname, "src/world/chunks"),
      "@objects": path.resolve(import.meta.dirname, "src/world/objects"),
      //Other
      "@utils": path.resolve(import.meta.dirname, "src/utils"),
      "@test-situations": path.resolve(
        import.meta.dirname,
        "src/test-situations",
      ),
      "@test-scenarios": path.resolve(import.meta.dirname, "tests/scenarios"),
      "@test-infra": path.resolve(import.meta.dirname, "tests/test-infra"),
      "@app-context": path.resolve(import.meta.dirname, "src/app-context"),
      "@world-context": path.resolve(import.meta.dirname, "src/world-context"),
    },
  },
}));
