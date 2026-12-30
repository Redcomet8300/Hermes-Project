/*
 * Connect your own AI here. This project ships without any key or login.
 *
 * sendToAI receives the agent ({ name, provider, model, prompt }), the conversation
 * ([{ role: "user" | "assistant", text }]) and the settings ({ url }). It returns
 * { reply, tokens } (tokens is optional), or null while nothing is connected.
 *
 * By default it posts to the server address set in Settings:
 *   request  { provider, model, system, messages }
 *   response { reply: "...", tokens: 123 }     tokens = input + output used by this request
 * Keep your API key in that server. Never put a key in this page or in a file you publish.
 */
async function sendToAI(agent, messages, settings) {
  if (!settings.url) return null;
  const res = await fetch(settings.url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ provider: agent.provider, model: agent.model, system: agent.prompt, messages }),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const { reply, tokens } = await res.json();
  if (typeof reply !== "string") throw new Error("the server sent no reply text");
  return { reply, tokens };
}
