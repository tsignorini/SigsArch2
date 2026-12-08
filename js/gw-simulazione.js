// Simulazione interattiva del processo di Galton–Watson (Lezione 1).
(() => {
  const root = document.getElementById("gwSim");
  if (!root) return;

  const lang = document.documentElement.lang === "en" ? "en" : "it";
  root.querySelectorAll("[data-it]").forEach((el) => { el.textContent = el.dataset[lang]; });
  const fmt = new Intl.NumberFormat(lang === "en" ? "en-GB" : "it-IT", { maximumFractionDigits: 3 });
  const pct = new Intl.NumberFormat(lang === "en" ? "en-GB" : "it-IT", { style: "percent", maximumFractionDigits: 1 });

  const COLONIES = 1000, SHOWN = 30, GENS = 60, CAP = 500;
  let W = 640, H = 300; const PAD = { l: 44, r: 12, t: 12, b: 34 };
  const NS = "http://www.w3.org/2000/svg";
  const chart = document.getElementById("gwChart");
  const desc = document.getElementById("gwChartDesc");
  const muInput = document.getElementById("gwMu");
  const muOut = document.getElementById("gwMuOut");

  // Numero di figli totale di z individui: somma di z Poisson(mu) = Poisson(z * mu)
  function poisson(lambda) {
    if (lambda <= 0) return 0;
    if (lambda < 30) {
      const L = Math.exp(-lambda);
      let k = 0, p = 1;
      do { k++; p *= Math.random(); } while (p > L);
      return k - 1;
    }
    // approssimazione normale per lambda grande
    const u = 1 - Math.random(), v = Math.random();
    const n = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * n));
  }

  // Punto fisso piu' piccolo di f(t) = exp(mu (t - 1)), funzione generatrice di Poisson(mu)
  function theoreticalPi(mu) {
    if (mu <= 1) return 1;
    let t = 0;
    for (let i = 0; i < 5000; i++) t = Math.exp(mu * (t - 1));
    return t;
  }

  const x = (n) => PAD.l + (n / GENS) * (W - PAD.l - PAD.r);
  const y = (z) => H - PAD.b - (Math.log10(1 + Math.min(z, CAP)) / Math.log10(1 + CAP)) * (H - PAD.t - PAD.b);

  function el(name, attrs, text) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text != null) node.textContent = text;
    chart.appendChild(node);
    return node;
  }

  function drawAxes() {
    [...chart.querySelectorAll(":not(desc)")].forEach((n) => n.remove());
    [0, 1, 10, 100, CAP].forEach((v) => {
      el("line", { x1: PAD.l, x2: W - PAD.r, y1: y(v), y2: y(v), stroke: "#ececec" });
      el("text", { x: PAD.l - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 11, fill: "#5f5f5f" }, v);
    });
    [0, 10, 20, 30, 40, 50, 60].forEach((n) => {
      el("text", { x: x(n), y: H - PAD.b + 18, "text-anchor": "middle", "font-size": 11, fill: "#5f5f5f" }, n);
    });
    el("text", { x: W - PAD.r, y: H - 4, "text-anchor": "end", "font-size": 11, fill: "#5f5f5f" },
      lang === "en" ? "generation n" : "generazione n");
    el("text", { x: PAD.l, y: PAD.t - 2, "font-size": 11, fill: "#5f5f5f" }, "Zₙ");
    el("line", { x1: PAD.l, x2: W - PAD.r, y1: H - PAD.b, y2: H - PAD.b, stroke: "#171717" });
  }

  function run() {
    // il disegno usa la larghezza reale: cosi' i testi restano leggibili anche sul telefono
    const width = chart.getBoundingClientRect().width || 640;
    W = Math.round(Math.max(320, Math.min(640, width)));
    H = W < 480 ? 260 : 300;
    chart.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const mu = Number(muInput.value);
    drawAxes();
    let extinct = 0;
    const paths = [];

    for (let c = 0; c < COLONIES; c++) {
      let z = 1;
      const traj = [1];
      for (let n = 1; n <= GENS; n++) {
        z = z >= CAP ? z : poisson(z * mu);
        traj.push(z);
        if (z === 0) break;
      }
      const dead = z === 0;
      if (dead) extinct++;
      if (c < SHOWN) paths.push({ traj, dead });
    }

    // prima le estinte (grigie), poi le vive sopra (blu)
    paths.sort((a, b) => b.dead - a.dead).forEach(({ traj, dead }) => {
      const d = traj.map((z, n) => `${n ? "L" : "M"}${x(n).toFixed(1)},${y(z).toFixed(1)}`).join("");
      el("path", { d, fill: "none", stroke: dead ? "#b5b5b5" : "#2f6fdb",
        "stroke-width": dead ? 1.2 : 1.6, "stroke-linejoin": "round", opacity: dead ? 0.9 : 0.85 });
    });

    const pi = theoreticalPi(mu);
    document.getElementById("gwFreq").textContent = `${extinct} / ${COLONIES} (${pct.format(extinct / COLONIES)})`;
    document.getElementById("gwPi").textContent = fmt.format(pi);
    desc.textContent = lang === "en"
      ? `Simulation with mu = ${mu}: ${extinct} of ${COLONIES} colonies became extinct; theoretical extinction probability ${fmt.format(pi)}.`
      : `Simulazione con mu = ${mu}: ${extinct} colonie su ${COLONIES} si sono estinte; probabilità di estinzione teorica ${fmt.format(pi)}.`;
  }

  muInput.addEventListener("input", () => { muOut.textContent = fmt.format(Number(muInput.value)); });
  muInput.addEventListener("change", run);
  document.getElementById("gwRun").addEventListener("click", run);
  muOut.textContent = fmt.format(Number(muInput.value));
  run();
})();
