
(() => {
  "use strict";

  const root = document.getElementById("electricalDesignMount");
  if (!root) return;

  const $ = id => document.getElementById(id);

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  root.innerHTML = `
    <div class="page-heading">
      <div>
        <p class="eyebrow">ELECTRICAL ENGINEERING · APP-002</p>
        <h1>PV Electrical Design</h1>
        <p class="muted">Preliminary system architecture and single-line diagram.</p>
      </div>
    </div>

    <div class="panel">
      <h2>System configuration</h2>
      <div class="fields">
        <label>System type
          <select id="edType">
            <option value="hybrid">Hybrid</option>
            <option value="on-grid">On-grid</option>
            <option value="off-grid">Off-grid</option>
          </select>
        </label>
        <label>PV array capacity (kWp)
          <input id="edPv" type="number" min="0.1" step="0.1" value="6">
        </label>
        <label>Inverter capacity (kW)
          <input id="edInv" type="number" min="0.1" step="0.1" value="6">
        </label>
        <label>Battery bank voltage (V)
          <input id="edBattery" type="number" min="0" step="0.1" value="51.2">
        </label>
        <label>Battery capacity (Ah)
          <input id="edAh" type="number" min="0" step="1" value="300">
        </label>
      </div>
      <button class="primary" id="edGenerate" type="button">
        Generate Single-Line Diagram
      </button>
    </div>

    <div class="panel">
      <h2>Preliminary single-line diagram</h2>
      <div id="edDiagram" style="overflow-x:auto">
        <p>Select configuration and generate the diagram.</p>
      </div>
      <button class="secondary" id="edPrint" type="button">
        Print / Save Diagram
      </button>
    </div>

    <div class="panel">
      <h2>Design information</h2>
      <div id="edNotes">
        Generate a diagram to display the design notes.
      </div>
      <p class="note">
        Conceptual diagram only. This is not an installation-ready
        electrical drawing. Verify equipment datasheets, string
        voltage/current, inverter limits, protection coordination,
        conductor sizing, grounding, utility requirements and
        applicable Philippine electrical codes before construction.
      </p>
    </div>
  `;

  function generate() {
    const type = $("edType").value;
    const pv = Number($("edPv").value);
    const inv = Number($("edInv").value);
    const voltage = Number($("edBattery").value);
    const ah = Number($("edAh").value);

    if (!(pv > 0 && inv > 0 && voltage >= 0 && ah >= 0)) {
      alert("Please enter valid positive equipment ratings.");
      return;
    }

    const battery = voltage > 0 && ah > 0
      ? `${voltage} V × ${ah} Ah battery bank`
      : "Battery not specified";

    const box = (x, y, w, h, label, detail) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}"
        rx="9" fill="#e9f3f7" stroke="#24566a" stroke-width="2"/>
      <text x="${x+w/2}" y="${y+25}" text-anchor="middle"
        font-size="15" font-weight="bold" fill="#163847">${label}</text>
      <text x="${x+w/2}" y="${y+47}" text-anchor="middle"
        font-size="11" fill="#163847">${detail}</text>
    `;

    const line = (x1,y1,x2,y2,label) => `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
        stroke="#e6a23c" stroke-width="3"/>
      <text x="${(x1+x2)/2}" y="${(y1+y2)/2-7}"
        text-anchor="middle" font-size="11" fill="#ffffff">${label}</text>
    `;

    
    let svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 360 790"
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        style="display:block;width:100%;max-width:100%;height:auto;background:#102d3a;border-radius:12px">

        <text x="180" y="30" text-anchor="middle"
          fill="white" font-size="16" font-weight="bold">
          LIROD SOLAR POWER
        </text>
        <text x="180" y="49" text-anchor="middle"
          fill="#dce8ee" font-size="11">
          ${type.toUpperCase()} PV SYSTEM
        </text>

        ${box(40,65,280,65,"PV ARRAY",pv.toFixed(2)+" kWp")}
        ${line(180,130,180,165,"DC")}
        ${box(40,165,280,65,"DC PROTECTION","Rating to be designed")}
        ${line(180,230,180,270,"DC")}
        ${box(40,270,280,65,"INVERTER",inv.toFixed(2)+" kW")}
    `;

    let nextY = 335;

    if (type !== "on-grid") {
      svg += line(180,nextY,180,nextY+40,"DC");
      svg += box(40,nextY+40,280,65,"BATTERY BANK",battery);
      nextY += 105;
    }

    svg += line(180,nextY,180,nextY+40,"AC");
    svg += box(40,nextY+40,280,65,"AC PROTECTION","Rating to be designed");
    nextY += 105;

    if (type !== "off-grid") {
      svg += line(180,nextY,180,nextY+40,"AC");
      svg += box(40,nextY+40,280,65,"UTILITY GRID","Meter / service");
      nextY += 105;
    }

    svg += `
        ${line(180,nextY,180,nextY+40,"AC")}
        ${box(40,nextY+40,280,65,"LOAD / DISTRIBUTION","AC loads")}

        <text x="180" y="770" text-anchor="middle"
          fill="#dce8ee" font-size="10">
          CONCEPTUAL ONLY · NOT FOR INSTALLATION
        </text>
      </svg>
    `;


    $("edDiagram").innerHTML = svg;

    $("edNotes").innerHTML = `
      <p><b>System:</b> ${escapeHTML(type)}</p>
      <p><b>PV array:</b> ${pv.toFixed(2)} kWp</p>
      <p><b>Inverter:</b> ${inv.toFixed(2)} kW</p>
      <p><b>Battery:</b> ${escapeHTML(battery)}</p>
      <p><b>DC/AC ratio:</b> ${(pv/inv).toFixed(2)}</p>
      <p><b>Required design checks:</b> String sizing, MPPT limits,
      short-circuit current, AC/DC protection, cable ampacity,
      voltage drop, grounding and utility interconnection.</p>
    `;
  }

  $("edGenerate").addEventListener("click", generate);

  $("edPrint").addEventListener("click", () => {
    const content = $("edDiagram").innerHTML;
    const win = window.open("", "_blank");

    if (!win) {
      alert("Allow pop-ups in Safari to print the diagram.");
      return;
    }

    win.document.write(`
      <!doctype html>
      <html><head><title>LiRod PV Electrical Diagram</title>
      <style>
        body{font-family:Arial;padding:20px}
        svg{max-width:100%;height:auto}
      </style></head><body>
      <h2>LiRod Solar Power - PV Electrical Diagram</h2>
      ${content}
      <script>window.onload=()=>window.print();<\/script>
      </body></html>
    `);
    win.document.close();
  });

  generate();
})();
