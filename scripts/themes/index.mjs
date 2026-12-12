import * as painted from "./painted.mjs";
import * as terminal from "./terminal.mjs";

export const THEMES = {
  terminal: { statsCard: terminal.statsCard, highlightsCard: terminal.highlightsCard },
  meadow: { statsCard: (s, u) => painted.statsCard("meadow", s, u), highlightsCard: (s, u) => painted.highlightsCard("meadow", s, u) },
  night: { statsCard: (s, u) => painted.statsCard("night", s, u), highlightsCard: (s, u) => painted.highlightsCard("night", s, u) },
  clean: { statsCard: (s, u) => painted.statsCard("clean", s, u), highlightsCard: (s, u) => painted.highlightsCard("clean", s, u) },
};
