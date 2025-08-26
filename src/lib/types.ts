export type UppercaseLetter = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z";
export type Cell = "@" | "x" | "-" | "|" | "+" | " " | UppercaseLetter;

export interface Point {
  row: number;
  col: number;
}

export enum Direction {
  Up = "Up",
  Down = "Down",
  Left = "Left",
  Right = "Right"
}

export interface WalkResult {
  letters: string;
  path: string;
}

export interface MapGrid {
  rows: string[];
}

export class PathError extends Error {
  constructor(
    public code:
      | "INVALID_CHAR"
      | "MISSING_START"
      | "MISSING_END"
      | "MULTIPLE_STARTS"
      | "MULTIPLE_ENDS"
      | "MULTIPLE_STARTING_PATHS"
      | "FORK_IN_PATH"
      | "BROKEN_PATH"
      | "FAKE_TURN",
    message?: string
  ) {
    super(message ?? code);
    this.name = "PathError";
  }
}

export interface WalkerState {
  position: Point;
  direction: Direction;
  letters: string;
  path: string;
  visitedLetters: Set<string>; // "row:col" format
}
