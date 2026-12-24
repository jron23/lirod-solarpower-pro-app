
(() => {
"use strict";

const KEY = "lirodSolarPowerPro.designs.v1";
const root = document.getElementById("view-templates");
if (!root) return;

const $ = id => document.getElementById(id);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

let preview = null;

root.innerHTML = `
<div class="page-heading">
  <div>
    <p class="eyebrow">ENGINEERING · APP-002</p>
    <h1>Ready-to-use PV Templates</h1>
    <p class="muted">Create a preliminary design and save it for BOM generation.</p>
  </div>
</div>

<div class="panel">
  <h2>Template configuration</h2>
  <div class="fields">
    <label>System type
      <select id="tplType">
        <option>Hybrid</option>
        <option>Off-grid</option>
        <option>On-grid</option>
      </select>
    </label>
    <label>Capacity
      <select id="tplKw">
        ${Array.from({length:48},(_,i)=>i+3)
          .map(v=>`<option value="${v}">${v} kW</option>`).join("")}
      </select>
    </label>
    <label>Package level
      <select id="tplTier">
        <option>Good</option>
        <option>Better</option>
        <option>Best</option>
      </select>
    </label>
    <label>Panel rating
      <select id="tplPanel">
        <option value="550">550 W</option>
        <option value="580">580 W</option>
        <option value="600">600 W</option>
        <option value="620" selected>620 W</option>
        <option value="630">630 W</option>
      </select>
    </label>
    <label>Customer / Project
      <input id="tplName" placeholder="Customer or project name">
    </label>
    <label>Location
      <input id="tplLocation" placeholder="e.g. Lemery, Batangas">
    </label>
  </div>

  <button class="primary" id="tplPreview">Generate Template</button>
  <div id="tplResult" class="result">
    Select the system configuration.
  </div>
  <button class="primary" id="tplSave" disabled>Save as PV Design</button>
  <p class="note">
    These are preliminary planning templates. Verify all equipment
    compatibility, datasheets, protection, wiring and site conditions.
  </p>
</div>

<div class="panel">
  <h2>Equipment schedule</h2>
  <div id="tplContents">Generate a template to view its equipment schedule.</div>
</div>
`;

function build() {
  const type = $("tplType").value;
  const kw = Number($("tplKw").value);
  const watts = Number($("tplPanel").value);
  const tier = $("tplTier").value;
  const panels = Math.ceil(kw * 1000 / watts);
  const installed = panels * watts / 1000;

  const items = [
    {name:"Solar PV Modules",qty:panels,unit:"pcs",
     note:`${watts} W modules; verify datasheet ratings.`},
    {name:type + " Inverter",qty:1,unit:"unit",
     note:"Select exact model and verify MPPT, output and compatibility."},
    ...(type === "On-grid" ? [] : [{
      name:"LiFePO4 Battery Bank",qty:"TBD",unit:"bank",
      note:"Size from usable kWh, autonomy, DoD and BMS limits."
    }]),
    {name:"PV Mounting Structure",qty:"TBD",unit:"lot",
     note:"Requires actual roof/site survey and structural review."},
    {name:"DC Protection and Isolation",qty:"TBD",unit:"set",
     note:"Ratings require confirmed string and equipment design."},
    {name:"AC Protection and Isolation",qty:"TBD",unit:"set",
     note:"Ratings require inverter output and installation design."},
    {name:"PV DC Cable and Connectors",qty:"TBD",unit:"lot",
     note:"Determine cable size and route from electrical calculations."},
    {name:"AC Cable and Conduit",qty:"TBD",unit:"lot",
     note:"Determine conductor size and route from load calculations."},
    {name:"Grounding and Bonding",qty:"TBD",unit:"lot",
     note:"Finalize from site conditions and applicable requirements."},
    {name:"Labels and Accessories",qty:"TBD",unit:"lot",
     note:"Finalize from approved drawings and installation checklist."}
  ];

  preview = {type,kw,watts,panels,installed,tier,items};

  $("tplResult").innerHTML = `
    <small>PRELIMINARY TEMPLATE</small>
    <strong>${installed.toFixed(2)} kWp · ${panels} panels</strong>
    <p>${esc(type)} · ${esc(tier)} package · ${watts} W modules</p>
  `;

  $("tplContents").innerHTML = `
    <div style="overflow-x:auto">
      <table>
        <thead><tr>
          <th>Equipment</th><th>Qty</th><th>Unit</th><th>Design note</th>
        </tr></thead>
        <tbody>
          ${items.map(x=>`<tr>
            <td>${esc(x.name)}</td>
            <td>${esc(x.qty)}</td>
            <td>${esc(x.unit)}</td>
            <td>${esc(x.note)}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;

  $("tplSave").disabled = false;
}

$("tplPreview").addEventListener("click", build);

$("tplSave").addEventListener("click", () => {
  if (!preview) return;

  const design = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: $("tplName").value.trim() ||
      `${preview.kw}kW ${preview.type} ${preview.tier} Template`,
    location: $("tplLocation").value.trim(),
    daily: 0,
    sun: 4.5,
    derating: 0.8,
    watts: preview.watts,
    requiredKwp: preview.kw,
    panelCount: preview.panels,
    installedKwp: preview.installed,
    systemType: preview.type.toLowerCase(),
    packageLevel: preview.tier,
    templateItems: preview.items,
    created: new Date().toISOString(),
    templateVersion: 1
  };

  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(list)) throw new Error("Invalid saved design data.");

    list.unshift(design);
    localStorage.setItem(KEY, JSON.stringify(list));

    alert("Template saved on this device. Open BOM and select the saved design.");
  } catch (err) {
    alert("Unable to save template: " + err.message);
  }
});
  
})();
