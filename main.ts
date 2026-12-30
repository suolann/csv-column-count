// CSV column count: one integer per input line, the number of fields.
// A comma only separates fields when it sits outside a double-quoted
// section; inside one, a doubled double-quote is a literal quote and
// does not close the section.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Note the brief's rule, not RFC 4180's: any double-quote opens a
// quoted section wherever it appears, and the next lone double-quote
// closes it. The scanner below follows that rule literally.
function countFields(line: string): number {
  let commas = 0;
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        i++; // escaped quote: consume both, stay inside the section
      } else {
        quoted = !quoted;
      }
    } else if (ch === "," && !quoted) {
      commas++;
    }
  }
  // Fields = outside-quote commas + 1, so an empty line counts as 1.
  return commas + 1;
}

const name = readdirSync("/input").find((n) => n.endsWith(".in"))!;
const text = readFileSync(join("/input", name), "utf8");
const lines = text === "" ? [] : text.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();

const counts = lines.map(countFields);
writeFileSync(
  join("/output", name.replace(/\.in$/, ".out")),
  counts.length ? counts.join("\n") + "\n" : "",
);
