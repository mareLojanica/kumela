import { readFileSync } from "fs";
import { run, PathError } from "./index.js";

function printUsage(): void {
  console.log(`
Usage: node cli.js [options]

Options:
  -f, --file <path>    Read map from file (one row per line)
  -e, --example <num>  Use built-in example (1-6)
  -h, --help          Show this help message

Examples:
  node cli.js --example 1
  node cli.js --file map.txt
`);
}

const EXAMPLES = [
  // Example 1: Basic
  [
    "  @---A---+",
    "          |",
    "  x-B-+   C",
    "      |   |",
    "      +---+"
  ],
  
  // Example 2: Go straight through intersections
  [
    "  @",
    "  | +-C--+",
    "  A |    |",
    "  +---B--+",
    "    |      x",
    "    |      |",
    "    +---D--+"
  ],
  
  // Example 3: Letters may be found on turns
  [
    "  @---A---+",
    "          |",
    "  x-B-+   |",
    "      |   |",
    "      +---C"
  ],
  
  // Example 4: Do not collect a letter from the same location twice
  [
    "     +-O-N-+",
    "     |     |",
    "     |   +-I-+",
    " @-G-O-+ | | |",
    "     | | +-+ E",
    "     +-+     S",
    "             |",
    "             x"
  ],
  
  // Example 5: Keep direction, even in a compact space
  [
    " +-L-+",
    " |  +A-+",
    "@B+ ++ H",
    " ++    x"
  ],
  
  // Example 6: Ignore stuff after end of path
  [
    "  @-A--+",
    "       |",
    "       +-B--x-C--D"
  ]
];

function main(): void {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    printUsage();
    return;
  }
  
  let map: string[];
  
  // Check for file input
  const fileIndex = args.findIndex(arg => arg === "-f" || arg === "--file");
  if (fileIndex !== -1) {
    const filePath = args[fileIndex + 1];
    if (!filePath) {
      console.error("Error: File path required after -f/--file");
      process.exit(1);
    }
    
    try {
      const content = readFileSync(filePath, "utf8");
      map = content.split("\n").filter(line => line.trim() !== "");
    } catch (error) {
      console.error(`Error reading file: ${error}`);
      process.exit(1);
    }
  }
  // Check for example input
  else {
    const exampleIndex = args.findIndex(arg => arg === "-e" || arg === "--example");
    if (exampleIndex !== -1) {
      const exampleNum = parseInt(args[exampleIndex + 1]);
      if (isNaN(exampleNum) || exampleNum < 1 || exampleNum > EXAMPLES.length) {
        console.error(`Error: Example number must be between 1 and ${EXAMPLES.length}`);
        process.exit(1);
      }
      map = EXAMPLES[exampleNum - 1];
    } else {
      console.error("Error: Must specify either -f/--file or -e/--example");
      printUsage();
      process.exit(1);
    }
  }
  
  try {
    const result = run(map);
    console.log("Letters:", result.letters);
    console.log("Path:", result.path);
  } catch (error) {
    if (error instanceof PathError) {
      console.error(`PathError (${error.code}): ${error.message}`);
    } else {
      console.error("Error:", error instanceof Error ? error.message : error);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
