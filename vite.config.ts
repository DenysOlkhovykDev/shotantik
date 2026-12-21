import { defineConfig } from "vite";
import path from "path";

export default defineConfig(({ mode }) => ({
  base: mode === "gh-pages" ? "/shotantik/" : mode === "itch" ? "./" : "/",

  resolve: {
    alias: {
      "@events": path.resolve(__dirname, "src/events"),
      //Player
      "@aircraft": path.resolve(__dirname, "src/player/aircraft"),
      "@tasks": path.resolve(__dirname, "src/player/tasks"),
      "@moving": path.resolve(__dirname, "src/player/moving"),
      "@resources": path.resolve(__dirname, "src/player/resources"),
      "@roads": path.resolve(__dirname, "src/player/roads"),
      "@workers": path.resolve(__dirname, "src/player/workers"),
      //Ui
      "@camera": path.resolve(__dirname, "src/ui/camera"),
      "@compass": path.resolve(__dirname, "src/ui/compass"),
      "@construction": path.resolve(__dirname, "src/ui/construction"),
      "@header": path.resolve(__dirname, "src/ui/header"),
      "@joystick": path.resolve(__dirname, "src/ui/joystick"),
      "@logo": path.resolve(__dirname, "src/ui/logo"),
      "@pause": path.resolve(__dirname, "src/ui/pause"),
      "@questlist": path.resolve(__dirname, "src/ui/questlist"),
      "@research": path.resolve(__dirname, "src/ui/research"),
      "@shooting": path.resolve(__dirname, "src/ui/shooting"),
      "@speed": path.resolve(__dirname, "src/ui/speed"),
      "@themes": path.resolve(__dirname, "src/ui/themes"),
      "@tutorial": path.resolve(__dirname, "src/ui/tutorial"),
      "@ui-config": path.resolve(__dirname, "src/ui/ui-config"),
      "@ui-coordinator": path.resolve(__dirname, "src/ui/ui-coordinator"),
      //World
      "@chunks": path.resolve(__dirname, "src/world/chunks"),
      "@objects": path.resolve(__dirname, "src/world/objects"),
      //Other
      "@utils": path.resolve(__dirname, "src/utils"),
      "@test-situations": path.resolve(__dirname, "src/test-situations"),
      "@test-scenarios": path.resolve(__dirname, "tests/scenarios"),
      "@test-infra": path.resolve(__dirname, "tests/test-infra"),
      "@app-context": path.resolve(__dirname, "src/app-context"),
      "@world-context": path.resolve(__dirname, "src/world-context"),
    },
  },
}));
