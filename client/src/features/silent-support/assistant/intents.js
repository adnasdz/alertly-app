/*
  What the user is asking or reporting, besides the danger phrases in keywords.js.
  Patterns run against the same normalised text. Order matters: earlier intents win.
*/
const intent = (id, pattern) => ({ id, pattern });

export const INTENTS = [
  intent("contacted", /\b(?:did|have) you (?:call|contact|tell|alert)|police (?:coming|on the way)|call (?:the )?(?:police|cops) for me/),
  intent("closer", /\b(?:getting|coming) (?:closer|towards|at me)|right behind me|almost (?:here|at me)|(?:found me|is back|came back)\b/),
  intent("safe", /\b(?:(?:i am|im) (?:safe|ok|okay|fine|away)\b|(?:he|she|they|it) (?:is |are )?(?:gone|left|went away|stopped)\b|got (?:away|home)\b|no longer (?:following|being followed|there))/),
  intent("stillThere", /\bstill (?:here|there|following|outside|watching|around|behind)|not (?:gone|leaving|stopping)|(?:wont|didnt) (?:stop|leave|go away)\b/),
  intent("noPeople", /\b(?:nobody|no one) (?:is )?(?:around|here|near|else)|(?:street|road|area|place) is (?:empty|dark|quiet)|no (?:shop|place|people)\b|nowhere to go|(?:i am|im) (?:all )?alone/),
  intent("inPublic", /\b(?:i am|im) (?:now )?(?:in|at|inside|on) (?:a |the )?(?:shop|store|cafe|restaurant|mall|station|bus|tram|train|pharmacy|bar|club|public)/),
  intent("atHome", /\b(?:i am|im) (?:at home|home\b|inside (?:my|the) (?:house|home|flat|apartment|room))/),
  intent("cannotTalk", /\bcant (?:talk|speak|call|make a (?:call|sound)|say anything)|(?:be|stay|keep) quiet|(?:he|she|they) (?:can|will) hear/),
  intent("battery", /\bbattery\b|phone (?:is )?(?:dying|almost dead)/),
  intent("location", /\b(?:my |share |send |sharing )location|where i am|where am i/),
  intent("policeAdvice", /\b(?:should|can|do|how do) i (?:call|report|contact)|what (?:do|should|can) i (?:say|tell)|how (?:do|can) i report/),
  intent("goHome", /\b(?:should|can|shall) i (?:just )?(?:go|walk|run|head) home/),
  intent("trusted", /\b(?:call|text|tell|message) (?:a |my )?(?:friend|mom|mum|dad|family|sister|brother|someone i trust)|trusted contact/),
  intent("evidence", /\bevidence|screenshots?\b|\brecord(?:ing)?\b|\bproof\b/),
  intent("online", /\b(?:online|instagram|facebook|snapchat|tiktok|social media|dms?)\b|(?:texting|messaging) me/),
  intent("calm", /\bcalm down|cant breathe\b(?! (?:he|she|they))|shaking|how (?:do|can) i (?:stay )?calm|panick?ing|panic attack/),
  intent("whoAreYou", /\b(?:are you (?:a )?(?:real|human|person|bot|robot)|who are you|what are you)/),
  intent("again", /^(?:please )?(?:try )?again$|\brepeat\b|say (?:that|it) again|already said|same (?:answer|thing)|dont understand|what do you mean|(?:not|isnt) helpful|doesnt help/),
  intent("whatNow", /\bwhat (?:should|can|do) i do|what now|what next|what else|tell me what to do|how can you help|(?:need|some|any) advice/),
  intent("better", /\b(?:i )?(?:feel|feeling) (?:better|calmer)/),
  intent("thanks", /\b(?:thank you|thanks|thx)\b/),
  intent("greeting", /^(?:hi|hello|hey|good (?:morning|evening|night))\b/),
  intent("yes", /^(?:yes|yeah|yep|y|sure)$/),
  intent("no", /^(?:no|nope|n)$/),
];
