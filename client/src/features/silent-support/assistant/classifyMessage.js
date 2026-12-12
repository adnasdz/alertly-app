import { CATEGORIES, LEVELS } from "./keywords.js";
import { toClauses } from "./normalizeText.js";

const NEGATIONS = new Set([
  "not", "no", "never", "nobody", "noone", "nothing", "isnt", "arent", "wasnt", "werent", "dont",
  "doesnt", "didnt", "havent", "hasnt", "aint", "without", "stopped", "longer", "nor",
]);

/* Words that may sit between a negation and the phrase it cancels, as in "not being followed". */
const FILLERS = new Set([
  "a", "an", "the", "any", "one", "anyone", "anybody", "someone", "is", "am", "are", "be", "being",
  "been", "getting", "to", "in", "have", "has", "having", "got", "really", "actually", "currently",
  "think", "feel", "feeling", "there", "holding", "carrying", "trying",
]);

/* Stories and dreams are not something happening now. */
const FICTION = /\b(?:in|about) (?:a|the|this|my) (?:movie|film|book|video game|tv show|series|dream|nightmare)\b(?! (?:theat|cinema|store|shop))/;

export function isNegated(clause, matchIndex) {
  const before = clause.slice(0, matchIndex).trim().split(" ").reverse();
  const word = before.find((candidate) => !FILLERS.has(candidate));
  return NEGATIONS.has(word);
}

function findMatch(clause, patterns) {
  let negated = false;

  for (const pattern of patterns) {
    const match = pattern.exec(clause);
    if (!match) continue;
    if (!isNegated(clause, match.index)) return { found: true, negated };
    negated = true;
  }

  return { found: false, negated };
}

/** Returns the highest severity level found in a message, plus the matched category ids. */
export function classifyMessage(text) {
  const categories = new Set();
  let level = "none";
  let negated = false;

  for (const clause of toClauses(text)) {
    if (FICTION.test(clause)) continue;

    for (const category of CATEGORIES) {
      const match = findMatch(clause, category.patterns);
      negated ||= match.negated;
      if (!match.found) continue;

      categories.add(category.id);
      if (LEVELS.indexOf(category.level) > LEVELS.indexOf(level)) level = category.level;
    }
  }

  return { level, categories: [...categories], negated: level === "none" && negated };
}
