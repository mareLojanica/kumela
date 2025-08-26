
import { run, PathError } from "../src/index";

function expectPathError(fn: () => void, expectedCode: string) {
  expect(() => {
    try {
      fn();
    } catch (error) {
      expect(error).toBeInstanceOf(PathError);
      expect((error as PathError).code).toBe(expectedCode);
      throw error;
    }
  }).toThrow(PathError);
}

describe("Error Tests", () => {
  it("should throw INVALID_CHAR for disallowed characters", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   C",
      "      |   |",
      "      +---#"
    ];
    
    expectPathError(() => run(map), "INVALID_CHAR");
  });
  
  it("should throw MISSING_START when no @ found", () => {
    const map = [
      "  ---A---+",
      "          |",
      "  x-B-+   C",
      "      |   |",
      "      +---+"
    ];
    
    expectPathError(() => run(map), "MISSING_START");
  });
  
  it("should throw MISSING_END when no x found", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  -B-+   C",
      "      |   |",
      "      +---+"
    ];
    
    expectPathError(() => run(map), "MISSING_END");
  });
  
  it("should throw MULTIPLE_STARTS when multiple @ found", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   @",
      "      |   |",
      "      +---+"
    ];
    
    expectPathError(() => run(map), "MULTIPLE_STARTS");
  });
  
  it("should throw MULTIPLE_ENDS when multiple x found", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  -B-+   x",
      "      |   |",
      "      +---+",
      "          x"
    ];
    
    expectPathError(() => run(map), "MULTIPLE_ENDS");
  });
  
  it("should throw MULTIPLE_STARTING_PATHS when @ has multiple valid exits", () => {
    const map = [
      "  @---A---+",
      "  |       |",
      "  x-B-+   C",
      "      |   |",
      "      +---+"
    ];
    
    expectPathError(() => run(map), "MULTIPLE_STARTING_PATHS");
  });
  
  it("should throw FORK_IN_PATH when path has multiple valid continuations", () => {
    const map = [
      "        C",
      "        |",
      "  @---A-+",
      "        |",
      "        D",
      "        x"
    ];
    
    expectPathError(() => run(map), "FORK_IN_PATH");
  });
  
  it("should throw BROKEN_PATH when path leads to empty space", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   ",
      "      |   ",
      "      +---"
    ];
    
    expectPathError(() => run(map), "BROKEN_PATH");
  });
  
  it("should throw BROKEN_PATH when path goes out of bounds", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   C",
      "      |   |",
      "      +---"
    ];
    
    expectPathError(() => run(map), "BROKEN_PATH");
  });
  
  it("should throw FAKE_TURN when + doesn't force a perpendicular change", () => {
    const map = [
      "  @---A-+",
      "        ",
      "        x"
    ];
    
    expectPathError(() => run(map), "FAKE_TURN");
  });
  
  it("should throw error for empty map", () => {
    expect(() => run([])).toThrow("Map must be a non-empty array of strings");
  });
  
  it("should throw error for non-array input", () => {
    expect(() => run("not an array" as any)).toThrow("Map must be a non-empty array of strings");
  });
});
