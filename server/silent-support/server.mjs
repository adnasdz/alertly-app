/*
  Prototype Human Support service. Built-in Node modules only.
  The API is described in README.md. It is not an emergency service.
*/
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import {
  addMessage,
  createConversation,
  getConversation,
  listConversations,
} from "./conversationStore.mjs";

const PORT = Number(process.env.PORT ?? 8787);
const HOST = process.env.HOST ?? "127.0.0.1";
const OPERATOR_TOKEN = process.env.SUPPORT_OPERATOR_TOKEN ?? randomBytes(9).toString("base64url");
const ALLOWED_ORIGIN = process.env.SUPPORT_ALLOWED_ORIGIN;
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const OPERATOR_TIMEOUT = 15000;
const MAX_TEXT_LENGTH = 2000;
const MAX_BODY_BYTES = 16 * 1024;

let operatorLastSeen = 0;

const operatorsAvailable = () => Date.now() - operatorLastSeen < OPERATOR_TIMEOUT;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large");
  }

  try {
    return body ? JSON.parse(body) : {};
  } catch {
    throw new HttpError(400, "Body must be JSON");
  }
}

async function readText(request) {
  const { text } = await readBody(request);
  if (typeof text !== "string" || !text.trim()) throw new HttpError(400, "Text is required");
  return text.trim().slice(0, MAX_TEXT_LENGTH);
}

function findConversation(id) {
  const conversation = getConversation(id);
  if (!conversation) throw new HttpError(404, "Conversation not found");
  return conversation;
}

function postMessage(conversation, from, text) {
  if (conversation.status === "ended") throw new HttpError(409, "Conversation has ended");
  return addMessage(conversation, from, text);
}

function viewAfter(conversation, url) {
  const after = Number(url.searchParams.get("after")) || 0;
  return { ...conversation, messages: conversation.messages.filter(({ id }) => id > after) };
}

async function handleUser(request, url, [resource, id, action]) {
  const route = `${request.method} ${action ?? ""}`;

  if (resource === "support" && id === "availability" && request.method === "GET") {
    return { operatorsAvailable: operatorsAvailable() };
  }
  if (resource !== "conversations") return undefined;
  if (!id) return request.method === "POST" ? { id: createConversation().id } : undefined;

  const conversation = findConversation(id);
  conversation.userLastSeenAt = new Date().toISOString();

  if (route === "GET ") {
    return { ...viewAfter(conversation, url), operatorsAvailable: operatorsAvailable() };
  }
  if (route === "POST messages") {
    return postMessage(conversation, "user", await readText(request));
  }
  if (route === "POST end") {
    conversation.status = "ended";
    return { status: conversation.status };
  }
  return undefined;
}

async function handleOperator(request, url, [resource, id, action]) {
  if (request.headers.authorization !== `Bearer ${OPERATOR_TOKEN}`) {
    throw new HttpError(401, "Operator token is missing or wrong");
  }
  operatorLastSeen = Date.now();

  if (resource !== "conversations") return undefined;
  if (!id) return request.method === "GET" ? { conversations: listConversations() } : undefined;

  const conversation = findConversation(id);
  const route = `${request.method} ${action ?? ""}`;

  if (route === "GET ") return viewAfter(conversation, url);
  if (route === "POST accept") {
    if (conversation.status !== "waiting") throw new HttpError(409, "Conversation is not waiting");
    const { name } = await readBody(request);
    conversation.status = "connected";
    conversation.operator = {
      name: typeof name === "string" && name.trim() ? name.trim().slice(0, 60) : "Support operator",
    };
    return conversation;
  }
  if (route === "POST messages") {
    if (conversation.status !== "connected") throw new HttpError(409, "Accept the conversation first");
    return postMessage(conversation, "operator", await readText(request));
  }
  if (route === "POST end") {
    conversation.status = "ended";
    return conversation;
  }
  return undefined;
}

function setCorsHeaders(request, response) {
  const { origin } = request.headers;
  if (!origin || !(origin === ALLOWED_ORIGIN || LOCAL_ORIGIN.test(origin))) return;

  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Vary", "Origin");
}

function send(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
  setCorsHeaders(request, response);
  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }

  try {
    const url = new URL(request.url, "http://localhost");
    const [api, ...path] = url.pathname.split("/").filter(Boolean);
    let result;

    if (api === "api") {
      result =
        path[0] === "operator"
          ? await handleOperator(request, url, path.slice(1))
          : await handleUser(request, url, path);
    }

    if (result === undefined) throw new HttpError(404, "Not found");
    send(response, 200, result);
  } catch (error) {
    send(response, error.status ?? 500, { error: error.status ? error.message : "Server error" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Silent Support prototype service on http://${HOST}:${PORT}`);
  console.log(`Operator token: ${OPERATOR_TOKEN}`);
});
