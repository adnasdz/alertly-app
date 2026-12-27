import { classifyMessage, isNegated } from "./classifyMessage.js";
import { INTENTS } from "./intents.js";
import { LEVELS } from "./keywords.js";
import { toClauses } from "./normalizeText.js";
import {
  AGAIN_WITHOUT_TOPIC,
  INTENT_REPLIES,
  LEVEL_OPENINGS,
  NEGATED_REPLY,
  TOPICS,
  UNABLE_TO_CALL,
  UNCLEAR_REPLIES,
  checkIn,
} from "./responses.js";

const YES_NO_INTENTS = { people: { yes: "peopleNear", no: "noPeople" } };
const QUESTIONS = new Set(["contacted", "policeAdvice"]);

/* Some messages need the matching action buttons even without a danger phrase. */
const MINIMUM_LEVELS = {
  closer: "critical",
  stillThere: "high",
  contacted: "high",
  policeAdvice: "high",
  cannotTalk: "high",
  noPeople: "low",
};

/* These replies stand on their own, and a general step would only bury them. */
const SELF_CONTAINED = new Set(["closer", "online"]);

/** What the assistant remembers during one conversation. */
export const INITIAL_CONTEXT = {
  humanSupport: true,
  level: "none",
  topic: null,
  seen: [],
  used: {},
  pending: null,
  lastReply: "",
};

const rank = (level) => LEVELS.indexOf(level);
const highest = (first, second) => (rank(second) > rank(first) ? second : first);

function findIntent(clauses) {
  return INTENTS.find(({ pattern }) =>
    clauses.some((clause) => {
      const match = pattern.exec(clause);
      return match && !isNegated(clause, match.index);
    }),
  )?.id;
}

/* Walks through a list of replies, never giving the same one twice in a row. */
function pick(context, key, replies) {
  let count = context.used[key] ?? 0;
  if (replies.length > 1 && context.lastReply.includes(replies[count % replies.length])) count += 1;
  context.used = { ...context.used, [key]: count + 1 };
  const reply = replies[count % replies.length];
  return count >= replies.length ? `To recap: ${reply}` : reply;
}

const nextStep = (context, topic) => pick(context, topic, TOPICS[topic].steps);

export function getReply(text, previous) {
  const context = { ...previous };
  const clauses = toClauses(text);
  let { level, categories, negated } = classifyMessage(text);
  let intent = findIntent(clauses);

  if (intent === "yes" || intent === "no") intent = YES_NO_INTENTS[context.pending]?.[intent];

  /* "Should I call the police?" is a question, not an emergency by itself. */
  if (QUESTIONS.has(intent) && categories.every((category) => category === "emergency")) {
    level = "none";
    categories = [];
  }

  if (intent === "safe" && rank(level) <= rank("low")) {
    if (context.level !== "none") context.level = "low";
    level = "none";
    categories = [];
  } else if (intent === "safe") {
    intent = undefined;
  }

  const rose = rank(level) > rank(context.level);
  const newTopic = categories.find((category) => !context.seen.includes(category));
  const topic = newTopic ?? categories[0];
  const parts = [];

  context.level = highest(context.level, level);
  context.level = highest(context.level, MINIMUM_LEVELS[intent] ?? "none");
  context.seen = [...new Set([...context.seen, ...categories])];
  if (topic) context.topic = topic;

  const unableToCall = UNABLE_TO_CALL[context.humanSupport ? "member" : "guest"];
  const ownOpening = TOPICS[topic]?.opening;
  const policeFirst = !ownOpening && rank(level) >= rank("high");

  if (policeFirst || (rose && !ownOpening)) parts.push(`${LEVEL_OPENINGS[level]} ${unableToCall}`);
  else if (rose || (newTopic && TOPICS[newTopic].opening)) parts.push(ownOpening);
  else if (intent === "cannotTalk") parts.push(unableToCall);

  if (intent && INTENT_REPLIES[intent]) parts.push(pick(context, intent, INTENT_REPLIES[intent]));
  if (topic && (newTopic || rose || parts.length === 0)) {
    if (!SELF_CONTAINED.has(intent)) parts.push(nextStep(context, topic));
  }

  if (parts.length === 0) {
    if (negated) parts.push(NEGATED_REPLY);
    else if (context.topic) {
      const followUp = intent === "whatNow" || intent === "again";
      parts.push(
        followUp
          ? nextStep(context, context.topic)
          : pick(context, "checkIn", [
              checkIn(TOPICS[context.topic].label),
              nextStep(context, context.topic),
            ]),
      );
    } else if (intent === "again" || intent === "whatNow") {
      parts.push(pick(context, "again", AGAIN_WITHOUT_TOPIC));
    } else {
      parts.push(pick(context, "unclear", UNCLEAR_REPLIES));
    }
  }

  const reply = parts.join("\n\n");
  context.pending = reply.includes("yes or no") ? "people" : null;
  context.lastReply = reply;
  return { reply, context };
}
