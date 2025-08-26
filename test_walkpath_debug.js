const { walkPath } = require("./dist/walker.js");

// Test the walkPath function with the same grid as the test
const grid = {
  rows: [
    "  @---A---+",
    "          |",
    "  x-B-+   C",
    "      |   |",
    "      +---+",
  ],
};

console.log("Testing walkPath...");
try {
  const result = walkPath(grid);
  console.log("Result:", result);
  console.log("Letters:", result.letters);
  console.log("Path:", result.path);
} catch (error) {
  console.log("Error:", error.message);
  console.log("Error code:", error.code);
}
