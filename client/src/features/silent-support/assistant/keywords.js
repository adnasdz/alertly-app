/*
  Phrase categories for the Safety Assistant. Patterns run against normalised text:
  lowercase, no punctuation or apostrophes ("can't" is "cant").
*/
export const LEVELS = ["none", "low", "high", "critical"];

const WHO =
  "(?:he|she|they|someone|somebody|man|guy|woman|person|stranger|men|ex|boyfriend|girlfriend|husband|wife|partner|dad|father|mom|mother|brother|boss)";
const IS = "(?: is| are| was| keeps| keep| has been| just| started)?";
const PARTNER = "(?:ex|boyfriend|girlfriend|husband|wife|partner|dad|father|stepdad|mom|mother|brother)";
const WEAPON = "(?:knife|gun|weapon|pistol|blade|machete|firearm)";
const INTENT = "(?:going to|gonna|trying to|tries to|wants to|about to|will)";
const PLACE = "(?:house|home|flat|apartment|room|door|window|building)";

function phrases(...sources) {
  return sources.map((source) => new RegExp(`\\b(?:${source})\\b`));
}

export const CATEGORIES = [
  {
    id: "weapon",
    level: "critical",
    patterns: phrases(
      `${WHO}(?: (?:just|also|now|really|actually|has|is))? (?:has|have|got|holding|holds|pulled|pulling|carrying|with|pointing|pointed)(?: out)?(?: a| an| the| his| her)? ${WEAPON}`,
      `${WHO} (?:is )?(?:holding|carrying|pointing) (?:a |an |the )?${WEAPON}`,
      `(?:has|holding|pulled|pointing)(?: out)? (?:a|an) ${WEAPON}`,
      `${WEAPON} (?:at|to) (?:me|my)`,
      `^(?:help )?(?:a |he |she )?${WEAPON}(?: help)?`,
    ),
  },
  {
    id: "violence",
    level: "critical",
    patterns: phrases(
      "(?:attacking|attacks|attacked|assaulting|assaulted|stabbing|stabbed|strangling|strangled|choking|shooting at) (?:me|us)",
      "(?:being|getting) (?:attacked|assaulted|beaten|choked|strangled|stabbed|hit)",
      `${WHO}${IS} (?:hitting|hits|hit|beating|beats|punching|punched|kicking|kicked|hurting|hurts|hurt|forcing|forces|forced|dragging|dragged|grabbing|grabbed) (?:me|us)`,
      `${INTENT} (?:kill|hurt|stab|shoot|attack|beat|hit) (?:me|us)`,
      "(?:hitting|beating|punching|kicking|forcing|dragging) me",
    ),
  },
  {
    id: "sexualAssault",
    level: "critical",
    patterns: phrases(
      "(?:rape|raped|raping|rapes) (?:me|us)",
      "(?:being|been|getting) (?:raped|sexually assaulted)",
      "(?:trying|going|wants) to rape",
      "(?:sexually assaulting|sexually assaulted) me",
      "forcing (?:himself|herself|themselves) on me",
    ),
  },
  {
    id: "trapped",
    level: "critical",
    patterns: phrases(
      "(?:i am|im) (?:trapped|locked in|kidnapped|being kidnapped|being held)",
      "trapped (?:in|inside)|i am stuck with him|im stuck with him",
      "cant (?:escape|get away from (?:him|her|them)|get out of (?:the|this|his|her|their) (?:car|room|house|flat|apartment))",
      "(?:wont|will not|not) let(?:ting)? me (?:leave|out|go$)",
      "locked me (?:in|inside|up)",
      "kidnapped me|kidnapping me|being kidnapped|took me against my will",
    ),
  },
  {
    id: "breakIn",
    level: "critical",
    patterns: phrases(
      `(?:breaking|braking) (?:into|in to) (?:my|the|our) ${PLACE}`,
      `${WHO}(?: is| are)? (?:breaking in|broke in|broke into)`,
      `(?:breaking|kicking|forcing) (?:down |open )?(?:my|the|our) (?:door|window)`,
      `${WHO} (?:is|are) (?:in|inside) my (?:house|home|flat|apartment)`,
    ),
  },
  {
    id: "emergency",
    level: "critical",
    patterns: phrases(
      "(?:in )?(?:immediate|serious) danger|my life is in danger|i am in danger|im in danger",
      "threaten(?:ed|ing|s)? to (?:kill|stab|shoot|hurt)",
      "sos|call (?:the )?(?:police|cops|ambulance)|(?:need|send) (?:the )?(?:police|cops)",
    ),
  },
  {
    id: "following",
    level: "high",
    patterns: phrases(
      "follow(?:ing|s|ed)? (?:me|us)(?! on (?:instagram|twitter|tiktok|facebook|social))",
      "(?:being|am|im|getting) (?:followed|stalked|chased)",
      "(?:stalking|stalks|stalked|chasing|chases|chased) (?:me|us)",
      "(?:have|got) a stalker|my stalker",
    ),
  },
  {
    id: "suspicious",
    level: "high",
    patterns: phrases(
      "watching (?:me|us|my (?:house|home|flat|apartment|window))",
      `(?:waiting|standing|parked|lurking|hiding) (?:outside|near|by|behind) (?:of )?(?:my|the|our) ${PLACE}`,
      `${WHO}(?: is| are)? (?:waiting|standing|lurking|hiding) (?:for me|outside)`,
      "(?:trying|tries) to (?:approach|get close to|corner|grab) me",
      "(?:approaching|cornering|cornered) me",
      "(?:strange|suspicious|creepy|weird) (?:man|guy|person|car|van)",
    ),
  },
  {
    id: "harassment",
    level: "high",
    patterns: phrases(
      "harass(?:ing|es|ed)? (?:me|us)|(?:being|getting|am|im) harassed",
      "(?:wont|will not|doesnt|not) (?:leave|leaving) me alone",
      `${WHO}${IS} (?:touching|touches|touched|groping|groped|gropes|kissed|kissing) me`,
      "(?:groping|groped) me|(?:being|getting) groped|touched me without",
      "catcall(?:ing|ed|s)?|keeps (?:texting|calling|messaging|bothering) me",
    ),
  },
  {
    id: "threats",
    level: "high",
    patterns: phrases(
      "threaten(?:ing|ed|s)? (?:me|us)|(?:being|getting) threatened",
      "(?:intimidating|blackmailing|blackmails|blackmailed) me",
    ),
  },
  {
    id: "domestic",
    level: "high",
    patterns: phrases(
      `(?:scared|afraid|frightened|terrified) of my ${PARTNER}`,
      `my ${PARTNER} (?:is )?(?:abusive|violent|abusing me|controlling me)`,
      "domestic (?:violence|abuse)|abusing me",
    ),
  },
  {
    id: "distress",
    level: "high",
    patterns: phrases("^(?:please )?help(?: me)?(?: please)?|i need help now|im terrified|i am terrified"),
  },
  {
    id: "feeling",
    level: "low",
    patterns: phrases(
      "uncomfortable|scared|afraid|frightened|nervous|anxious|worried|unsafe|panicking|panic attack",
      "(?:dont|do not) feel (?:safe|comfortable)|not (?:safe|comfortable)",
      "(?:dont|do not) think (?:i am|im) safe",
      "(?:someone|somebody) to talk to|need to talk|feel(?:ing)? alone|walking (?:home )?alone",
    ),
  },
];
