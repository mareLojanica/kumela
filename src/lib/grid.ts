import { Cell, Point, PathError } from "./types.js";

export function isValidChar(char: string): char is Cell {
  if (char === "@" || char === "x" || char === "-" || char === "|" || char === "+" || char === " ") {
    return true;
  }
  return /^[A-Z]$/.test(char);
}

export function cellAt(grid: { rows: string[] }, point: Point): Cell {
  const { row, col } = point;
  
  // Check bounds
  if (row < 0 || row >= grid.rows.length) {
    return " ";
  }
  
  const rowStr = grid.rows[row];
  if (col < 0 || col >= rowStr.length) {
    return " ";
  }
  
  const char = rowStr[col];
  if (!isValidChar(char)) {
    throw new PathError("INVALID_CHAR", `Invalid character '${char}' at position (${row}, ${col})`);
  }
  
  return char;
}

export function isInBounds(grid: { rows: string[] }, point: Point): boolean {
  const { row, col } = point;
  return row >= 0 && row < grid.rows.length && col >= 0 && col < grid.rows[row].length;
}

export function getAdjacentPoints(point: Point): Point[] {
  const { row, col } = point;
  return [
    { row: row - 1, col }, // Up
    { row: row + 1, col }, // Down
    { row, col: col - 1 }, // Left
    { row, col: col + 1 }  // Right
  ];
}

export function findStart(grid: { rows: string[] }): Point {
  let start: Point | null = null;
  
  for (let row = 0; row < grid.rows.length; row++) {
    const col = grid.rows[row].indexOf("@");
    if (col !== -1) {
      if (start !== null) {
        throw new PathError("MULTIPLE_STARTS", "Multiple start positions found");
      }
      start = { row, col };
    }
  }
  
  if (start === null) {
    throw new PathError("MISSING_START", "No start position found");
  }
  
  return start;
}

export function findEnd(grid: { rows: string[] }): Point {
  let end: Point | null = null;
  
  for (let row = 0; row < grid.rows.length; row++) {
    const col = grid.rows[row].indexOf("x");
    if (col !== -1) {
      if (end !== null) {
        throw new PathError("MULTIPLE_ENDS", "Multiple end positions found");
      }
      end = { row, col };
    }
  }
  
  if (end === null) {
    throw new PathError("MISSING_END", "No end position found");
  }
  
  return end;
}

export function validateMap(grid: { rows: string[] }): void {
  for (let row = 0; row < grid.rows.length; row++) {
    for (let col = 0; col < grid.rows[row].length; col++) {
      const char = grid.rows[row][col];
      if (!isValidChar(char)) {
        throw new PathError("INVALID_CHAR", `Invalid character '${char}' at position (${row}, ${col})`);
      }
    }
  }
}
