/*
  Terminal stand-in for an operator, for testing only. It is not the Police Admin Dashboard.
  Usage: node server/silent-support/operatorConsole.mjs <operator token> [name]
*/
import { createInterface } from "node:readline";

const [token, name = "Test operator"] = process.argv.slice(2);
const BASE_URL = process.env.SUPPORT_URL ?? "http://127.0.0.1:8787";

if (!token) {
  console.log("Usage: node operatorConsole.mjs <operator token> [name]");
  process.exit(1);
}

let activeId = null;
let lastSeenId = 0;
let waiting = [];
let announced = 0;

async function request(path, body) {
  const response = await fetch(`${BASE_URL}/api/operator/conversations${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

async function poll() {
  const { conversations } = await request("");
  waiting = conversations.filter(({ status }) => status === "waiting");

  if (!activeId) {
    if (waiting.length > announced) {
      console.log(`${waiting.length} waiting. Type /accept to take the oldest one.`);
    }
    announced = waiting.length;
    return;
  }

  const conversation = conversations.find(({ id }) => id === activeId);
  for (const message of conversation?.messages ?? []) {
    if (message.id <= lastSeenId) continue;
    lastSeenId = message.id;
    if (message.from === "user") console.log(`User: ${message.text}`);
  }

  if (!conversation || conversation.status === "ended") {
    console.log("Conversation ended.");
    activeId = null;
  }
}

async function handleLine(line) {
  const text = line.trim();

  if (text === "/quit") process.exit(0);
  if (!text) return;

  if (text === "/accept") {
    if (activeId) console.log("End the current conversation first with /end.");
    else if (!waiting.length) console.log("Nobody is waiting.");
    else {
      const [next] = waiting;
      await request(`/${next.id}/accept`, { name });
      activeId = next.id;
      lastSeenId = 0;
      console.log("Accepted. Type to reply, /end to finish.");
    }
  } else if (!activeId) {
    console.log("No active conversation. Commands: /accept, /quit");
  } else if (text === "/end") {
    await request(`/${activeId}/end`, {});
  } else {
    await request(`/${activeId}/messages`, { text });
  }
}

const report = (error) => console.log(`Error: ${error.message}`);

createInterface({ input: process.stdin }).on("line", (line) => handleLine(line).catch(report));
console.log(`Signed in as ${name}. Commands: /accept, /end, /quit`);

(async function loop() {
  await poll().catch(report);
  setTimeout(loop, 2000);
})();
