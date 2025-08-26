import { Direction, Point, Cell, WalkerState, PathError } from "./lib/types.js";
import { cellAt, getAdjacentPoints, isInBounds, findStart, findEnd } from "./lib/grid.js";

// Utility functions
function charAt(grid: { rows: string[] }, pos: Point): string {
  if (pos.row < 0 || pos.row >= grid.rows.length) return " ";
  if (pos.col < 0 || pos.col >= grid.rows[pos.row].length) return " ";
  return grid.rows[pos.row][pos.col];
}

function connects(ch: string, dir: Direction): boolean {
  switch (ch) {
    case "-": return dir === Direction.Left || dir === Direction.Right;
    case "|": return dir === Direction.Up || dir === Direction.Down;
    case "+": return true;
    case "@": return true;
    case "x": return true;
    case " ": return false;
    default: return /^[A-Z]$/.test(ch); // Letters
  }
}

function opposite(dir: Direction): Direction {
  switch (dir) {
    case Direction.Up: return Direction.Down;
    case Direction.Down: return Direction.Up;
    case Direction.Left: return Direction.Right;
    case Direction.Right: return Direction.Left;
  }
}

function isLetter(ch: string): boolean {
  return /^[A-Z]$/.test(ch);
}

export function getInitialDirection(grid: { rows: string[] }, start: Point): Direction {
  const directions = [Direction.Up, Direction.Down, Direction.Left, Direction.Right];
  const validDirections: Direction[] = [];
  
  for (const dir of directions) {
    const next = getNextPosition(start, dir);
    const chCurr = charAt(grid, start);
    const chNext = charAt(grid, next);
    
    if (chNext === " " || chNext === "x") continue; // Don't start by going to 'x'
    
    if (connects(chCurr, dir) && connects(chNext, opposite(dir))) {
      validDirections.push(dir);
    }
  }
  
  if (validDirections.length === 0) {
    throw new PathError("BROKEN_PATH", "No valid starting direction");
  }
  
  if (validDirections.length > 1) {
    throw new PathError("MULTIPLE_STARTING_PATHS", "Multiple starting paths available");
  }
  
  return validDirections[0];
}

export function isValidDirection(cell: Cell, direction: Direction): boolean {
  if (cell === "x") return false;
  if (cell === " ") return false;
  
  switch (cell) {
    case "-":
      return direction === Direction.Left || direction === Direction.Right;
    case "|":
      return direction === Direction.Up || direction === Direction.Down;
    case "+":
      return true; // + allows all directions
    case "@":
      return true; // @ allows all directions
    default:
      // Letters behave like path characters but can also be turns
      if (/^[A-Z]$/.test(cell)) {
        return true;
      }
      return false;
  }
}

export function getNextDirection(
  grid: { rows: string[] },
  currentPos: Point,
  currentDirection: Direction,
  previousPos: Point
): Direction {
  const chCurr = charAt(grid, currentPos);
  
  // 1. Gather candidate directions (excluding backtracking)
  const directions = [Direction.Up, Direction.Down, Direction.Left, Direction.Right];
  const candidates: Direction[] = [];
  
  for (const dir of directions) {
    const next = getNextPosition(currentPos, dir);
    
    // Skip if next equals previousPos (no backtracking)
    if (previousPos !== null && next.row === previousPos.row && next.col === previousPos.col) {
      continue;
    }
    
    const chNext = charAt(grid, next);
    if (chNext === " ") continue;
    
    // Check symmetric connectivity
    if (connects(chCurr, dir) && connects(chNext, opposite(dir))) {
      candidates.push(dir);
    }
    
    // Special case: allow continuing in same direction even through non-connecting characters
    if (dir === currentDirection && chNext !== " ") {
      // Look further in the same direction to find a connecting character
      let lookAhead = next;
      let foundConnecting = false;
      let maxLookAhead = 5; // Limit to prevent infinite loops
      
      while (maxLookAhead > 0) {
        const lookAheadCell = charAt(grid, lookAhead);
        if (lookAheadCell === " ") break;
        
        if (connects(lookAheadCell, opposite(dir))) {
          foundConnecting = true;
          break;
        }
        
        lookAhead = getNextPosition(lookAhead, dir);
        maxLookAhead--;
      }
      
      if (foundConnecting && !candidates.includes(dir)) {
        candidates.push(dir);
      }
    }
  }
  
  // 2. Special handling for '+' character
  if (chCurr === "+") {
    // First, try to continue in the same direction if possible
    if (candidates.includes(currentDirection)) {
      return currentDirection;
    }
    
    // If we can't go straight, then look for perpendicular turns
    const perpendicular = candidates.filter(dir => {
      return (
        (currentDirection === Direction.Up || currentDirection === Direction.Down) &&
        (dir === Direction.Left || dir === Direction.Right)
      ) || (
        (currentDirection === Direction.Left || currentDirection === Direction.Right) &&
        (dir === Direction.Up || dir === Direction.Down)
      );
    });
    
    if (perpendicular.length === 0) {
      throw new PathError("FAKE_TURN");
    }
    if (perpendicular.length > 1) {
      throw new PathError("FORK_IN_PATH");
    }
    return perpendicular[0];
  }
  
  // 3. For all other characters, try to go straight first
  if (candidates.includes(currentDirection)) {
    return currentDirection;
  }
  
  // 4. If we can't go straight, look for valid turns
  if (candidates.length === 1) {
    return candidates[0];
  }
  
  if (candidates.length === 0) {
    throw new PathError("BROKEN_PATH");
  }
  
  if (candidates.length > 1) {
    throw new PathError("FORK_IN_PATH");
  }
  
  // This should never be reached
  throw new PathError("BROKEN_PATH");
}



export function getNextPosition(pos: Point, direction: Direction): Point {
  switch (direction) {
    case Direction.Up:
      return { row: pos.row - 1, col: pos.col };
    case Direction.Down:
      return { row: pos.row + 1, col: pos.col };
    case Direction.Left:
      return { row: pos.row, col: pos.col - 1 };
    case Direction.Right:
      return { row: pos.row, col: pos.col + 1 };
  }
}

export function collectLetter(state: WalkerState, grid: { rows: string[] }): void {
  const cell = cellAt(grid, state.position);
  if (!/^[A-Z]$/.test(cell)) return;
  
  const key = `${state.position.row}:${state.position.col}`;
  if (!state.visitedLetters.has(key)) {
    state.letters += cell;
    state.visitedLetters.add(key);
  }
}

export function walkPath(grid: { rows: string[] }): WalkerState {
  const start = findStart(grid);
  const end = findEnd(grid);
  
  const state: WalkerState = {
    position: start,
    direction: getInitialDirection(grid, start),
    letters: "",
    path: "",
    visitedLetters: new Set()
  };
  
  let previousPos: Point | null = null;
  const maxSteps = grid.rows.length * Math.max(...grid.rows.map(row => row.length)); // Safety limit
  
  let stepCount = 0;
  
  while (true) {
    const currentCell = cellAt(grid, state.position);
    
    // Add current cell to path
    state.path += currentCell;
    
    // Collect letter if applicable
    collectLetter(state, grid);
    
    // Check if we've reached the end
    if (currentCell === "x") {
      break;
    }
    
    // Safety check to prevent infinite loops
    stepCount++;
    if (stepCount > maxSteps) {
      throw new PathError("BROKEN_PATH", "Path appears to be infinite");
    }
    
    // Get next direction
    if (previousPos !== null) {
      state.direction = getNextDirection(grid, state.position, state.direction, previousPos);
    }
    
    // Move to next position
    previousPos = state.position;
    state.position = getNextPosition(state.position, state.direction);
    
    // Check if next position is valid
    if (!isInBounds(grid, state.position)) {
      throw new PathError("BROKEN_PATH", "Path goes out of bounds");
    }
    
    const nextCell = cellAt(grid, state.position);
    if (nextCell === " ") {
      throw new PathError("BROKEN_PATH", "Path leads to empty space");
    }
  }
  
  return state;
}
