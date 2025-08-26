import { run } from "../src/index";

describe("Acceptance Tests", () => {
  it("Example 1: Basic", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   C",
      "      |   |",
      "      +---+"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("ACB");
    expect(result.path).toBe("@---A---+|C|+---+|+-B-x");
  });
  
  it("Example 2: Go straight through intersections", () => {
    const map = [
      "  @",
      "  | +-C--+",
      "  A |    |",
      "  +---B--+",
      "    |      x",
      "    |      |",
      "    +---D--+"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("ABCD");
    expect(result.path).toBe("@|A+---B--+|+--C-+|-||+---D--+|x");
  });
  
  it("Example 3: Letters may be found on turns", () => {
    const map = [
      "  @---A---+",
      "          |",
      "  x-B-+   |",
      "      |   |",
      "      +---C"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("ACB");
    expect(result.path).toBe("@---A---+|||C---+|+-B-x");
  });
  
  it("Example 4: Do not collect a letter from the same location twice", () => {
    const map = [
      "     +-O-N-+",
      "     |     |",
      "     |   +-I-+",
      " @-G-O-+ | | |",
      "     | | +-+ E",
      "     +-+     S",
      "             |",
      "             x"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("GOONIES");
    expect(result.path).toBe("@-G-O-+|+-+|O||+-O-N-+|I|+-+|+-I-+|ES|x");
  });
  
  it("Example 5: Keep direction, even in a compact space", () => {
    const map = [
      " +-L-+",
      " |  +A-+",
      "@B+ ++ H",
      " ++    x"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("BLAH");
    expect(result.path).toBe("@B+++B|+-L-+A+++A-+Hx");
  });
  
  it("Example 6: Ignore stuff after end of path", () => {
    const map = [
      "  @-A--+",
      "       |",
      "       +-B--x-C--D"
    ];
    
    const result = run(map);
    
    expect(result.letters).toBe("AB");
    expect(result.path).toBe("@-A--+|+-B--x");
  });
});
