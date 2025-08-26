
import { isValidChar, cellAt, isInBounds, getAdjacentPoints, findStart, findEnd, validateMap } from "../src/lib/grid";
import { PathError } from "../src/lib/types";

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

describe("Grid Utilities", () => {
  describe("isValidChar", () => {
    it("should return true for valid characters", () => {
      expect(isValidChar("@")).toBe(true);
      expect(isValidChar("x")).toBe(true);
      expect(isValidChar("-")).toBe(true);
      expect(isValidChar("|")).toBe(true);
      expect(isValidChar("+")).toBe(true);
      expect(isValidChar(" ")).toBe(true);
      expect(isValidChar("A")).toBe(true);
      expect(isValidChar("Z")).toBe(true);
    });
    
    it("should return false for invalid characters", () => {
      expect(isValidChar("a")).toBe(false);
      expect(isValidChar("z")).toBe(false);
      expect(isValidChar("#")).toBe(false);
      expect(isValidChar("!")).toBe(false);
      expect(isValidChar("1")).toBe(false);
      expect(isValidChar("")).toBe(false);
    });
  });
  
  describe("cellAt", () => {
    const grid = {
      rows: [
        "  @---A---+",
        "          |",
        "  x-B-+   C",
        "      |   |",
        "      +---+"
      ]
    };
    
    it("should return valid characters within bounds", () => {
      expect(cellAt(grid, { row: 0, col: 2 })).toBe("@");
      expect(cellAt(grid, { row: 2, col: 2 })).toBe("x");
      expect(cellAt(grid, { row: 0, col: 6 })).toBe("A");
      expect(cellAt(grid, { row: 2, col: 4 })).toBe("B");
    });
    
    it("should return space for out-of-bounds positions", () => {
      expect(cellAt(grid, { row: -1, col: 0 })).toBe(" ");
      expect(cellAt(grid, { row: 5, col: 0 })).toBe(" ");
      expect(cellAt(grid, { row: 0, col: -1 })).toBe(" ");
      expect(cellAt(grid, { row: 0, col: 20 })).toBe(" ");
      expect(cellAt(grid, { row: 1, col: 20 })).toBe(" "); // jagged array
    });
    
    it("should throw INVALID_CHAR for invalid characters", () => {
      const invalidGrid = {
        rows: ["@---#---"]
      };
      
      expect(() => cellAt(invalidGrid, { row: 0, col: 4 })).toThrow(PathError);
      expectPathError(() => cellAt(invalidGrid, { row: 0, col: 4 }), "INVALID_CHAR");
    });
  });
  
  describe("isInBounds", () => {
    const grid = {
      rows: [
        "  @---A---+",
        "          |",
        "  x-B-+   C"
      ]
    };
    
    it("should return true for positions within bounds", () => {
      expect(isInBounds(grid, { row: 0, col: 0 })).toBe(true);
      expect(isInBounds(grid, { row: 0, col: 10 })).toBe(true);
      expect(isInBounds(grid, { row: 2, col: 0 })).toBe(true);
      expect(isInBounds(grid, { row: 2, col: 10 })).toBe(true);
    });
    
    it("should return false for positions out of bounds", () => {
      expect(isInBounds(grid, { row: -1, col: 0 })).toBe(false);
      expect(isInBounds(grid, { row: 3, col: 0 })).toBe(false);
      expect(isInBounds(grid, { row: 0, col: -1 })).toBe(false);
      expect(isInBounds(grid, { row: 0, col: 11 })).toBe(false);
      expect(isInBounds(grid, { row: 1, col: 11 })).toBe(false); // jagged array
    });
  });
  
  describe("getAdjacentPoints", () => {
    it("should return all four adjacent points", () => {
      const point = { row: 5, col: 3 };
      const adjacent = getAdjacentPoints(point);
      
      expect(adjacent).toEqual([
        { row: 4, col: 3 }, // Up
        { row: 6, col: 3 }, // Down
        { row: 5, col: 2 }, // Left
        { row: 5, col: 4 }  // Right
      ]);
    });
  });
  
  describe("findStart", () => {
    it("should find the start position", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      expect(findStart(grid)).toEqual({ row: 0, col: 2 });
    });
    
    it("should throw MISSING_START when no @ found", () => {
      const grid = {
        rows: [
          "  ---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      expect(() => findStart(grid)).toThrow(PathError);
      expectPathError(() => findStart(grid), "MISSING_START");
    });
    
    it("should throw MULTIPLE_STARTS when multiple @ found", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   @"
        ]
      };
      
      expect(() => findStart(grid)).toThrow(PathError);
      expectPathError(() => findStart(grid), "MULTIPLE_STARTS");
    });
  });
  
  describe("findEnd", () => {
    it("should find the end position", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      expect(findEnd(grid)).toEqual({ row: 2, col: 2 });
    });
    
    it("should throw MISSING_END when no x found", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  -B-+   C"
        ]
      };
      
      expect(() => findEnd(grid)).toThrow(PathError);
      expectPathError(() => findEnd(grid), "MISSING_END");
    });
    
    it("should throw MULTIPLE_ENDS when multiple x found", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  -B-+   x",
          "          x"
        ]
      };
      
      expect(() => findEnd(grid)).toThrow(PathError);
      expectPathError(() => findEnd(grid), "MULTIPLE_ENDS");
    });
  });
  
  describe("validateMap", () => {
    it("should not throw for valid map", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   C"
        ]
      };
      
      expect(() => validateMap(grid)).not.toThrow();
    });
    
    it("should throw INVALID_CHAR for invalid characters", () => {
      const grid = {
        rows: [
          "  @---A---+",
          "          |",
          "  x-B-+   #"
        ]
      };
      
      expect(() => validateMap(grid)).toThrow(PathError);
      expectPathError(() => validateMap(grid), "INVALID_CHAR");
    });
  });
});
