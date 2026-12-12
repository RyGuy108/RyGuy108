import * as painted from "./painted.mjs";
import * as terminal from "./terminal.mjs";

export const THEMES = {
  terminal: { statsCard: terminal.statsCard, wrappedCard: terminal.wrappedCard },
  meadow: { statsCard: (s, u) => painted.statsCard("meadow", s, u), wrappedCard: (s, u) => painted.wrappedCard("meadow", s, u) },
  night: { statsCard: (s, u) => painted.statsCard("night", s, u), wrappedCard: (s, u) => painted.wrappedCard("night", s, u) },
  clean: { statsCard: (s, u) => painted.statsCard("clean", s, u), wrappedCard: (s, u) => painted.wrappedCard("clean", s, u) },
};
