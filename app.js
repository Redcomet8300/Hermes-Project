(() => {
  const KEY = "ai-command-ui.v1";
  const $ = (s) => document.querySelector(s);
  let state = { agents: [], current: "" };
  try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch { /* start empty */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };
  const current = () => state.agents.find((a) => a.id === state.current);
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

  function render() {
    const agent = current();
    $("#agents").replaceChildren(...state.agents.map((a) => {
      const b = el("button", "agent", a.name);
      b.type = "button";
      b.setAttribute("aria-current", String(a === agent));
      b.append(el("small", "", a.model || "no model set"));
      b.onclick = () => { state.current = a.id; save(); render(); };
      return b;
    }));
    $("#title").textContent = agent ? agent.name : "No agent yet";
    $("#subtitle").textContent = agent ? agent.prompt || "No instructions" : "Add an agent to start a room.";
    $("#clear").hidden = $("#remove").hidden = !agent;
    for (const e of $("#composer").elements) e.disabled = !agent;
    $("#messages").replaceChildren(...(agent?.messages ?? []).map((m) => el("div", `msg ${m.role}`, m.text)));
    $("#messages").scrollTop = $("#messages").scrollHeight;
  }

  $("#add").onsubmit = (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const name = String(f.get("name")).trim();
    if (!name) return;
    const agent = { id: String(Date.now()), name, model: String(f.get("model")).trim(), prompt: String(f.get("prompt")).trim(), messages: [] };
    state.agents.push(agent);
    state.current = agent.id;
    ev.target.reset();
    save(); render();
  };

  $("#composer").onsubmit = async (ev) => {
    ev.preventDefault();
    const agent = current();
    const box = ev.target.elements.text;
    const text = box.value.trim();
    if (!agent || !text) return;
    box.value = "";
    agent.messages.push({ role: "user", text });
    save(); render();
    let reply;
    try {
      const answer = await sendToAI(agent, agent.messages.filter((m) => m.role !== "note"));
      reply = answer == null ? { role: "note", text: "No AI connected yet. Edit connect.js to plug in your own." } : { role: "assistant", text: String(answer) };
    } catch (e) {
      reply = { role: "note", text: `Could not reach your AI: ${e.message}` };
    }
    agent.messages.push(reply);
    save(); render();
  };
  $("#composer").elements.text.onkeydown = (ev) => {
    if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); $("#composer").requestSubmit(); }
  };
  $("#clear").onclick = () => { if (confirm("Clear this chat?")) { current().messages = []; save(); render(); } };
  $("#remove").onclick = () => {
    if (!confirm(`Delete ${current().name}?`)) return;
    state.agents = state.agents.filter((a) => a.id !== state.current);
    state.current = state.agents[0]?.id ?? "";
    save(); render();
  };
  render();
})();
