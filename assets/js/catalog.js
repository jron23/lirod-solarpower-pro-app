
(() => {
  "use strict";

  
const catalog = [
  {category:"Solar Panels",name:"Monocrystalline PV Module",description:"Solar photovoltaic panel. Verify wattage, Voc, Vmp, Isc and datasheet.",unit:"pcs"},
  {category:"Hybrid Inverters",name:"Deye SUN-6K-SG04LP1-EU-SM2",description:"Deye 6 kW single-phase hybrid inverter. Verify exact regional suffix, battery compatibility and MPPT limits.",unit:"unit"},
  {category:"Hybrid Inverters",name:"Solis S6-EH1P6K-L-PLUS",description:"Solis 6 kW single-phase hybrid inverter. Verify battery voltage, MPPT limits and backup output.",unit:"unit"},
  {category:"Hybrid Inverters",name:"GoodWe ES Series GW6000-ES",description:"GoodWe single-phase hybrid inverter model family. Confirm exact model suffix and battery compatibility.",unit:"unit"},
  {category:"Hybrid Inverters",name:"Sungrow SH6.0RS",description:"Sungrow 6 kW single-phase hybrid inverter. Verify battery compatibility and local model availability.",unit:"unit"},
  {category:"Hybrid Inverters",name:"Growatt SPH 6000TL BL-UP",description:"Growatt single-phase hybrid inverter. Confirm exact revision, battery voltage and grid requirements.",unit:"unit"},
  {category:"Off-Grid Inverters",name:"Growatt SPF 5000 ES",description:"Growatt 5 kW off-grid inverter. Verify battery voltage, PV input limits and parallel capability.",unit:"unit"},
  {category:"Hybrid Inverters",name:"Deye SUN-5K-SG05LP1-EU",description:"Deye low-voltage hybrid/off-grid capable inverter family. Confirm exact suffix and operating mode.",unit:"unit"},
  {category:"Grid Inverters",name:"Growatt MIN 5000TL-X",description:"Growatt 5 kW grid-tie inverter. Verify grid certification and local utility requirements.",unit:"unit"},
  {category:"Grid Inverters",name:"Solis S5-GR1P5K",description:"Solis 5 kW single-phase grid-tie inverter. Verify exact revision and grid compliance.",unit:"unit"},
  {category:"Battery Storage",name:"LiFePO4 Battery",description:"Lithium iron phosphate battery. Verify nominal voltage, capacity and BMS.",unit:"unit"},
  {category:"Mounting Systems",name:"PV Mounting Rail",description:"Solar panel mounting rail. Verify roof type and structural requirements.",unit:"length"},
  {category:"Mounting Systems",name:"Roof Mounting Accessories",description:"Roof hooks, clamps, brackets and fasteners.",unit:"set"},
  {category:"DC Protection",name:"DC Circuit Breaker",description:"DC-rated protective device. Verify voltage and current ratings.",unit:"pcs"},
  {category:"DC Protection",name:"DC Surge Protection Device",description:"PV DC surge protective device. Verify protection type and voltage.",unit:"pcs"},
  {category:"AC Protection",name:"AC Circuit Breaker",description:"AC protective breaker. Verify poles, current and breaking capacity.",unit:"pcs"},
  {category:"AC Protection",name:"AC Surge Protection Device",description:"AC surge protective device. Verify system voltage and type.",unit:"pcs"},
  {category:"PV Cables",name:"Solar DC Cable",description:"PV-rated DC cable. Verify conductor size, insulation and route length.",unit:"meter"},
  {category:"AC Cables",name:"AC Power Cable",description:"AC cable. Verify conductor size, installation method and load.",unit:"meter"},
  {category:"Grounding",name:"Grounding Cable",description:"Protective earthing conductor. Verify required conductor size.",unit:"meter"},
  {category:"Grounding",name:"Grounding Accessories",description:"Ground rods, lugs, clamps and bonding accessories.",unit:"lot"},
  {category:"PV Connectors",name:"MC4-Compatible PV Connector",description:"PV DC connector. Verify manufacturer compatibility and ratings.",unit:"pair"},
  {category:"Conduits",name:"Electrical Conduit and Fittings",description:"Conduit, bends, connectors and fittings for cable protection.",unit:"lot"},

  {category:"Hybrid Inverters",name:"3kW–5kW Single-Phase Hybrid Inverter",description:"Low-voltage or high-voltage battery hybrid inverter. Verify exact model, battery compatibility, MPPT limits, EPS output and Philippine grid compliance.",unit:"unit"},
  {category:"Hybrid Inverters",name:"8kW–12kW Hybrid Inverter",description:"Single-phase or three-phase hybrid inverter. Verify phase configuration, battery voltage, maximum PV input and backup output.",unit:"unit"},
  {category:"Hybrid Inverters",name:"15kW–20kW Hybrid Inverter",description:"Commercial or residential hybrid inverter. Verify grid connection, battery compatibility, protection and certification.",unit:"unit"},
  {category:"Hybrid Inverters",name:"25kW–50kW Hybrid Inverter",description:"Large hybrid inverter. Verify three-phase requirements, parallel operation, battery configuration and utility interconnection.",unit:"unit"},

  {category:"Grid Inverters",name:"3kW–10kW On-Grid Inverter",description:"Grid-tie inverter. Verify MPPT range, grid protection, anti-islanding and utility requirements.",unit:"unit"},
  {category:"Grid Inverters",name:"12kW–20kW On-Grid Inverter",description:"Commercial grid-tie inverter. Verify phase configuration, string design and grid compliance.",unit:"unit"},
  {category:"Grid Inverters",name:"25kW–50kW On-Grid Inverter",description:"Large commercial grid-tie inverter. Verify string inputs, protection coordination and utility approval.",unit:"unit"},

  {category:"Off-Grid Inverters",name:"3kW–5kW Off-Grid Inverter",description:"Standalone inverter. Verify battery voltage, surge capacity, PV input and generator compatibility.",unit:"unit"},
  {category:"Off-Grid Inverters",name:"6kW–12kW Off-Grid Inverter",description:"Standalone or parallel-capable inverter. Verify battery configuration and maximum charging current.",unit:"unit"},
  {category:"Off-Grid Inverters",name:"15kW–50kW Off-Grid Inverter",description:"Large off-grid system inverter. Verify three-phase output, parallel operation and battery bank requirements.",unit:"unit"},

  {category:"Battery Storage",name:"51.2V 100Ah LiFePO4 Battery",description:"Nominal 5.12kWh battery. Verify BMS current, communication protocol, warranty and inverter compatibility.",unit:"unit"},
  {category:"Battery Storage",name:"51.2V 200Ah LiFePO4 Battery",description:"Nominal 10.24kWh battery. Verify usable capacity, BMS limits and parallel connection requirements.",unit:"unit"},
  {category:"Battery Storage",name:"51.2V 300Ah LiFePO4 Battery",description:"Nominal 15.36kWh battery. Verify usable capacity, continuous discharge current and BMS protection.",unit:"unit"},
  {category:"Battery Storage",name:"51.2V Battery Rack and Cabinet",description:"Battery enclosure or rack. Verify dimensions, ventilation, protection and manufacturer installation requirements.",unit:"unit"},

  {category:"DC Protection",name:"PV DC Fuse and Fuse Holder",description:"PV-rated fuse and holder. Verify DC voltage, current rating, interrupting capacity and coordination with module strings.",unit:"set"},
  {category:"DC Protection",name:"PV DC Isolator",description:"DC load-break isolator. Verify PV voltage, current, poles and utilization category.",unit:"pcs"},
  {category:"DC Protection",name:"PV DC SPD Type 2",description:"PV surge protection device. Verify Ucpv, protection level, system voltage and grounding arrangement.",unit:"pcs"},
  {category:"AC Protection",name:"AC Main Circuit Breaker",description:"AC breaker for inverter output or main distribution. Verify poles, current, breaking capacity and cable coordination.",unit:"pcs"},
  {category:"AC Protection",name:"AC Isolator Switch",description:"AC isolation switch. Verify voltage, current, poles and enclosure rating.",unit:"pcs"},
  {category:"AC Protection",name:"AC SPD Type 2",description:"AC surge protection device. Verify system voltage, poles, protection level and earthing arrangement.",unit:"pcs"},

  {category:"PV Cables",name:"PV DC Cable 4mm²",description:"Solar DC cable. Verify conductor material, insulation, temperature rating and applicable PV cable standard.",unit:"meter"},
  {category:"PV Cables",name:"PV DC Cable 6mm²",description:"Solar DC cable. Confirm ampacity and voltage drop against the actual installation design.",unit:"meter"},
  {category:"PV Cables",name:"PV DC Cable 10mm²",description:"Solar DC cable. Confirm current capacity, route length and voltage drop.",unit:"meter"},
  {category:"PV Connectors",name:"MC4-Compatible Connector Pair",description:"PV connector pair. Use compatible connectors from the same manufacturer and verify voltage and current ratings.",unit:"pair"},

  {category:"Grounding",name:"Copper Ground Rod",description:"Grounding electrode. Verify dimensions, material, soil conditions and local electrical requirements.",unit:"pcs"},
  {category:"Grounding",name:"Grounding Lug and Bonding Clamp",description:"Grounding and bonding accessories. Verify conductor size, material compatibility and corrosion resistance.",unit:"set"},

  {category:"Mounting Systems",name:"Solar Panel Mounting Rail",description:"Aluminum mounting rail. Verify roof type, span, wind loading and structural design.",unit:"length"},
  {category:"Mounting Systems",name:"Mid Clamp and End Clamp Set",description:"PV module mounting clamps. Verify module frame thickness and rail compatibility.",unit:"set"},
  {category:"Mounting Systems",name:"Roof Hook and L-Foot Set",description:"Roof mounting hardware. Verify roof material, structural attachment and waterproofing details.",unit:"set"},

  {category:"ATS and Transfer Equipment",name:"Automatic Transfer Switch (ATS)",description:"Automatic source transfer equipment. Verify poles, rated current, voltage, source arrangement and inverter compatibility.",unit:"unit"},
  {category:"Net Metering Equipment",name:"Bi-Directional Energy Meter",description:"Metering equipment for approved net-metering installations. Confirm utility specifications and approval requirements.",unit:"unit"}

];

  const view = document.getElementById("view-catalog");

  if (!view) return;

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[c]));

  const KEY = "lirodSolarPowerPro.catalog.v1";

  let saved = [];

  try {
    saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (error) {
    saved = [];
  }

  view.innerHTML = `
    <div class="page-heading">
      <div>
        <p class="eyebrow">PHILIPPINE MARKET · APP-002</p>
        <h1>Philippine PV Catalog</h1>
        <p class="muted">Search and manage solar equipment references.</p>
      </div>
    </div>

    <div class="panel">
      <h2>Equipment Reference Library</h2>
      <p class="muted">
        Reference specifications must be checked against manufacturer
        datasheets. Supplier prices must be verified before quotation.
      </p>

      <div class="fields">
        <label>Search equipment
          <input id="catalogSearch" type="search"
            placeholder="Search name, category or description">
        </label>

        <label>Equipment category
          <select id="catalogCategory">
            <option value="">All categories</option>
          </select>
        </label>
      </div>

      <p class="note">
        Price status: Not verified. No live supplier prices are assumed.
      </p>
      <div id="catalogResults" class="records"></div>
    </div>

    <div class="panel">
      <h2>Add supplier reference</h2>
      <p class="muted">
        Record an actual supplier quotation or verified market price.
      </p>

      <form id="catalogForm">
        <label>Equipment name
          <input id="catalogName" required
            placeholder="e.g. 550 W N-type solar module">
        </label>

        <div class="fields">
          <label>Brand
            <input id="catalogBrand" placeholder="Brand">
          </label>
          <label>Model
            <input id="catalogModel" placeholder="Model number">
          </label>
        </div>

        <label>Category
          <input id="catalogNewCategory" required
            placeholder="e.g. Solar panels">
        </label>

        <label>Supplier
  <input id="catalogSupplier" placeholder="Supplier name">
</label>

<div class="fields">
  <label>Supplier location
    <input id="catalogLocation"
      placeholder="e.g. Batangas, Cavite, Metro Manila">
  </label>

  <label>Contact details
    <input id="catalogContact"
      placeholder="Phone, email or Facebook page">
  </label>
</div>

<label>Supplier price status
  <select id="catalogPriceStatus">
    <option value="not_verified">NOT VERIFIED</option>
    <option value="published">PUBLISHED PRICE</option>
    <option value="quotation_required">QUOTATION REQUIRED</option>
  </select>
</label>

        <div class="fields">
          <label>Verified unit price (₱)
            <input id="catalogPrice" type="number" min="0"
              step=".01" placeholder="Leave blank if unknown">
          </label>
          <label>Price date
            <input id="catalogDate" type="date">
          </label>
        </div>

        <label>Source / product URL
          <input id="catalogSource" type="url"
            placeholder="https://...">
        </label>

        <label>Specifications / notes
          <textarea id="catalogNotes" rows="3"
            placeholder="Datasheet details, ratings and supplier notes"></textarea>
        </label>

        <button class="primary" type="submit">
          Save Supplier Reference
        </button>
      </form>
    </div>

   <div class="section-title">
  <div>
    <h2>Saved supplier references</h2>
    <p class="muted">Search and manage your Philippine suppliers.</p>
  </div>
</div>

<div class="panel">
  <div class="fields">
    <label>Search supplier or equipment
      <input id="savedSupplierSearch" type="search"
        placeholder="Name, brand, model, supplier or location">
    </label>

    <label>Equipment category
      <select id="savedSupplierCategory">
        <option value="">All categories</option>
      </select>
    </label>

    <label>Price status
      <select id="savedSupplierStatus">
        <option value="">All price statuses</option>
        <option value="published">PUBLISHED PRICE</option>
        <option value="quotation_required">QUOTATION REQUIRED</option>
        <option value="not_verified">NOT VERIFIED</option>
      </select>
    </label>
  </div>
</div>

<div class="section-title">
  <div>
    <h2>Supplier Directory</h2>
    <p class="muted">Suppliers grouped by company, with their saved equipment references.</p>
  </div>
</div>

<div id="supplierDirectory" class="records"></div>

<div id="savedCatalog" class="records"></div>
  `;

  const $ = id => document.getElementById(id);

  const categories = [...new Set(
    catalog.map(item => item.category)
  )].sort();

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    $("catalogCategory").appendChild(option);
  });

  function renderCatalog() {
  const query = $("catalogSearch").value.toLowerCase().replace(/\s+/g, "");
    const category = $("catalogCategory").value;

    const results = catalog.filter(item => {
      const text = [
        item.name, item.category, item.description
      ].join("").toLowerCase().replace(/\s+/g, "");

      return text.includes(query) &&
        (!category || item.category === category);
    });

    $("catalogResults").innerHTML = results.length
      ? results.map(item => `
        <article class="project-row">
          <div>
            <small>${escapeHTML(item.category)}</small>
            <br>
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.description)}</p>
            <small>Unit: ${escapeHTML(item.unit)}</small>
            ${(() => {
  const reference = saved.find(ref =>
    String(ref.name || "").trim().toLowerCase() ===
      String(item.name || "").trim().toLowerCase() &&
    String(ref.category || "").trim().toLowerCase() ===
      String(item.category || "").trim().toLowerCase() &&
    ref.price !== null &&
    Number.isFinite(Number(ref.price)) &&
    Number(ref.price) > 0
  );

  return reference
    ? `<p class="note">Supplier price: ₱${Number(reference.price).toLocaleString("en-PH", {minimumFractionDigits: 2})} — ${escapeHTML(reference.supplier || "Supplier not specified")}</p>`
    : `<p class="note">Supplier price: Not verified</p>`;
})()}
<button class="primary" type="button"
  data-add-bom="${escapeHTML(item.name)}"
  data-category="${escapeHTML(item.category)}"
  data-description="${escapeHTML(item.description)}"
  data-unit="${escapeHTML(item.unit)}">
  + Add to BOM
</button>
          </div>
        </article>
      `).join("")
      : '<p class="empty">No matching equipment found.</p>';
  }
$("catalogResults").addEventListener("click", event => {
  const button = event.target.closest("[data-add-bom]");
  if (!button) return;

  const item = {
    name: button.dataset.addBom,
    category: button.dataset.category,
    description: button.dataset.description,
    quantity: 1,
    unit: button.dataset.unit || "pcs",
    price: 0
  };

  const key = "lirodSolarPowerPro.bomCatalogQueue.v1";

  try {
    const queue = JSON.parse(localStorage.getItem(key) || "[]");
    queue.push(item);
    localStorage.setItem(key, JSON.stringify(queue));

    button.textContent = "Added to BOM";
    button.disabled = true;
    alert("Equipment added to BOM queue. Open Bill of Materials and load your PV design.");
  } catch {
    alert("Unable to save equipment.");
  }
});

function renderSupplierDirectory() {
  const container = $("supplierDirectory");
  if (!container) return;

  const groups = {};

  saved.forEach(item => {
    const name = (item.supplier || "Supplier not entered").trim();
    if (!groups[name]) groups[name] = [];
    groups[name].push(item);
  });

  const names = Object.keys(groups).sort();

  container.innerHTML = names.length
    ? names.map(name => {
        const items = groups[name];
        const first = items[0];

        return `
          <article class="supplier-company">
            <strong>${escapeHTML(name)}</strong>
            <p>${items.length} equipment reference(s)</p>

            <small>
              Location: ${escapeHTML(first.location || "Not entered")}
            </small>
            <br>
            <small>
              Contact: ${escapeHTML(first.contact || "Not entered")}
            </small>

            ${items.map(item => {
              const status =
                item.priceStatus === "published"
                  ? "PUBLISHED PRICE"
                  : item.priceStatus === "quotation_required"
                    ? "QUOTATION REQUIRED"
                    : "NOT VERIFIED";

              return `
                <div class="supplier-reference">
                  <p>
                    <strong>${escapeHTML(item.name || "Unnamed equipment")}</strong>
                    <br>
                    <small>${escapeHTML(item.category || "Uncategorized")}</small>
                  </p>

                  <small>Brand: ${escapeHTML(item.brand || "Not entered")}</small>
                  <br>
                  <small>Model: ${escapeHTML(item.model || "Not entered")}</small>
                  <br>
                  <small>Price status: ${status}</small>
                  <br>
<small>Supplier: ${escapeHTML(item.supplier || "Not entered")}</small>
<br>
<small>Location: ${escapeHTML(item.location || "Not entered")}</small>
<br>
<small>Contact: ${escapeHTML(item.contact || "Not entered")}</small>
<br>
<small>Price date: ${escapeHTML(item.date || "Not entered")}</small>
<br>
<small>Specifications: ${escapeHTML(item.notes || "Not entered")}</small>

                  <p>
                    ${item.price !== null &&
                      item.price !== undefined &&
                      Number.isFinite(Number(item.price))
                      ? "₱" + Number(item.price).toLocaleString("en-PH")
                      : "Price not entered"}
                  </p>

                  ${item.source ? `
                    <a href="${escapeHTML(item.source)}"
                       target="_blank" rel="noopener">
                      Open supplier source
                    </a>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </article>
        `;
      }).join("")
    : '<p class="empty">No supplier records yet.</p>';
}

  function renderSaved() {
  const query = $("savedSupplierSearch").value
    .toLowerCase().trim();

  const category = $("savedSupplierCategory").value;
  const status = $("savedSupplierStatus").value;

  const categories = [...new Set(
    saved.map(item => item.category).filter(Boolean)
  )].sort();

  const categorySelect = $("savedSupplierCategory");
  const previousCategory = categorySelect.value;

  categorySelect.innerHTML =
    '<option value="">All categories</option>' +
    categories.map(value =>
      `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`
    ).join("");

  categorySelect.value = categories.includes(previousCategory)
    ? previousCategory : "";

  const filtered = saved
    .map((item, index) => ({item, index}))
    .filter(({item}) => {
      const searchable = [
        item.name, item.brand, item.model,
        item.supplier, item.location, item.contact,
        item.category, item.notes
      ].join(" ").toLowerCase();

      const itemStatus = item.priceStatus || "not_verified";

      return searchable.includes(query) &&
        (!category || item.category === category) &&
        (!status || itemStatus === status);
    });

  $("savedCatalog").innerHTML = filtered.length
    ? filtered.map(({item, index}) => `
      <article class="project-row">
        <div>
          <strong>${escapeHTML(item.name)}</strong>
          <p>${escapeHTML(item.category)}</p>
          <small>Brand: ${escapeHTML(item.brand || "Not entered")}</small>
          <br>
          <small>Model: ${escapeHTML(item.model || "Not entered")}</small>
          <br>
          <small>Supplier: ${escapeHTML(item.supplier || "Not entered")}</small>
          <br>
          <small>Location: ${escapeHTML(item.location || "Not entered")}</small>
          <br>
          <small>Contact: ${escapeHTML(item.contact || "Not entered")}</small>
          <br>
          <small>Price status: ${escapeHTML(
            item.priceStatus === "published"
              ? "PUBLISHED PRICE"
              : item.priceStatus === "quotation_required"
                ? "QUOTATION REQUIRED"
                : "NOT VERIFIED"
          )}</small>
          <p>${item.price === null || item.price === undefined
            ? "Price not entered"
            : "₱" + Number(item.price).toLocaleString("en-PH")
          }</p>
          <small>Price date: ${escapeHTML(item.date || "Not entered")}</small>
          ${item.source ? `
            <p><a href="${escapeHTML(item.source)}"
              target="_blank" rel="noopener">Open source</a></p>
          ` : ""}
          <p>${escapeHTML(item.notes || "")}</p>
        </div>
        <button class="delete" data-remove="${index}">
          Delete
        </button>
      </article>
    `).join("")
    : '<p class="empty">No matching supplier references found.</p>';

  $("savedCatalog").querySelectorAll("[data-remove]")
    .forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this supplier reference?")) return;

        saved.splice(Number(button.dataset.remove), 1);
        localStorage.setItem(KEY, JSON.stringify(saved));
        renderSaved();
      });
    });
        renderSupplierDirectory();
}

  $("catalogSearch").addEventListener("input", renderCatalog);
  $("catalogCategory").addEventListener("change", renderCatalog);

$("savedSupplierSearch").addEventListener("input", renderSaved);
$("savedSupplierCategory").addEventListener("change", renderSaved);
$("savedSupplierStatus").addEventListener("change", renderSaved);  
  $("catalogForm").addEventListener("submit", event => {
    event.preventDefault();

    const source = $("catalogSource").value.trim();

    if (source) {
      try {
        const url = new URL(source);
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        alert("Enter a valid HTTP or HTTPS source URL.");
        return;
      }
    }

    const rawPrice = $("catalogPrice").value;

    saved.unshift({
      name: $("catalogName").value.trim(),
      brand: $("catalogBrand").value.trim(),
      model: $("catalogModel").value.trim(),
      category: $("catalogNewCategory").value.trim(),
      supplier: $("catalogSupplier").value.trim(),
location: $("catalogLocation").value.trim(),
contact: $("catalogContact").value.trim(),
priceStatus: $("catalogPriceStatus").value,
price: rawPrice === "" ? null : Number(rawPrice),
      date: $("catalogDate").value,
      source,
      notes: $("catalogNotes").value.trim()
    });

    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
      $("catalogForm").reset();
      renderSaved();
      alert("Supplier reference saved on this device.");
    } catch {
      alert("Unable to save. Check available browser storage.");
    }
  });
// ===== PV SYSTEM BUILD LIBRARY =====
const buildPanel = `
<div class="panel" id="pvBuildLibrary">
  <h2>PV System Build Library</h2>
  <p class="muted">Suggested Philippine PV system configurations from 3 kW to 50 kW.</p>

  <div class="fields">
    <label>System Type
      <select id="buildType">
        <option value="Hybrid">Hybrid</option>
        <option value="Off-grid">Off-grid</option>
        <option value="On-grid">On-grid</option>
      </select>
    </label>
    <label>System Capacity
      <select id="buildSize">
        ${[3,4,5,6,8,10,12,15,16,20,25,30,35,40,45,50]
          .map(k => `<option value="${k}">${k} kW</option>`).join("")}
      </select>
    </label>
    <label>Solar Panel Rating (W)
      <input id="buildPanelW" type="number" min="100" value="620">
    </label>
    <label>Battery Option
      <select id="buildBattery">
        <option value="none">No battery</option>
        <option value="include">Include battery - capacity to be engineered</option>
      </select>
    </label>
    <label>Battery Module Voltage (V)
  <input id="buildBatteryVoltage" type="number" min="12" max="1000" step="0.1" value="51.2">
</label>

<label>Battery Capacity (Ah)
  <input id="buildBatteryAh" type="number" min="1" max="5000" value="300">
</label>

<label>Number of Battery Modules
  <input id="buildBatteryQty" type="number" min="1" max="100" step="1" value="1">
</label>
<label>Battery Price per Module (₱)
  <input id="buildBatteryPrice" type="number" min="0" step="0.01" value="0">
</label>
    <label>ATS Option
      <select id="buildATS">
        <option value="no">Not included</option>
        <option value="yes">Include ATS - compatibility to be checked</option>
      </select>
    </label>
    <label>Net-Metering Option
      <select id="buildNet">
        <option value="no">Not included</option>
        <option value="yes">Include net-metering allowance</option>
      </select>
    </label>
  </div>

  <button class="primary" id="generateBuild">Generate Suggested Build</button>
  <div id="buildResult"></div>
  <button class="primary" id="copyBuildBOM" disabled>Copy Build to BOM</button>
  <p class="note">Preliminary reference only. Verify inverter sizing, battery capacity, strings, cable sizes, protection ratings, ATS compatibility, roof structure and utility requirements before installation.</p>
</div>
`;

view.querySelector(".page-heading").insertAdjacentHTML(
  "afterend", buildPanel
);

let currentBuildItems = [];

function generatePVBuild() {
  const type = $("buildType").value;
  const kw = Number($("buildSize").value);
  const panelW = Number($("buildPanelW").value);
  const battery = $("buildBattery").value;
const batteryVoltage = Number($("buildBatteryVoltage").value);
const batteryAh = Number($("buildBatteryAh").value);
const batteryQty = Number($("buildBatteryQty").value);
 const batteryPrice = Number($("buildBatteryPrice").value) || 0;
const ats = $("buildATS").value;
  const net = $("buildNet").value;

  if (!Number.isFinite(panelW) || panelW < 100) {
    alert("Enter a valid solar panel wattage.");
    return;
  }

  if (type === "Off-grid" && net === "yes") {
    alert("Off-grid systems do not qualify for ordinary grid-export net metering. Select a grid-connected system.");
    return;
  }
if (battery === "include" || type === "Off-grid") {
  if (
    !Number.isFinite(batteryVoltage) || batteryVoltage <= 0 ||
    !Number.isFinite(batteryAh) || batteryAh <= 0 ||
    !Number.isInteger(batteryQty) || batteryQty < 1
  ) {
    alert("Enter valid battery voltage, Ah capacity and module quantity.");
    return;
  }
}
  const panelCount = Math.ceil(kw * 1000 / panelW);

  currentBuildItems = [
    {
      name: "Solar PV Module",
      category: "Solar Panels",
      quantity: panelCount,
      unit: "pcs",
      description: panelW + " W per module; verify string design and datasheet."
    },
    {
      name: type + " Solar Inverter",
      category: type + " Inverters",
      quantity: 1,
      unit: "unit",
      description: "Select model and quantity after checking capacity, MPPT and electrical limits."
    },
    {
      name: "PV Mounting System",
      category: "Mounting Systems",
      quantity: 1,
      unit: "lot",
      description: "Determine rail, clamps and roof attachments from actual site survey."
    },
    {
      name: "DC Protection and Isolators",
      category: "DC Protection",
      quantity: 1,
      unit: "lot",
      description: "Engineer to specify protective device ratings and quantities."
    },
    {
      name: "AC Protection and Isolators",
      category: "AC Protection",
      quantity: 1,
      unit: "lot",
      description: "Engineer to specify protective device ratings and quantities."
    },
    {
      name: "Solar DC Cable and Connectors",
      category: "PV Cables",
      quantity: 1,
      unit: "lot",
      description: "Measure actual route and calculate conductor sizes."
    },
    {
      name: "AC Cable and Conduit",
      category: "AC Cables",
      quantity: 1,
      unit: "lot",
      description: "Determine from actual route, load and installation method."
    },
    {
      name: "Grounding and Bonding Materials",
      category: "Grounding",
      quantity: 1,
      unit: "lot",
      description: "Verify grounding and bonding design."
    }
  ];

  if (battery === "include" || type === "Off-grid") {
  const batteryEnergyKwh =
    (batteryVoltage * batteryAh * batteryQty) / 1000;

  currentBuildItems.push({
    name: "LiFePO4 Battery and BMS",
    category: "Battery Storage",
    quantity: batteryQty,
    price: batteryPrice,
    unit: "modules",
    description:
      batteryVoltage + " V × " +
      batteryAh + " Ah per module; " +
      batteryEnergyKwh.toFixed(2) +
      " kWh nominal combined energy. Verify usable capacity, BMS limits, inverter compatibility and bank configuration."
  });
}
  if (ats === "yes") {
    currentBuildItems.push({
      name: "Automatic Transfer Switch",
      category: "ATS",
      quantity: 1,
      unit: "unit",
      description: "Include only after checking inverter and generator compatibility."
    });
  }

  if (net === "yes") {
    currentBuildItems.push({
      name: "Net-Metering Equipment and Application Allowance",
      category: "Net Metering",
      quantity: 1,
      unit: "lot",
      description: "Subject to distribution utility approval and applicable requirements."
    });
  }

  $("buildResult").innerHTML = `
    <div class="result">
      <small>SUGGESTED SYSTEM BUILD</small>
      <h3>${type} · ${kw} kW</h3>
      <strong>${panelCount} solar panels</strong>
      <p>${panelW} W per panel · ${ (panelCount * panelW / 1000).toFixed(2) } kWp DC array</p>
      <p>${currentBuildItems.length} BOM categories prepared.</p>
    </div>
    <div class="records">
      ${currentBuildItems.map(item => `
        <article class="project-row">
          <div>
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.description)}</p>
            <small>Quantity: ${item.quantity} ${escapeHTML(item.unit)}</small>
          </div>
        </article>
      `).join("")}
    </div>
  `;

  $("copyBuildBOM").disabled = false;
}

$("generateBuild").addEventListener("click", generatePVBuild);

$("copyBuildBOM").addEventListener("click", () => {
  if (!currentBuildItems.length) return;

  try {
    const key = "lirodSolarPowerPro.bomCatalogQueue.v1";
    const queue = JSON.parse(localStorage.getItem(key) || "[]");

    const entries = currentBuildItems.map(item => ({
      ...item,
      description: "Suggested build: " + item.description,
      price: Number(item.price) || 0
    }));

    localStorage.setItem(
      key,
      JSON.stringify([...queue, ...entries])
    );

    localStorage.setItem(
      "lirodSolarPowerPro.suggestedBuildMeta.v1",
      JSON.stringify({
        systemType: $("buildType").value,
        requestedCapacityKw: Number($("buildSize").value),
        panelWatts: Number($("buildPanelW").value),
        panelCount: currentBuildItems.find(
          x => x.name === "Solar PV Module"
        )?.quantity || 0,
        actualArrayKwp:
          (currentBuildItems.find(
            x => x.name === "Solar PV Module"
          )?.quantity || 0) *
          Number($("buildPanelW").value) / 1000,
        batteryOption: $("buildBattery").value,
       batteryVoltage: Number($("buildBatteryVoltage").value),
       batteryCapacityAh: Number($("buildBatteryAh").value),
       batteryModuleQuantity: Number($("buildBatteryQty").value),
       batteryNominalKwh:
       $("buildBattery").value === "include" ||
       $("buildType").value === "Off-grid"
    ? (
        Number($("buildBatteryVoltage").value) *
        Number($("buildBatteryAh").value) *
        Number($("buildBatteryQty").value) / 1000
      )
    : 0, 
        atsOption: $("buildATS").value,
        netMeteringOption: $("buildNet").value,
        created: new Date().toISOString()
      })
    );

    alert("Suggested build added to BOM queue. Open Bill of Materials and review all quantities and specifications.");
    $("copyBuildBOM").disabled = true;

  } catch (error) {
    alert("Unable to add build to BOM. Check browser storage.");
  }
});
// ===== END PV SYSTEM BUILD LIBRARY =====
  renderCatalog();
  renderSaved();
})();
