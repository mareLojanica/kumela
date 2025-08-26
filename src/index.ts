import { WalkResult } from "./lib/types.js";
import { validateMap } from "./lib/grid.js";
import { walkPath } from "./walker.js";

export * from "./lib/types.js";
export * from "./lib/grid.js";
export * from "./walker.js";

/**
 * Main function to follow a path in a 2D character map
 * @param map - Array of strings representing the map rows (may be jagged)
 * @returns Object containing collected letters and path characters
 */
export function run(map: string[]): WalkResult {
  if (!Array.isArray(map) || map.length === 0) {
    throw new Error("Map must be a non-empty array of strings");
  }
  
  // Validate all characters in the map
  validateMap({ rows: map });
  
  // Walk the path and collect results
  const result = walkPath({ rows: map });
  
  return {
    letters: result.letters,
    path: result.path
  };
}
