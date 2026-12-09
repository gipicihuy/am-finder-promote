import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const files = [
  ["regular", "400"],
  ["medium", "500"],
  ["semibold", "600"],
  ["bold", "700"],
  ["extrabold", "800"],
] as const;

files.forEach(([file, weight]) => {
  loadFont({
    family: "AXGC",
    url: staticFile(`fonts/axgc_${file}.ttf`),
    weight,
  });
});
