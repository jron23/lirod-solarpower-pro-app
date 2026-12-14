
(() => {
  "use strict";

  
const catalog = [
  {category:"Solar Panels",name:"Monocrystalline PV Module",description:"Solar photovoltaic panel. Verify wattage, Voc, Vmp, Isc and datasheet.",unit:"pcs"},
  {category:"Hybrid Inverters",name:"Hybrid Solar Inverter",description:"Hybrid inverter. Verify rated power, battery voltage and MPPT limits.",unit:"unit"},
  {category:"Grid Inverters",name:"Grid-Tie Solar Inverter",description:"Grid-connected inverter. Verify AC output and grid requirements.",unit:"unit"},
  {category:"Off-Grid Inverters",name:"Off-Grid Solar Inverter",description:"Standalone inverter. Verify output rating and battery compatibility.",unit:"unit"},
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
  {category:"Conduits",name:"Electrical Conduit and Fittings",description:"Conduit, bends, connectors and fittings for cable protection.",unit:"lot"}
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
        <p class="muted">Stored locally on this device.</p>
      </div>
    </div>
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
    const query = $("catalogSearch").value.toLowerCase().trim();
    const category = $("catalogCategory").value;

    const results = catalog.filter(item => {
      const text = [
        item.name, item.category, item.description
      ].join(" ").toLowerCase();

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
  function renderSaved() {
    $("savedCatalog").innerHTML = saved.length
      ? saved.map((item, index) => `
        <article class="project-row">
          <div>
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.category)}</p>
            <small>Brand: ${escapeHTML(item.brand || "Not entered")}</small>
            <br>
            <small>Model: ${escapeHTML(item.model || "Not entered")}</small>
            <br>
            <small>Supplier: ${escapeHTML(item.supplier || "Not entered")}</small>
            <p>
              ${item.price === null
                ? "Price not entered"
                : "₱" + Number(item.price).toLocaleString("en-PH")}
            </p>
            <small>
              Price date: ${escapeHTML(item.date || "Not entered")}
            </small>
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
      : '<p class="empty">No supplier references saved yet.</p>';

    document.querySelectorAll("[data-remove]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this supplier reference?")) return;

        saved.splice(Number(button.dataset.remove), 1);
        localStorage.setItem(KEY, JSON.stringify(saved));
        renderSaved();
      });
    });
  }

  $("catalogSearch").addEventListener("input", renderCatalog);
  $("catalogCategory").addEventListener("change", renderCatalog);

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

  renderCatalog();
  renderSaved();
})();
