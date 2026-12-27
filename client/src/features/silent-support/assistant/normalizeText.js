/* Words that are worth correcting when the user mistypes them. */
const SAFETY_WORDS = [
  "following", "followed", "stalking", "stalker", "watching", "chasing", "harassing", "harassed",
  "threatening", "threatened", "attacking", "attacked", "assaulted", "assaulting", "knife",
  "weapon", "breaking", "trapped", "kidnapped", "hitting", "beating", "choking", "strangling",
  "stabbing", "shooting", "grabbing", "grabbed", "groping", "touching", "hurting", "forcing",
  "danger", "scared", "unsafe", "suspicious", "uncomfortable", "afraid", "police", "someone",
  "somebody",
];

/* Short forms and misspellings that the one-letter rules below cannot catch. */
const REPLACEMENTS = {
  u: "you", r: "are", ur: "your", pls: "please", plz: "please", halp: "help", hlp: "help",
  hes: "he is", shes: "she is", theyre: "they are", theres: "there is", thats: "that is",
  skared: "scared", nife: "knife", harrasing: "harassing", harrased: "harassed",
  bein: "being", folowed: "followed", knif: "knife", knive: "knife", gn: "gun", attcked: "attacked",
  threatned: "threatened", threatend: "threatened", sucide: "suicide", bleading: "bleeding",
};

/* Real words that are one letter away from a safety word and must never be "corrected". */
const REAL_WORDS = new Set([
  "tapped", "braking", "bating", "beting", "casing", "hating", "herd", "scarred", "sacred",
  "waching", "water", "hurling", "grading", "chocking", "shoting",
]);

function isOneTypoAway(word, target) {
  if (word[0] !== target[0]) return false;

  if (word.length === target.length) {
    const differences = [...word].flatMap((letter, index) => (letter === target[index] ? [] : [index]));
    const [first, second] = differences;
    return (
      differences.length === 2 &&
      second === first + 1 &&
      word[first] === target[second] &&
      word[second] === target[first]
    );
  }

  if (Math.abs(word.length - target.length) !== 1) return false;

  const [shorter, longer] = word.length < target.length ? [word, target] : [target, word];
  let skip = 0;
  while (skip < shorter.length && shorter[skip] === longer[skip]) skip += 1;
  return shorter.slice(skip) === longer.slice(skip + 1);
}

/* Only swapped, missing or extra letters are corrected. Replaced letters cause too many false matches. */
function correctTypo(word) {
  if (word.length < 5 || SAFETY_WORDS.includes(word) || REAL_WORDS.has(word)) return word;
  return SAFETY_WORDS.find((target) => isOneTypoAway(word, target)) ?? word;
}

/** Lowercases, removes punctuation and corrects simple typos. Returns one string per clause. */
export function toClauses(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/\bhe+l+p+\b/g, "help")
    .replace(/\b(can not|cannot)\b/g, "cant")
    .split(/[.!?;,\n]+|\bbut\b/)
    .map((clause) =>
      clause
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        /* A leading "no" answers the assistant. It does not negate what follows. */
        .replace(/^no (?=(?:he|she|they|it|i|im|hes|shes)\b)/, "")
        .split(" ")
        .map((word) => (Object.hasOwn(REPLACEMENTS, word) ? REPLACEMENTS[word] : correctTypo(word)))
        .join(" "),
    )
    .filter(Boolean);
}
