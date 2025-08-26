# Path Following Solution

A clean, well-tested TypeScript solution for following character paths in 2D maps, collecting letters along the way.

## Features

- Follows paths in jagged 2D character arrays
- Collects uppercase letters (A-Z) encountered on the path
- Handles complex turn rules and intersection logic
- Comprehensive error handling with descriptive messages
- Full test coverage with acceptance and unit tests
- CLI interface for easy testing

## Installation

```bash
npm install
```

## Usage

### Programmatic API

```typescript
import { run } from "./src/index.js";

const map = [
  "  @---A---+",
  "          |",
  "  x-B-+   C",
  "      |   |",
  "      +---+",
];

const result = run(map);
console.log(result.letters); // "ACB"
console.log(result.path); // "@---A---+|C|+---+|+-B-x"
```

### CLI Interface

Run with built-in examples:

```bash
npm run build
npm start -- --example 1
npm start -- --example 2
# ... up to example 6
```

Run with a custom map file:

```bash
npm start -- --file path/to/map.txt
```

Show help:

```bash
npm start -- --help
```

## Testing

Run all tests:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:run
```

## Project Structure

```
src/
├── lib/
│   ├── types.ts      # Type definitions and error classes
│   └── grid.ts       # Grid utilities and bounds checking
├── walker.ts         # Core path following logic
├── index.ts          # Main public API
└── cli.ts            # Command line interface

tests/
├── acceptance.test.ts # Acceptance tests for all examples
├── errors.test.ts     # Error handling tests
├── grid.test.ts       # Grid utility tests
└── walker.test.ts     # Walker logic tests
```

## API Reference

### `run(map: string[]): WalkResult`

Main function that processes a 2D character map.

**Parameters:**

- `map`: Array of strings representing map rows (may be jagged)

**Returns:**

- `letters`: String of collected uppercase letters in order of discovery
- `path`: String of all characters visited in traversal order

**Throws:**

- `PathError` with specific error codes for invalid maps

### Error Types

- `INVALID_CHAR`: Disallowed character in map
- `MISSING_START`: No '@' found in map
- `MISSING_END`: No 'x' found in map
- `MULTIPLE_STARTS`: Multiple '@' found
- `MULTIPLE_ENDS`: Multiple 'x' found
- `MULTIPLE_STARTING_PATHS`: '@' has multiple valid exits
- `FORK_IN_PATH`: Path has ambiguous continuation
- `BROKEN_PATH`: Path leads to dead end or out of bounds
- `FAKE_TURN`: '+' doesn't force perpendicular direction change

## Path Following Rules

1. **Start**: Begin at '@' character
2. **Movement**: Move in four directions (up, down, left, right)
3. **Path Characters**:
   - `-`: Horizontal movement only
   - `|`: Vertical movement only
   - `+`: Must turn (change direction)
   - Letters (A-Z): Behave like path characters but can also act as turns
4. **Collection**: Collect uppercase letters when first visiting their coordinate
5. **End**: Stop at 'x' character
6. **Jagged Arrays**: Out-of-bounds positions treated as spaces

## Examples

The solution includes 6 built-in examples demonstrating various path scenarios:

1. **Basic**: Simple path with turns
2. **Intersections**: Going straight through intersections
3. **Letter Turns**: Letters found on turn points
4. **No Duplicates**: Avoiding duplicate letter collection
5. **Compact Space**: Maintaining direction in tight spaces
6. **Early End**: Ignoring content after 'x'

## Development

Build the project:

```bash
npm run build
```

The solution is written in TypeScript with:

- Strict type checking
- Comprehensive error handling
- Small, focused functions
- Clear separation of concerns
- High test coverage
