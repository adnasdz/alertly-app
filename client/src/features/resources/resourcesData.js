import { POLICE_NUMBER } from "../safety/constants.js";

export const PRIMARY_HELPLINE = {
  name: "SOS Sarajevo",
  region: "Sarajevo Canton",
  number: "033 222 000",
  tel: "033222000",
  description:
    "SOS red line run by the Foundation of Local Democracy for urgent interventions and placement in the Safe House in Sarajevo.",
  tags: ["24 hours", "You can call anonymously", "Safe House placement"],
};

export const HELPLINES = [
  {
    name: "Police",
    region: "All of Bosnia and Herzegovina",
    number: POLICE_NUMBER,
    tel: POLICE_NUMBER,
    icon: "siren",
    description: "Immediate danger. Urgent on-the-spot intervention.",
  },
  {
    name: "SOS Helpline",
    region: "Federation of BiH",
    number: "1265",
    tel: "1265",
    icon: "headset",
    description:
      "Psychological support, legal information, risk assessment and safe house coordination.",
  },
  {
    name: "SOS Helpline",
    region: "Republika Srpska",
    number: "1264",
    tel: "1264",
    icon: "headset",
    description:
      "Counselling, support and information on protecting women and children who experience violence.",
  },
];

export const GUIDE_GROUPS = [
  {
    title: "If it’s happening now",
    guides: [
      {
        id: "feeling-unsafe",
        title: "Feeling unsafe?",
        description: "What to do when something doesn’t feel right.",
        steps: [
          "Trust your instinct. You don’t need proof to leave or ask for help.",
          "Move toward other people: a shop, café, pharmacy or busy street.",
          "Use Feeling Unsafe? at the top of the screen to call your contact or the police.",
          `If you are in immediate danger, call ${POLICE_NUMBER} and say where you are first.`,
        ],
      },
      {
        id: "followed",
        title: "Is someone following you?",
        description: "How to check, and what to do in the first minute.",
        steps: [
          "Cross the street or change direction and see whether they do the same.",
          "Keep walking toward busy, well-lit places. Don’t go home.",
          "Go inside somewhere with staff and tell them you think you’re being followed.",
          "Call someone and say where you are, even if you pretend it’s casual.",
          `Call ${POLICE_NUMBER} if it continues or you feel threatened.`,
        ],
      },
      {
        id: "ride",
        title: "Uneasy in a taxi or ride",
        description: "Stay in control when a journey feels wrong.",
        steps: [
          "Call someone and say out loud where you are and when you’ll arrive.",
          "Ask to get out somewhere busy. You don’t have to explain why.",
          `If the driver won’t stop or leaves the route, call ${POLICE_NUMBER}.`,
        ],
      },
      {
        id: "harassment",
        title: "Harassment in public",
        description: "On the street or on public transport.",
        steps: [
          "Create distance: change seats, move near the driver or step into a shop.",
          "Ask one specific person for help: “Can you stand with me?”",
          "You don’t have to respond to the harasser. Your safety comes first.",
        ],
      },
      {
        id: "home",
        title: "Unsafe at home",
        description: "When the danger is someone you live with.",
        steps: [
          "Go to a room with a way out. Avoid kitchens and bathrooms if you can.",
          `Call ${POLICE_NUMBER}, or text someone you trust your agreed code word.`,
          "When it’s safe, call an SOS line. They can help arrange a safe place to stay.",
        ],
      },
    ],
  },
  {
    title: "Before and after",
    guides: [
      {
        id: "safety-plan",
        title: "Make a quick safety plan",
        description: "Prepare once so decisions are easier later.",
        steps: [
          "Choose one trusted person and save them as your emergency contact.",
          "Agree on a code word that means “call me, I need help”.",
          "Keep your phone charged and know your nearest safe place.",
        ],
      },
      {
        id: "walking-home",
        title: "Walking home alone",
        description: "Small habits that lower risk.",
        steps: [
          "Share your location link before you leave.",
          "Keep one earbud out and your phone in hand.",
          "Prefer main roads, even if the route is longer.",
        ],
      },
      {
        id: "trusted-person",
        title: "Talking to someone you trust",
        description: "Reaching out is a strong first step.",
        steps: [
          "Start simply: “I don’t feel safe and need help.”",
          "Say what you need: a call, a pickup, or company.",
          "If it’s unsafe to talk, send your location link instead.",
        ],
      },
      {
        id: "after-incident",
        title: "After an incident",
        description: "Look after yourself and keep a record.",
        steps: [
          "Move to a safe place and contact someone you trust.",
          "Write down time, place and details while you remember them.",
          "Consider reporting it to police, whenever you feel ready.",
        ],
      },
    ],
  },
];
