
import { 
  getInitialDirection, 
  isValidDirection, 
  getNextDirection, 
  getNextPosition, 
  collectLetter,
  walkPath
} from "../src/walker.js";
import { Direction, PathError } from "../src/lib/types.js";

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

describe("Walker Logic", () => {
  describe("isValidDirection", () => {
    it("should validate horizontal movement on -", () => {
      expect(isValidDirection("-", Direction.Left)).toBe(true);
      expect(isValidDirection("-", Direction.Right)).toBe(true);
      expect(isValidDirection("-", Direction.Up)).toBe(false);
      expect(isValidDirection("-", Direction.Down)).toBe(false);
    });
    
    it("should validate vertical movement on |", () => {
      expect(isValidDirection("|", Direction.Up)).toBe(true);
      expect(isValidDirection("|", Direction.Down)).toBe(true);
      expect(isValidDirection("|", Direction.Left)).toBe(false);
      expect(isValidDirection("|", Direction.Right)).toBe(false);
    });
    
    it("should allow all directions on +", () => {
      expect(isValidDirection("+", Direction.Up)).toBe(true);
      expect(isValidDirection("+", Direction.Down)).toBe(true);
      expect(isValidDirection("+", Direction.Left)).toBe(true);
      expect(isValidDirection("+", Direction.Right)).toBe(true);
    });
    
    it("should allow all directions on @", () => {
      expect(isValidDirection("@", Direction.Up)).toBe(true);
      expect(isValidDirection("@", Direction.Down)).toBe(true);
      expect(isValidDirection("@", Direction.Left)).toBe(true);
      expect(isValidDirection("@", Direction.Right)).toBe(true);
    });
    
    it("should allow all directions on letters", () => {
      expect(isValidDirection("A", Direction.Up)).toBe(true);
      expect(isValidDirection("Z", Direction.Down)).toBe(true);
      expect(isValidDirection("M", Direction.Left)).toBe(true);
      expect(isValidDirection("X", Direction.Right)).toBe(true);
    });
    
    it("should not allow movement on x or space", () => {
      expect(isValidDirection("x", Direction.Up)).toBe(false);
      expect(isValidDirection(" ", Direction.Up)).toBe(false);
    });
  });
  
  describe("getNextPosition", () => {
    it("should calculate correct next positions", () => {
      const pos = { row: 5, col: 3 };
      
      expect(getNextPosition(pos, Direction.Up)).toEqual({ row: 4, col: 3 });
      expect(getNextPosition(pos, Direction.Down)).toEqual({ row: 6, col: 3 });
      expect(getNextPosition(pos, Direction.Left)).toEqual({ row: 5, col: 2 });
      expect(getNextPosition(pos, Direction.Right)).toEqual({ row: 5, col: 4 });
    });
  });
  
  describe("getInitialDirection", () => {
    it("should find valid initial direction", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      expect(getInitialDirection(grid, { row: 0, col: 2 })).toBe(Direction.Right);
    });
    
    it("should throw MULTIPLE_STARTING_PATHS when multiple valid directions", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "  |       |",
          "  x-B-+   C"
        ]
      };
      
      expect(() => getInitialDirection(grid, { row: 0, col: 2 })).toThrow(PathError);
      expectPathError(() => getInitialDirection(grid, { row: 0, col: 2 }), "MULTIPLE_STARTING_PATHS");
    });
    
    it("should throw BROKEN_PATH when no valid directions", () => {
      const grid = {
        rows: [
          "  @",
          "  x"
        ]
      };
      
      expect(() => getInitialDirection(grid, { row: 0, col: 2 })).toThrow(PathError);
      expectPathError(() => getInitialDirection(grid, { row: 0, col: 2 }), "BROKEN_PATH");
    });
  });
  
  describe("getNextDirection", () => {
    it("should continue straight on path characters", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      const currentPos = { row: 0, col: 3 };
      const previousPos = { row: 0, col: 2 };
      
      expect(getNextDirection(grid, currentPos, Direction.Right, previousPos)).toBe(Direction.Right);
    });
    
    it("should turn at +", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      const currentPos = { row: 0, col: 10 };
      const previousPos = { row: 0, col: 9 };
      
      // At the +, we should turn down to reach the C
      expect(getNextDirection(grid, currentPos, Direction.Right, previousPos)).toBe(Direction.Down);
    });
    
    it("should throw FORK_IN_PATH when multiple valid continuations", () => {
      const grid = {
        rows: [
          "        C",
          "        |",
          "  @---A-+",
          "        |",
          "        D"
        ]
      };
      
      const currentPos = { row: 2, col: 8 };
      const previousPos = { row: 2, col: 7 };
      
      expect(() => getNextDirection(grid, currentPos, Direction.Right, previousPos)).toThrow(PathError);
      expect(() => getNextDirection(grid, currentPos, Direction.Right, previousPos)).toThrow("FORK_IN_PATH");
    });
    
    it("should throw FAKE_TURN when + doesn't force perpendicular change", () => {
      const grid = {
        rows: [
          "  @---A-+",
          "        ",
          "        "
        ]
      };
      
      const currentPos = { row: 0, col: 8 };
      const previousPos = { row: 0, col: 7 };
      
      expect(() => getNextDirection(grid, currentPos, Direction.Right, previousPos)).toThrow(PathError);
      expect(() => getNextDirection(grid, currentPos, Direction.Right, previousPos)).toThrow("FAKE_TURN");
    });
  });
  
  describe("collectLetter", () => {
    it("should collect letters only once per coordinate", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      const state = {
        position: { row: 0, col: 6 },
        direction: Direction.Right,
        letters: "",
        path: "",
        visitedLetters: new Set<string>()
      };
      
      // First visit
      collectLetter(state, grid);
      expect(state.letters).toBe("A");
      expect(state.visitedLetters.has("0:6")).toBe(true);
      
      // Second visit to same coordinate
      collectLetter(state, grid);
      expect(state.letters).toBe("A"); // Should not add again
    });
    
    it("should not collect non-letter characters", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      const state = {
        position: { row: 0, col: 2 },
        direction: Direction.Right,
        letters: "",
        path: "",
        visitedLetters: new Set<string>()
      };
      
      collectLetter(state, grid);
      expect(state.letters).toBe("");
    });
  });
  
  describe("walkPath", () => {
    it("should walk a simple path correctly", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C",
          "      |   |",
          "      +---+"
        ]
      };
      
      const result = walkPath(grid);
      
      expect(result.letters).toBe("ACB");
      expect(result.path).toBe("@---A---+|C|+---+|+-B-x");
    });
    
    it("should handle jagged arrays correctly", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C",
          "      |   |",
          "      +---"
        ]
      };
      
      expect(() => walkPath(grid)).toThrow(PathError);
      expectPathError(() => walkPath(grid), "BROKEN_PATH");
    });
  });
});
