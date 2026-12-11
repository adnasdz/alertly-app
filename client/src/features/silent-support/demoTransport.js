/*
  Simulated operator for demonstrations only. Same interface as the live transport,
  but every reply is scripted and nothing leaves the device.
*/
import { POLICE_NUMBER } from "../safety/constants.js";

const DEMO_OPERATOR = { name: "Demo operator" };

const GREETING =
  "Hi, I’m here with you. You can just type, there’s no need to talk. Are you able to read messages safely right now?";

const REPLIES = [
  "Thank you. Are you in a public place right now, like a street, shop or public transport?",
  "Okay. If you can, move calmly toward a busy, well-lit place such as a shop, café or pharmacy. Don’t head home yet.",
  "Stay close to other people. If location sharing is on, the pin button sends me where you are.",
  `You’re doing the right thing. If anyone threatens you or you are in immediate danger, call ${POLICE_NUMBER}. You can keep this chat open.`,
];

const FOLLOW_UP = "I’m still here. Reply whenever it’s safe for you.";

export function createDemoTransport(onEvent) {
  const timers = new Set();
  let connected = false;
  let replyPending = false;
  let replyCount = 0;
  let unanswered = 0;

  function after(delay, callback) {
    const id = setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
  }

  function reply(text) {
    replyPending = true;
    after(900, () => {
      onEvent({ type: "typing", typing: true });
      after(Math.min(800 + text.length * 20, 3000), () => {
        replyPending = false;
        onEvent({ type: "message", text });
        if (unanswered > 0) answerNext();
      });
    });
  }

  function answerNext() {
    unanswered = 0;
    reply(REPLIES[replyCount] ?? FOLLOW_UP);
    replyCount += 1;
  }

  return {
    connect() {
      onEvent({ type: "status", status: "waiting" });
      after(2500, () => {
        connected = true;
        onEvent({ type: "status", status: "connected", operator: DEMO_OPERATOR });
        reply(GREETING);
      });
    },

    send() {
      unanswered += 1;
      if (connected && !replyPending) answerNext();
      return true;
    },

    disconnect() {
      timers.forEach(clearTimeout);
      timers.clear();
    },
  };
}
