/*
 * Connect your own AI here. This project ships without any key or login.
 *
 * sendToAI receives the agent ({ name, model, prompt }) and the conversation
 * ([{ role: "user" | "assistant", text }]) and returns the reply as a string.
 * Return null while nothing is connected.
 *
 * Do NOT write an API key into this file or any file you publish. Call a small server
 * of your own that holds the key (or your local AI tool), for example:
 *
 *   async function sendToAI(agent, messages) {
 *     const res = await fetch("http://localhost:8787/chat", {
 *       method: "POST",
 *       headers: { "content-type": "application/json" },
 *       body: JSON.stringify({ model: agent.model, system: agent.prompt, messages }),
 *     });
 *     if (!res.ok) throw new Error("HTTP " + res.status);
 *     return (await res.json()).reply;
 *   }
 */
async function sendToAI(agent, messages) {
  return null;
}
