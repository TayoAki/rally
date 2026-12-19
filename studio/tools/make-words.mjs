// Builds kit/words.js: common answer words, a validity dictionary and themed lists. Source: SCOWL via wordlist-english.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const W = require("wordlist-english");
const bad = new Set(require("naughty-words").en.map((x) => x.toLowerCase()));
const ok = (w) => /^[a-z]+$/.test(w) && !bad.has(w) && ![...bad].some((b) => b.length >= 4 && !b.includes(" ") && w.includes(b));
const take = (keys) => [...new Set(keys.flatMap((k) => W[k]))].filter(ok);
const common = take(["english/10", "english/20", "english/american/10", "english/american/20"]).filter((w) => w.length >= 3 && w.length <= 8);
const valid = take(["english/10", "english/20", "english/35", "english/40", "english/american/10", "english/american/20", "english/american/35", "english/american/40"])
  .filter((w) => w.length >= 3 && w.length <= 10);
// Answer words that read well as puzzles: no obvious plurals or past tenses.
const answers = common.filter((w) => !/(?<![su])s$/.test(w) && !/ed$/.test(w));
const THEMES = {
  Animals: "tiger lion zebra panda koala otter beaver rabbit monkey giraffe camel horse donkey moose bison eagle falcon parrot penguin dolphin whale shark turtle lizard snake frog",
  Fruit: "apple banana cherry grape lemon lime mango melon orange peach pear plum kiwi papaya guava apricot coconut berry fig date",
  Space: "planet comet orbit rocket galaxy nebula meteor moon star solar lunar crater asteroid gravity cosmos launch satellite",
  Ocean: "wave tide coral reef shell crab squid octopus anchor sailor island beach harbor current lagoon kelp pearl",
  Sports: "soccer tennis hockey rugby golf boxing rowing skiing surfing cycling archery bowling cricket karate judo diving",
  Weather: "rain snow storm cloud thunder breeze frost sunny windy humid drizzle hail fog rainbow tornado blizzard",
  Music: "guitar piano drums violin flute trumpet melody rhythm chorus tempo harmony banjo cello concert lyric",
  Food: "pizza pasta bread cheese salad soup burger taco noodle rice curry pancake waffle cookie muffin sandwich",
  Jobs: "doctor nurse pilot farmer baker chef teacher artist singer writer dentist plumber lawyer judge actor",
  School: "pencil eraser ruler paper lesson teacher recess library science history math notebook homework class chalk",
  Colors: "red blue green yellow purple orange pink brown black white silver gold violet indigo scarlet",
  Home: "kitchen bedroom garden window door table chair sofa lamp carpet mirror pillow blanket shelf stairs",
};
const out = `/* Rally word data: common answer words, a validity dictionary and themed lists. From SCOWL (wordlist-english), filtered. */
window.WORDS = (function () {
  var common = ${JSON.stringify(answers.join(" "))}.split(" ");
  var valid = new Set(${JSON.stringify(valid.join(" "))}.split(" "));
  var themes = ${JSON.stringify(Object.fromEntries(Object.entries(THEMES).map(([k, v]) => [k, v.split(" ")])))};
  for (var t in themes) themes[t].forEach(function (w) { valid.add(w); });
  return {
    common: common, valid: valid, themes: themes,
    isWord: function (w) { return valid.has(String(w).toLowerCase()); },
    ofLength: function (n) { return common.filter(function (w) { return w.length === n; }); },
    random: function (n) { var a = n ? this.ofLength(n) : common; return a[Math.floor(Math.random() * a.length)]; },
  };
})();
`;
writeFileSync(new URL("../kit/words.js", import.meta.url), out);
console.log("answers", answers.length, "five", answers.filter((w) => w.length === 5).length, "valid", valid.length, "bytes", out.length);
