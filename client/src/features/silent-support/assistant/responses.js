/* Everything the Safety Assistant says. The logic that chooses between these is in replyEngine.js. */
import { POLICE_NUMBER } from "../../safety/constants.js";

export const GREETING =
  "Hi, I’m an automated safety assistant, not a person. Tell me in a few words what is happening.";

const ASK_PEOPLE = "Are there other people near you? You can answer yes or no.";

export const LEVEL_OPENINGS = {
  critical: `⚠️ You may be in immediate danger. Call ${POLICE_NUMBER} now if you can. Get away and toward other people if it is safe to move.`,
  high: `This sounds serious, and you’re right to act on it. If the danger feels close, call ${POLICE_NUMBER}.`,
  low: "It’s okay to feel this way, and you did well to say it.",
};

/* One entry per category: the first step, then further steps for follow-up messages. */
export const TOPICS = {
  weapon: {
    label: "the weapon",
    steps: [
      "Do not try to take the weapon or argue. Put distance and solid objects between you.",
      "If you can’t get away, stay calm, keep your hands visible and give up belongings without resisting.",
      "Once you are out of reach, keep moving to where other people are and call from there.",
    ],
  },
  violence: {
    label: "the violence",
    steps: [
      "Protect your head and neck, shout for help if it is safe, and get away the moment you can.",
      "Head for an exit or other people. Leave your things behind if you need to.",
      "When you are clear, get medical help even if the injury seems small.",
    ],
  },
  sexualAssault: {
    label: "what is happening to you",
    steps: [
      "This is not your fault. Make noise if it is safe and get to other people.",
      "Your safety comes first. Do whatever keeps you alive, and leave as soon as you can.",
      "Afterwards, if you can, don’t wash or change yet and see a doctor. You can report it whenever you are ready.",
    ],
  },
  trapped: {
    label: "being trapped",
    steps: [
      "Stay as calm as you can, keep your phone hidden and on silent, and watch for a way out.",
      "Note where you are: sounds, windows, street names. Send those details to someone you trust.",
      "Don’t take a risk to escape while you are being watched. Wait for a safer moment.",
    ],
  },
  breakIn: {
    label: "the break-in",
    steps: [
      "Lock yourself in a room, stay away from the door and keep quiet. Do not confront them.",
      "Push something heavy against the door, silence your phone and keep the light off.",
      "Stay where you are until police arrive or you are certain the way out is clear.",
    ],
  },
  emergency: {
    label: "the emergency",
    steps: [
      `Call ${POLICE_NUMBER}. Say where you are first, then what is happening.`,
      "Keep your phone in your hand and move toward people or a locked room.",
      "If you can’t speak, send your location to someone you trust and ask them to call for you.",
    ],
  },
  following: {
    label: "being followed",
    steps: [
      `Don’t go home yet. Head for a busy, well-lit place such as a shop or café. ${ASK_PEOPLE}`,
      "Cross the street or change direction once to check. If they do the same, go straight inside somewhere open.",
      "Tell staff plainly: “Someone is following me. Can I wait here?” Then call a trusted person to collect you.",
      "Remember what they look like and which way they came. It helps if you report it.",
    ],
  },
  suspicious: {
    label: "the person watching or waiting",
    steps: [
      "Stay where other people are. If you are indoors, lock doors and windows and don’t open up.",
      "Don’t go out to check. Tell a neighbour or friend what you see and ask them to stay in touch.",
      "Write down the time, description and any number plate. Report it if it happens again.",
    ],
  },
  harassment: {
    label: "the harassment",
    steps: [
      `Move close to other people or staff and say clearly that you need help. ${ASK_PEOPLE}`,
      "You don’t have to be polite. A loud “Stop, leave me alone” gets people’s attention.",
      "Note the time, place and description while it is fresh, then report it when you are safe.",
    ],
  },
  threats: {
    label: "the threats",
    steps: [
      "Take the threat seriously. Avoid being alone with this person and don’t argue back.",
      "Keep messages and screenshots as evidence, and tell someone you trust today.",
      `You can report threats to the police. If they say they are coming, call ${POLICE_NUMBER} straight away.`,
    ],
  },
  domestic: {
    label: "the situation at home",
    steps: [
      "You deserve to feel safe at home. Keep your phone charged and agree a code word with someone you trust.",
      "Pack or set aside keys, documents and money where you can reach them quickly.",
      "In an argument, stay near an exit and away from the kitchen. The SOS helplines in Resources can plan with you.",
    ],
  },
  distress: {
    label: "what is happening",
    steps: [
      `I’m with you. If you are in danger now, call ${POLICE_NUMBER}. Tell me in a few words what is happening.`,
      "First get some distance or lock a door. Then tell me who or what is frightening you.",
      "Press Human Support to type with a person, or send your location to someone you trust.",
    ],
  },
  feeling: {
    label: "how you feel",
    steps: [
      "Stay near other people, keep your phone in reach and tell someone you trust where you are. What is making you feel this way?",
      "Trust that feeling. Choose lit, busy streets, keep headphones out and have your keys ready.",
      "You could ask someone to stay on the phone with you until you arrive, or to meet you on the way.",
      "If it helps to talk to a person, Human Support is one tap away.",
    ],
  },
};

export const INTENT_REPLIES = {
  contacted: [
    `I haven’t contacted anyone and I can’t call for you. Tap Call police or dial ${POLICE_NUMBER}.`,
    `No one has been contacted by this assistant. Only you can place the call to ${POLICE_NUMBER}.`,
  ],
  closer: [
    `Act now. Go into the nearest open place or toward any people, make noise, and call ${POLICE_NUMBER}.`,
    `Don’t wait to be sure. Shout for help, run to other people and call ${POLICE_NUMBER}.`,
  ],
  stillThere: [
    `Since it hasn’t stopped, don’t handle this alone. Get inside somewhere with people and call ${POLICE_NUMBER}.`,
    "Stay inside where you are safest and ask someone to come to you. Don’t leave on your own.",
    "Keep a note of the time and what they do, and send your location to someone you trust.",
  ],
  safe: [
    "I’m really glad you’re safe for now. Stay where you are for a while and let someone you trust know.",
    "Good. When you feel ready, write down what happened while you remember it. I’m here if it starts again.",
  ],
  noPeople: [
    `Head toward light and traffic, or the nearest open business or petrol station. Call someone while you walk, and ${POLICE_NUMBER} if they come near.`,
    "If there is nowhere to go, stay on the phone, say your location aloud and be ready to make noise.",
  ],
  peopleNear: [
    "Good. Stay close to them, and tell one person clearly what is happening and ask them to stay with you.",
  ],
  inPublic: [
    "Good choice. Stay inside, tell a member of staff what is happening and arrange a lift instead of walking.",
    "Stay near the staff or driver. Don’t leave until someone you trust is with you or you are sure it is clear.",
  ],
  atHome: [
    "Lock the door and windows, close the curtains and don’t open to anyone you don’t expect. Tell someone you are home.",
    "Keep your phone charged and next to you. If you hear someone trying to get in, lock yourself in a room and call.",
  ],
  cannotTalk: [
    "You don’t need to speak. Silence your phone, keep typing here or in Human Support, and text your location to someone you trust so they can call for you.",
    `Agree with a trusted person that a short word means “call ${POLICE_NUMBER} for me”, and send it with your location.`,
  ],
  battery: [
    "Send your location to someone you trust now, turn on battery saver and lower the brightness.",
    "Keep what’s left for calling. Tell someone where you are heading so they know if you go quiet.",
  ],
  location: [
    "Use the Share location button when it appears below. It only makes a link; you choose who receives it.",
    "In Human Support you can send your location with the pin button if sharing is turned on in Settings.",
  ],
  policeAdvice: [
    `If you feel in danger, yes, call ${POLICE_NUMBER}. Say where you are, what is happening, what the person looks like and whether there is a weapon.`,
    "You can also report it later at a police station. Bring dates, messages, photos and the names of witnesses.",
  ],
  goHome: [
    "Not if someone might be following or waiting. Go somewhere with people first and get someone you trust to take you home.",
  ],
  trusted: [
    "Yes, do that. Tell them where you are, what is happening, and what you want them to do if you stop replying.",
    "The Feeling Unsafe? button at the top can call your saved emergency contact.",
  ],
  evidence: [
    "Save messages, take screenshots and note dates, times and places. Only photograph or record a person if it doesn’t put you at risk.",
  ],
  online: [
    "Don’t reply. Screenshot the messages with the date and name, then block and report the account.",
    `If they mention where you are or threaten to come, treat it as real and call ${POLICE_NUMBER}.`,
  ],
  calm: [
    "Breathe in for 4 counts, hold for 4, out for 6. Do it three times, then look for the nearest safe place or person.",
    "Press your feet into the ground and name three things you can see. You only need to do the next small step.",
  ],
  whoAreYou: [
    "I’m an automated assistant that follows simple rules, so I can miss things. For a person, use Human Support.",
  ],
  better: ["I’m glad. Keep someone informed until you are somewhere you feel fully safe."],
  thanks: ["You’re welcome. I’m here if anything changes."],
  greeting: ["Hello. What is going on? A few words are enough."],
};

export const NEGATED_REPLY = `Okay, I’m glad that isn’t happening. If something else is worrying you, tell me, and call ${POLICE_NUMBER} in an emergency.`;

export const UNCLEAR_REPLIES = [
  "I didn’t quite catch that. Is someone near you, following you, threatening you, or do you just feel uneasy?",
  `You can say it simply, for example “a man is waiting outside”. In danger, call ${POLICE_NUMBER}.`,
  "I may not be able to understand this. A person can help in Human Support.",
];

export const AGAIN_WITHOUT_TOPIC = [
  "Let me put it simply: tell me who is worrying you and where you are, and I’ll give you one step at a time.",
  `Three things that help in most situations: go where people are, tell someone you trust, call ${POLICE_NUMBER} if in danger.`,
];

export const checkIn = (label) =>
  `About ${label}: is it getting worse, the same, or over? Tell me what changed.`;
