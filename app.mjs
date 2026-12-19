import { stations, lines, edges, solve, modes } from "./network.mjs?v=e5af889e";
const $ = (id) => document.getElementById(id);
const name = (i) => stations[i][0];
const dialog = document.querySelector("dialog");
const show = (html) => {
  $("details").innerHTML = html;
  if (!dialog.open) dialog.showModal();
};
$("dismiss").onclick = () => dialog.close();
const blocked = new Set();
let played = false;
let from = 0,
  to = 6,
  mode = 0,
  editing = false,
  chooseStart = true,
  zoom = 1,
  step = 0,
  timer = null,
  results;
const solution = () => results[mode];
const options = stations
  .map(([title], i) => ({ title, i }))
  .sort((a, b) => a.title.localeCompare(b.title))
  .map(({ title, i }) => `<option value="${i}">${title}</option>`)
  .join("");
for (const key of ["from", "to"]) {
  $(key).innerHTML = options;
  $(key).onchange = () => {
    chooseStart = key === "to";
    selectStation(+$(key).value);
  };
}
function selectStation(i) {
  if (chooseStart) {
    if (i === to) to = from;
    from = i;
  } else {
    if (i === from) from = to;
    to = i;
  }
  chooseStart = !chooseStart;
  refresh();
}
$("keys").innerHTML = lines
  .slice(0, 5)
  .filter((_, i) => i !== 3)
  .map(
    ([line, color]) =>
      `<span><i style="background:${color}"></i>${line}</span>`,
  )
  .join("");
const river =
  '<path d="M-20 415 C 190 336 220 469 416 420 S660 284 720 330 S815 449 965 383" fill="none" stroke="#1b4257" stroke-width="32"/><text x="346" y="441" fill="#8ac7e3" font-size="12" letter-spacing="3" transform="rotate(-9 346 441)">RIVER</text>';
function draw() {
  const { path, track, trace } = solution(),
    done = step === trace.length;
  const active = trace[step - 1],
    visited = new Set(trace.slice(0, step).map((t) => t.u));
  const hot = done && path.length > 0;
  let rails = "",
    hits = "",
    dots = "";
  edges.forEach(({ a, b, color, line, minutes }, id) => {
    const [, x, y] = stations[a],
      [, u, v] = stations[b],
      closed = blocked.has(id);
    const d = `M${x} ${y}L${u} ${v}`,
      mid = `translate(${(x + u) / 2} ${(y + v) / 2})`;
    const selected = hot && track.includes(id);
    const rail = `<path d="${d}" class="rail" stroke="${closed ? "#969c98" : color}" stroke-width="${selected ? 10 : 7}" stroke-linecap="round" opacity="${hot && !selected && !editing ? 0.58 : 1}" ${closed ? 'stroke-dasharray="4 10"' : ""}/>`;
    if (selected)
      rails += `<path d="${d}" stroke="#ffe4b5" stroke-width="14"/>`;
    const marker = closed
      ? `<g transform="${mid}"><circle r="13" fill="#a42520"/><path d="M-5 -5L5 5M-5 5L5 -5" stroke="white" stroke-width="3"/></g>`
      : "";
    if (editing) {
      hits += `<g class="pick" role="button" tabindex="0" aria-label="${closed ? "Reopen" : "Close"} ${name(a)} to ${name(b)}, ${minutes} minutes" data-edge="${id}">${rail}<path d="${d}" stroke="transparent" stroke-width="31"/>${marker || `<g transform="${mid}"><circle r="12" stroke="${color}" stroke-width="2" fill="white"/><text text-anchor="middle" y="5" fill="#172424" font-size="14" font-weight="bold">${minutes}</text></g>`}</g>`;
    } else
      rails += `<g><title>${line} · ${minutes} min</title>${rail}${marker}</g>`;
  });
  stations.forEach(([title, x, y], i) => {
    const end = i === from || i === to,
      c = i === to ? "#e6471a" : "#172424",
      current = !done && active?.u === i;
    const fill = end
      ? c
      : current
        ? "#ffb526"
        : visited.has(i) && !done
          ? "#172424"
          : !done && active?.frontier.includes(i)
            ? "#ffcb81"
            : "white";
    const dy = [
      0, 2, 4, 6, 13, 14, 16, 18, 20, 22, 23, 24, 25, 26, 27,
    ].includes(i)
      ? 33
      : -21;
    const tag = end
      ? `<rect x="-18" y="-18" width="36" height="36" rx="18" fill="${c}" stroke="white" stroke-width="3"/><text text-anchor="middle" y="6" font-size="17" font-weight="bold" fill="white">${i === from ? "A" : "B"}</text>`
      : `<circle class="dot" r="${current ? 12 : hot && path.includes(i) ? 10 : 8}" fill="${fill}" stroke="#172424" stroke-width="3"/>`;
    dots += `<g transform="translate(${x} ${y})" ${editing ? 'pointer-events="none"' : `class="pick" data-station="${i}" role="button" tabindex="0" aria-label="Set ${chooseStart ? "origin" : "destination"} to ${title}"`}><circle r="21" fill="transparent"/>${tag}<text class="label" y="${end && dy < 0 ? -29 : dy}" text-anchor="middle">${title}</text></g>`;
  });
  $("map").innerHTML = river + rails + hits + dots;
  $("status").textContent = editing
    ? "Toggle tracks · labels show minutes"
    : done
      ? path.length
        ? "Route found"
        : "No route available"
      : active
        ? `Visiting ${name(active.u)} · ${active.frontier.length} queued`
        : `Pick ${chooseStart ? "origin A" : "destination B"} or run search`;
  $("count").textContent = step + " / " + trace.length;
  $("prev").disabled = !step;
  $("next").disabled = done;
  $("step").value = step;
  $("play").textContent = timer
    ? "Ⅱ Pause"
    : done && played
      ? "↻ Replay"
      : "▶ Run search";
}
function activate(e) {
  const el = e.target.closest("[data-edge],[data-station]");
  if (!el) return;
  const { edge, station } = el.dataset;
  if (edge !== undefined) {
    const id = +edge;
    if (blocked.has(id)) blocked.delete(id);
    else blocked.add(id);
    refresh();
  } else selectStation(+station);
  if (e.type === "keydown")
    $("map")
      .querySelector(
        edge !== undefined
          ? '[data-edge="' + edge + '"]'
          : '[data-station="' + station + '"]',
      )
      ?.focus();
}
$("map").onclick = activate;
$("map").onkeydown = (e) => {
  if (["Enter", " "].includes(e.key)) {
    e.preventDefault();
    activate(e);
  }
};
function pause() {
  clearTimeout(timer);
  timer = null;
}
function setStep(n) {
  pause();
  step = Math.min(solution().trace.length, Math.max(0, n));
  draw();
}
function refresh() {
  pause();
  results = modes.map((m) => solve(from, to, m, blocked));
  const { trace, path, minutes, track } = solution();
  $("from").value = from;
  $("to").value = to;
  $("route").setAttribute("aria-pressed", !editing);
  $("block").setAttribute("aria-pressed", editing);
  $("closures").innerHTML = blocked.size
    ? `<button id="reopen">Reopen all tracks (${blocked.size})</button>`
    : "";
  if (blocked.size)
    $("reopen").onclick = () => {
      blocked.clear();
      refresh();
    };
  $("modes").innerHTML = results
    .map(
      (r, i) =>
        `<button class="mode" aria-pressed="${i === mode}" data-mode="${i}"><span>${r.mode}</span><span>${r.minutes === null ? "—" : r.minutes + " min"}</span><small>${r.trace.length} stations explored</small><span class="bar"><i style="width:${(r.trace.length / stations.length) * 100}%"></i></span></button>`,
    )
    .join("");
  $("explain").textContent = [
    "Finds the fastest route by exploring the lowest travel time first.",
    "Uses straight-line distance to guide the search toward the destination.",
    "Minimizes stops. A route with fewer stops can take longer.",
  ][mode];
  $("strip").innerHTML = track
    .map(
      (id) =>
        `<span style="background:${edges[id].color}" title="${edges[id].line} · ${edges[id].minutes} min"></span>`,
    )
    .join("");
  $("summary").innerHTML = path.length
    ? [
        [minutes, "minutes"],
        [track.length, "stops"],
        [
          track.filter(
            (e, i) => i && edges[e].line !== edges[track[i - 1]].line,
          ).length,
          "transfers",
        ],
      ]
        .map(([v, k]) => `<div><b>${v}</b><small>${k}</small></div>`)
        .join("")
    : "No connection. Reopen a track or change stations.";
  $("impact").disabled = $("itinerary").disabled = !path.length;
  arrival();
  $("step").max = trace.length;
  played = false;
  setStep(trace.length);
}
$("modes").onclick = (e) => {
  const el = e.target.closest("button");
  if (el) {
    mode = +el.dataset.mode;
    refresh();
    $("modes").children[mode].focus({ preventScroll: true });
  }
};
$("swap").onclick = () => {
  [from, to] = [to, from];
  refresh();
};
$("route").onclick = () => {
  editing = false;
  chooseStart = true;
  refresh();
  setStep(0);
};
$("block").onclick = () => {
  editing = true;
  refresh();
};
function scale(z) {
  zoom = Math.max(1, Math.min(3, z));
  $("map").style.width = zoom * 100 + "%";
  $("map").style.minWidth = zoom === 1 ? "0" : "";
  $("fit").textContent = zoom * 100 + "%";
  $("viewport").scrollTo(0, 0);
}
$("plus").onclick = () => scale(zoom + 0.5);
$("minus").onclick = () => scale(zoom - 0.5);
$("fit").onclick = () => scale(1);
$("reset").onclick = () => {
  blocked.clear();
  played = false;
  from = 0;
  to = 6;
  mode = 0;
  editing = false;
  chooseStart = true;
  scale(1);
  $("depart").value = "08:30";
  history.replaceState(null, "", location.pathname);
  refresh();
};
function tick() {
  played = true;
  step++;
  timer =
    step < solution().trace.length ? setTimeout(tick, +$("speed").value) : null;
  draw();
}
$("play").onclick = () => {
  if (timer) {
    pause();
    draw();
    return;
  }
  if (editing) {
    editing = false;
    refresh();
    step = 0;
  }
  if (step === solution().trace.length) step = 0;
  tick();
};
$("prev").onclick = () => setStep(step - 1);
$("next").onclick = () => setStep(step + 1);
$("step").oninput = (e) => setStep(+e.target.value);
$("itinerary").onclick = () => {
  const { track, path, minutes } = solution();
  let elapsed = 0;
  show(
    `<h2>${name(from)} → ${name(to)}</h2><p>${minutes} minutes · ${modes[mode]}</p><ol>${path
      .map((u, i) => {
        const e = edges[track[i]];
        const at = clock(elapsed);
        if (e) elapsed += e.minutes;
        return (
          "<li><strong>" +
          at +
          " &nbsp; " +
          name(u) +
          "</strong><br>" +
          (e ? `<small>${e.line} · ${e.minutes} min</small>` : "Arrive") +
          "</li>"
        );
      })
      .join("")}</ol>`,
  );
};
$("help").onclick = () =>
  show(
    `<h2>Run the metro</h2><p>Tap one station for the origin and another for the destination, or use the dropdowns. Use + to zoom and scroll to move around the map.</p><p><b>Close tracks</b> lets you toggle any connection. Try closing the Canal–Foundry segment. Each algorithm recalculates instantly.</p><p><b>Run search</b> or drag the timeline. Black dots are explored stations, amber dots are queued and the large gold dot is the current station. A and B mark the endpoints.</p><p>Dijkstra and A* minimize travel time. Breadth-first search (BFS) minimizes the number of stops. Bars show how much of the network each explored.</p><p>Times are fictional, with no waiting or transfer penalty. Lines that cross without a station do not connect.</p>`,
  );
$("share").onclick = async () => {
  const url = new URL(location.href);
  url.searchParams.set("depart", $("depart").value);
  url.hash = [from, to, mode, ...blocked].join(",");
  history.replaceState(null, "", url);
  try {
    await navigator.clipboard.writeText(url.href);
    $("share").textContent = "Copied ✓";
    setTimeout(() => ($("share").textContent = "Share route"), 2000);
  } catch {
    show('<h2>Copy your route</h2><input aria-label="Route link" readonly>');
    let input = dialog.querySelector("input");
    input.value = url.href;
    input.select();
  }
};
function loadRoute() {
  $("depart").value =
    new URL(location.href).searchParams.get("depart") || "08:30";
  if (!$("depart").value) $("depart").value = "08:30";
  const [a, b, m, ...ids] = location.hash.slice(1).split(",").map(Number);
  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    !Number.isInteger(m) ||
    !stations[a] ||
    !stations[b] ||
    a === b ||
    !modes[m]
  )
    return;
  from = a;
  to = b;
  mode = m;
  blocked.clear();
  ids
    .filter((i) => Number.isInteger(i) && edges[i])
    .forEach((i) => blocked.add(i));
}
window.onhashchange = () => {
  loadRoute();
  refresh();
};
loadRoute();
scale(1);
refresh();
function clock(minutes) {
  const [h, m] = ($("depart").value || "08:30").split(":").map(Number),
    total = h * 60 + m + minutes;
  return (
    [Math.floor(total / 60) % 24, total % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":") + (total >= 1440 ? " +1d" : "")
  );
}
function arrival() {
  const { minutes } = solution();
  $("arrival").textContent =
    minutes === null ? "No route" : "Arrive " + clock(minutes);
}
$("depart").oninput = arrival;
$("depart").onchange = () => {
  if (!$("depart").value) $("depart").value = "08:30";
  arrival();
};
$("impact").onclick = () => {
  const { minutes, track } = solution(),
    base = solve(from, to, modes[mode], new Set());
  const cases = track
    .map((id) => {
      const closed = new Set(blocked);
      closed.add(id);
      const alt = solve(from, to, modes[mode], closed);
      return { id, time: alt.minutes };
    })
    .sort((a, b) => (b.time ?? Infinity) - (a.time ?? Infinity));
  show(
    "<h2>Closure impact</h2><p>" +
      modes[mode] +
      " · All tracks open: " +
      base.minutes +
      " min · Current: " +
      minutes +
      " min</p><p>Each row tests one additional closure. Choose a segment to apply it.</p>" +
      cases
        .map(({ id, time }) => {
          const { a, b } = edges[id],
            diff = time - minutes;
          return (
            '<button class="case" data-id="' +
            id +
            '">' +
            name(a) +
            " – " +
            name(b) +
            "<b>" +
            (time === null
              ? "No route"
              : time + " min (" + (diff > 0 ? "+" : "") + diff + ")") +
            "</b></button>"
          );
        })
        .join(""),
  );
  for (const b of dialog.querySelectorAll(".case"))
    b.onclick = () => {
      blocked.add(+b.dataset.id);
      editing = false;
      refresh();
      dialog.close();
    };
};
const trips = JSON.parse(localStorage.getItem("metro.trips") || "[]");
function saved() {
  $("saved").textContent = "Saved (" + trips.length + ")";
  localStorage.setItem("metro.trips", JSON.stringify(trips));
}
$("save").onclick = () => {
  const trip = {
    from,
    to,
    mode,
    depart: $("depart").value,
    closed: [...blocked],
  };
  const index = trips.findIndex(
    (t) => JSON.stringify(t) === JSON.stringify(trip),
  );
  if (index >= 0) trips.splice(index, 1);
  trips.unshift(trip);
  trips.splice(20);
  saved();
  $("saved").click();
};
$("saved").onclick = () => {
  show(
    "<h2>Saved trips</h2><p>Up to 20 journeys on this device, including track closures.</p>",
  );
  if (!trips.length) $("details").append("No saved trips yet.");
  trips.forEach((t, i) => {
    const row = document.createElement("div"),
      open = document.createElement("button"),
      remove = document.createElement("button");
    row.className = "case";
    open.textContent =
      name(t.from) +
      " → " +
      name(t.to) +
      " · " +
      t.depart +
      " · " +
      modes[t.mode] +
      " · " +
      t.closed.length +
      " closed";
    open.onclick = () => {
      from = t.from;
      to = t.to;
      mode = t.mode;
      $("depart").value = t.depart;
      editing = false;
      blocked.clear();
      t.closed.forEach((id) => blocked.add(id));
      refresh();
      dialog.close();
    };
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Remove trip");
    remove.onclick = () => {
      trips.splice(i, 1);
      saved();
      $("saved").click();
    };
    row.append(open, remove);
    $("details").append(row);
  });
};
saved();
