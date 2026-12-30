(() => {
  const KEY = "hermes-ui.v1", OTHER = "__other", LIMIT = 100000;
  const $ = (s) => document.querySelector(s);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const el = (tag, cls = "", text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* start empty */ }
  state = { agents: [], rooms: [], current: "", ...state, settings: { theme: "dark", send: "enter", url: "", ...state.settings } };
  // chats saved by the first version lived on the agent: turn each into a private room
  for (const a of state.agents) {
    a.icon ??= "spark"; a.color ??= COLORS[0]; a.limit ??= LIMIT; a.used ??= 0;
    if (a.messages) {
      state.rooms.push({ id: uid(), name: "", members: [a.id], messages: a.messages.map((m) => (m.role === "assistant" ? { ...m, from: a.id } : m)) });
      delete a.messages;
    }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };

  const agentById = (id) => state.agents.find((a) => a.id === id);
  const room = () => state.rooms.find((r) => r.id === state.current);
  const members = (r) => r.members.map(agentById).filter(Boolean);
  const isPrivate = (r) => r.members.length === 1;
  const roomName = (r) => r.name || members(r).map((a) => a.name).join(", ");
  const providerName = (id) => PROVIDERS.find((p) => p.id === id)?.name ?? "No AI chosen";
  const percent = (a) => { const p = (a.used / a.limit) * 100; return `${a.estimated ? "≈" : ""}${p > 0 && p < 1 ? "<1" : Math.round(p)}%`; };

  function badge(icon, color, size = 32) {
    const s = el("span", "badge");
    s.style.cssText = `width:${size}px;height:${size}px;color:${color};background:${color}26`;
    s.innerHTML = `<svg viewBox="0 0 24 24" width="${size * 0.6}" height="${size * 0.6}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[icon] ?? ICONS.spark}</svg>`;
    return s;
  }
  const roomBadge = (r, size) => (isPrivate(r) && members(r)[0] ? badge(members(r)[0].icon, members(r)[0].color, size) : badge("chat", COLORS[1], size));

  function options(select, list, value) {
    select.replaceChildren(...list.map(([v, label]) => new Option(label, v)));
    if (list.some(([v]) => v === value)) select.value = value;
  }
  function fill(providerSelect, modelSelect, provider, model) {
    options(providerSelect, PROVIDERS.map((p) => [p.id, p.name]), provider);
    const known = PROVIDERS.find((p) => p.id === providerSelect.value).models;
    const list = model && !known.includes(model) ? [...known, model] : known;
    options(modelSelect, [...list.map((m) => [m, m]), [OTHER, "Type another name…"]], model);
  }

  function row(main, label, sub, onclick, current) {
    const wrap = el("div", "item" + (current ? " on" : ""));
    const b = el("button", "pickme");
    b.type = "button";
    b.onclick = onclick;
    const text = el("span", "grow");
    text.append(el("b", "", label), el("small", "", sub));
    b.append(main, text);
    wrap.append(b);
    return wrap;
  }
  function mini(text, label, onclick) {
    const b = el("button", "mini", text);
    b.type = "button";
    b.title = label;
    b.setAttribute("aria-label", label);
    b.onclick = onclick;
    return b;
  }

  function open(id) { state.current = id; save(); render(); }
  function openPrivate(agent) {
    let r = state.rooms.find((x) => isPrivate(x) && x.members[0] === agent.id);
    if (!r) state.rooms.push((r = { id: uid(), name: "", members: [agent.id], messages: [] }));
    open(r.id);
  }
  function deleteAgent(agent) {
    if (!confirm(`Delete ${agent.name}? Its private chat is deleted too.`)) return;
    state.agents = state.agents.filter((a) => a !== agent);
    state.rooms = state.rooms.filter((r) => !(isPrivate(r) && r.members[0] === agent.id));
    for (const r of state.rooms) r.members = r.members.filter((m) => m !== agent.id);
    state.rooms = state.rooms.filter((r) => r.members.length);
    if (!room()) state.current = "";
    save(); render();
  }

  function render() {
    document.documentElement.dataset.theme = state.settings.theme;
    const r = room();

    $("#rooms").replaceChildren(...(state.rooms.length
      ? state.rooms.map((x) => row(roomBadge(x), roomName(x), isPrivate(x) ? "Private chat" : `${x.members.length} agents`, () => open(x.id), x === r))
      : [el("p", "muted empty", "No rooms yet")]));

    $("#agents").replaceChildren(...(state.agents.length
      ? state.agents.map((a) => {
          const item = row(badge(a.icon, a.color), a.name, `${a.model || "no model"} · tokens ${percent(a)}`, () => openPrivate(a), false);
          const bar = el("span", "meter");
          bar.append(el("i"));
          bar.firstChild.style.width = `${Math.min(100, (a.used / a.limit) * 100)}%`;
          bar.title = `${Math.round(a.used).toLocaleString()} of ${a.limit.toLocaleString()} tokens`;
          item.querySelector(".grow").append(bar);
          item.append(mini("✎", `Edit ${a.name}`, () => editAgent(a)), mini("×", `Delete ${a.name}`, () => deleteAgent(a)));
          return item;
        })
      : [el("p", "muted empty", "Add your first agent with ＋")]));

    $("#room-icon").replaceChildren(...(r ? [roomBadge(r, 40)] : []));
    $("#title").textContent = r ? roomName(r) : "Welcome to Hermes";
    $("#subtitle").textContent = !r
      ? state.agents.length ? "Pick a room, or click an agent for a private chat." : "Create an agent, then start a room."
      : isPrivate(r)
        ? `${providerName(members(r)[0].provider)} · tokens ${percent(members(r)[0])}`
        : members(r).map((a) => `${a.name} ${percent(a)}`).join(" · ");
    $("#clear").hidden = $("#delete-room").hidden = !r;
    const solo = r && isPrivate(r) ? members(r)[0] : null;
    $("#provider").hidden = $("#model").hidden = !solo;
    if (solo) fill($("#provider"), $("#model"), solo.provider, solo.model);
    for (const e of $("#composer").elements) e.disabled = !r;

    $("#messages").replaceChildren(...(r?.messages ?? []).map((m) => {
      const line = el("div", `line ${m.role}`);
      const who = m.from && agentById(m.from);
      if (who) line.append(badge(who.icon, who.color));
      const bubble = el("div", "msg");
      if (m.role === "assistant") bubble.append(el("b", "", who?.name ?? m.name ?? "Deleted agent"));
      bubble.append(el("span", "", m.text));
      line.append(bubble);
      return line;
    }));
    $("#messages").scrollTop = $("#messages").scrollHeight;
  }

  /* ---------- agent dialog ---------- */
  const agentDialog = $("#agent-dialog"), af = agentDialog.querySelector("form").elements;
  let editing = null, icon = "spark", color = COLORS[0];
  const syncCustom = () => { $("#custom").hidden = af.model.value !== OTHER; };
  function paintPickers() {
    const pick = (box, list, chosen, draw, choose) => box.replaceChildren(...list.map((v) => {
      const b = el("button", "choice");
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(v === chosen));
      b.setAttribute("aria-label", v);
      b.append(draw(v));
      b.onclick = () => { choose(v); paintPickers(); };
      return b;
    }));
    pick($("#icon-pick"), Object.keys(ICONS), icon, (v) => badge(v, color, 34), (v) => { icon = v; });
    pick($("#color-pick"), COLORS, color, (v) => { const d = el("span", "dot"); d.style.background = v; return d; }, (v) => { color = v; });
  }
  function editAgent(agent) {
    editing = agent;
    icon = agent?.icon ?? "spark";
    color = agent?.color ?? COLORS[state.agents.length % COLORS.length];
    $("#agent-heading").textContent = agent ? "Edit agent" : "New agent";
    af.name.value = agent?.name ?? "";
    af.prompt.value = agent?.prompt ?? "";
    af.limit.value = agent?.limit ?? LIMIT;
    af.custom.value = "";
    fill(af.provider, af.model, agent?.provider ?? PROVIDERS[0].id, agent?.model ?? "");
    $("#reset-used").hidden = !agent;
    syncCustom();
    paintPickers();
    agentDialog.returnValue = "";
    agentDialog.showModal();
  }
  af.provider.onchange = () => { fill(af.provider, af.model, af.provider.value, ""); syncCustom(); };
  af.model.onchange = syncCustom;
  $("#reset-used").onclick = () => { editing.used = 0; editing.estimated = false; save(); render(); };
  agentDialog.querySelector("form").onsubmit = (ev) => {
    if (ev.submitter?.value !== "save") return;
    const name = af.name.value.trim();
    if (!name) { ev.preventDefault(); return; }
    const data = {
      name, icon, color, provider: af.provider.value, prompt: af.prompt.value.trim(), limit: Math.max(1000, Number(af.limit.value) || LIMIT),
      model: (af.model.value === OTHER ? af.custom.value : af.model.value).trim(),
    };
    if (editing) { Object.assign(editing, data); save(); render(); return; }
    const agent = { id: uid(), used: 0, ...data };
    state.agents.push(agent);
    if (roomDialog.open) { save(); render(); listMembers([...picked(), agent.id]); } // created from the New room window: stay there
    else openPrivate(agent);
  };

  /* ---------- room dialog ---------- */
  const roomDialog = $("#room-dialog"), rf = roomDialog.querySelector("form");
  const picked = () => [...rf.querySelectorAll("input[name=member]:checked")].map((b) => b.value);
  function listMembers(checked) {
    $("#members").replaceChildren(...(state.agents.length ? state.agents.map((a) => {
      const label = el("label", "check");
      const box = el("input");
      box.type = "checkbox"; box.name = "member"; box.value = a.id; box.checked = checked.includes(a.id);
      label.append(box, badge(a.icon, a.color, 28), el("span", "", a.name));
      return label;
    }) : [el("p", "muted", "No agents yet. Create one below.")]));
  }
  $("#new-room").onclick = () => {
    rf.reset();
    listMembers([]);
    roomDialog.showModal();
  };
  $("#room-agent").onclick = () => editAgent(null);
  rf.onsubmit = (ev) => {
    if (ev.submitter?.value !== "save") return;
    const chosen = picked();
    if (!chosen.length) { ev.preventDefault(); alert("Choose at least one agent."); return; }
    const r = { id: uid(), name: rf.elements.name.value.trim(), members: chosen, messages: [] };
    state.rooms.push(r);
    open(r.id);
  };

  /* ---------- settings ---------- */
  const settings = $("#settings"), sf = settings.querySelector("form").elements;
  $("#open-settings").onclick = () => {
    for (const k of ["theme", "send", "url"]) sf[k].value = state.settings[k];
    settings.showModal();
  };
  settings.querySelector("form").onsubmit = (ev) => {
    if (ev.submitter?.value !== "save") return;
    state.settings = { theme: sf.theme.value, send: sf.send.value, url: sf.url.value.trim() };
    save(); render();
  };
  $("#wipe").onclick = () => {
    if (!confirm("Delete every agent, room and setting in this browser?")) return;
    localStorage.removeItem(KEY);
    location.reload();
  };

  /* ---------- chat ---------- */
  $("#new-agent").onclick = () => editAgent(null);
  $("#provider").onchange = (ev) => {
    const a = members(room())[0];
    a.provider = ev.target.value;
    a.model = PROVIDERS.find((p) => p.id === a.provider).models[0] ?? "";
    save(); render();
  };
  $("#model").onchange = (ev) => {
    const a = members(room())[0];
    a.model = ev.target.value === OTHER ? (prompt("Model name", a.model) ?? a.model).trim().slice(0, 60) : ev.target.value;
    save(); render();
  };
  $("#clear").onclick = () => { if (confirm("Clear this chat?")) { room().messages = []; save(); render(); } };
  $("#delete-room").onclick = () => {
    if (!confirm("Delete this room and its chat?")) return;
    state.rooms = state.rooms.filter((r) => r.id !== state.current);
    state.current = state.rooms[0]?.id ?? "";
    save(); render();
  };

  /** The conversation as one agent sees it: its own replies are "assistant", everything else is "user". */
  const history = (r, agent) => r.messages.filter((m) => m.role !== "note").map((m) =>
    m.from === agent.id ? { role: "assistant", text: m.text } : { role: "user", text: m.from ? `${agentById(m.from)?.name ?? m.name}: ${m.text}` : m.text });

  let busy = false;
  $("#composer").onsubmit = async (ev) => {
    ev.preventDefault();
    const r = room();
    const box = ev.target.elements.text;
    const text = box.value.trim();
    if (!r || !text || busy) return;
    busy = true;
    box.value = "";
    r.messages.push({ role: "user", text });
    save(); render();
    for (const agent of members(r)) { // in a group room the agents answer one after another
      const seen = history(r, agent);
      try {
        const answer = await sendToAI(agent, seen, state.settings);
        if (!answer) { r.messages.push({ role: "note", text: "No AI connected yet. Add your server address in Settings, or edit connect.js." }); break; }
        // without a count from the server, estimate about 4 characters per token
        const counted = Number(answer.tokens) > 0;
        agent.used += counted ? Number(answer.tokens) : Math.ceil((agent.prompt.length + answer.reply.length + seen.reduce((n, m) => n + m.text.length, 0)) / 4);
        if (!counted) agent.estimated = true;
        r.messages.push({ role: "assistant", from: agent.id, name: agent.name, text: answer.reply });
      } catch (e) {
        r.messages.push({ role: "note", text: `${agent.name}: could not reach your AI (${e.message})` });
      }
      save(); render();
    }
    busy = false;
    save(); render();
  };
  $("#composer").elements.text.onkeydown = (ev) => {
    const wanted = state.settings.send === "ctrl" ? ev.ctrlKey || ev.metaKey : !ev.shiftKey;
    if (ev.key === "Enter" && wanted && !ev.isComposing) { ev.preventDefault(); $("#composer").requestSubmit(); }
  };
  render();
})();
