
(() => {
  "use strict";

  const DESIGN_KEY = "lirodSolarPowerPro.designs.v1";
  const BOM_KEY = "lirodSolarPowerPro.boms.v1";
  const section = document.getElementById("view-bom");

  if (!section) return;

  const money = value => "₱" + Number(value || 0).toLocaleString(
    "en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  );

  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));

  const read = key => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };

  let designs = read(DESIGN_KEY);
  let boms = read(BOM_KEY);
  let items = [];
  let activeDesign = null;

  section.innerHTML = `
    <div class="page-heading">
      <div>
        <p class="eyebrow">MATERIAL PLANNING · APP-002</p>
        <h1>Bill of Materials</h1>
        <p class="muted">Generate and cost materials from saved PV designs.</p>
      </div>
    </div>

    <div class="panel">
      <h2>Select saved PV design</h2>
      <label>PV design
        <select id="bomDesign">
          <option value="">Select a saved PV design</option>
          ${designs.map(d => `
            <option value="${escapeHTML(d.id)}">
              ${escapeHTML(d.name || "Untitled design")} — 
              ${Number(d.installedKwp || 0).toFixed(2)} kWp
            </option>
          `).join("")}
        </select>
      </label>
      <button class="primary" id="loadBomDesign" type="button">
        Load PV Design
      </button>
      <div id="bomDesignInfo"></div>
    </div>

    <div class="panel">
      <h2>Equipment and materials</h2>
      <p class="muted">Enter verified supplier prices. Default prices are zero.</p>
      <div id="bomItems"></div>
      <button class="primary" id="addBomItem" type="button">
        + Add material
      </button>
    </div>

    <div class="panel">
      <h2>Installation costing</h2>
      <div class="fields">
        <label>Equipment markup (%)
          <input id="bomMarkup" type="number" min="0" max="1000" step="1" value="20">
        </label>
        <label>Labor (₱)
          <input id="bomLabor" type="number" min="0" step="100" value="15000">
        </label>
        <label>Transportation (₱)
          <input id="bomTransport" type="number" min="0" step="100" value="1500">
        </label>
      </div>
      <div class="result" id="bomTotals" aria-live="polite"></div>
      <button class="primary" id="saveBom" type="button">
        Save BOM
      </button>
    </div>

    <div class="section-title">
      <div>
        <h2>Saved BOM records</h2>
        <p class="muted">Stored locally on this device.</p>
      </div>
    </div>
    <div class="records" id="savedBoms"></div>

    <p class="note">
      Preliminary material estimate only. Verify inverter specifications,
      battery configuration, module string design, cable lengths, protection
      ratings, mounting requirements, and supplier prices before purchasing.
    </p>
  `;

  const $ = id => document.getElementById(id);

  function defaultItems(design) {
    return [
      {
        name: "Solar PV Module",
        description: `${design.watts} W solar panel`,
        quantity: design.panelCount,
        unit: "pcs",
        price: 0
      },
      {
        name: "Hybrid / Grid Inverter",
        description: "Confirm model and rating",
        quantity: 1,
        unit: "unit",
        price: 0
      },
      {
        name: "Battery Storage",
        description: "Confirm voltage and capacity",
        quantity: 1,
        unit: "unit",
        price: 0
      },
      {
        name: "PV Mounting Structure",
        description: "Roof-specific mounting materials",
        quantity: design.panelCount,
        unit: "set",
        price: 0
      },
      {
        name: "DC Protection Devices",
        description: "Isolator, breaker and SPD as designed",
        quantity: 1,
        unit: "lot",
        price: 0
      },
      {
        name: "AC Protection Devices",
        description: "Breakers and SPD as designed",
        quantity: 1,
        unit: "lot",
        price: 0
      },
      {
        name: "PV DC Cable",
        description: "Actual route length to be measured",
        quantity: 1,
        unit: "lot",
        price: 0
      },
      {
        name: "Grounding and Accessories",
        description: "Grounding, connectors and labels",
        quantity: 1,
        unit: "lot",
        price: 0
      }
    ];
  }

  function renderItems() {
    $("bomItems").innerHTML = items.map((item, index) => `
      <div class="panel bom-line" data-index="${index}">
        <label>Material / Equipment
          <input data-field="name" value="${escapeHTML(item.name)}">
        </label>
        <label>Description
          <input data-field="description" value="${escapeHTML(item.description)}">
        </label>
        <div class="fields">
          <label>Quantity
            <input data-field="quantity" type="number" min="0" step="0.01"
              value="${Number(item.quantity) || 0}">
          </label>
          <label>Unit
            <input data-field="unit" value="${escapeHTML(item.unit)}">
          </label>
          <label>Unit price (₱)
            <input data-field="price" type="number" min="0" step="0.01"
              value="${Number(item.price) || 0}">
          </label>
          <label>Line total
            <input value="${money(item.quantity * item.price)}" disabled>
          </label>
        </div>
        <button class="delete" type="button" data-remove="${index}">
          Remove item
        </button>
      </div>
    `).join("");

    $("bomItems").querySelectorAll("[data-field]").forEach(input => {
      input.addEventListener("input", () => {
        const row = input.closest("[data-index]");
        const index = Number(row.dataset.index);
        const field = input.dataset.field;

        items[index][field] = ["quantity", "price"].includes(field)
          ? Math.max(0, Number(input.value) || 0)
          : input.value;

        updateTotals();
      });
    });

    $("bomItems").querySelectorAll("[data-remove]").forEach(button => {
      button.addEventListener("click", () => {
        items.splice(Number(button.dataset.remove), 1);
        renderItems();
        updateTotals();
      });
    });

    updateTotals();
  }

  function calculateTotals() {
    const materialCost = items.reduce(
      (sum, item) =>
        sum + (Number(item.quantity) || 0) * (Number(item.price) || 0),
      0
    );

    const markupRate = Math.max(0, Number($("bomMarkup").value) || 0);
    const markup = materialCost * markupRate / 100;
    const labor = Math.max(0, Number($("bomLabor").value) || 0);
    const transport = Math.max(0, Number($("bomTransport").value) || 0);

    return {
      materialCost,
      markupRate,
      markup,
      labor,
      transport,
      total: materialCost + markup + labor + transport
    };
  }

  function updateTotals() {
    if (!$("bomTotals")) return;

    const totals = calculateTotals();

    $("bomTotals").innerHTML = `
      <small>BOM COST SUMMARY</small>
      <p>Equipment cost: <b>${money(totals.materialCost)}</b></p>
      <p>Equipment markup (${totals.markupRate}%): <b>${money(totals.markup)}</b></p>
      <p>Labor: <b>${money(totals.labor)}</b></p>
      <p>Transportation: <b>${money(totals.transport)}</b></p>
      <hr>
      <strong>${money(totals.total)}</strong>
      <p>Estimated project total</p>
    `;

    $("bomItems").querySelectorAll("[data-index]").forEach(row => {
      const item = items[Number(row.dataset.index)];
      const totalInput = row.querySelector('input[disabled]');
      if (totalInput) {
        totalInput.value = money(item.quantity * item.price);
      }
    });
  }

  function loadDesign() {
    const id = $("bomDesign").value;
    activeDesign = designs.find(d => String(d.id) === id) || null;

    if (!activeDesign) {
      $("bomDesignInfo").innerHTML =
        '<p class="empty">Select a valid saved design.</p>';
      items = [];
      renderItems();
      return;
    }

    items = defaultItems(activeDesign);

    $("bomDesignInfo").innerHTML = `
      <div class="result">
        <small>LOADED PV DESIGN</small>
        <strong>${Number(activeDesign.installedKwp).toFixed(2)} kWp</strong>
        <p>
          Customer: ${escapeHTML(activeDesign.name || "Untitled")}<br>
          Location: ${escapeHTML(activeDesign.location || "Not set")}<br>
          Panels: ${activeDesign.panelCount} × ${activeDesign.watts} W
        </p>
      </div>
    `;

    renderItems();
  }

  function renderSaved() {
    $("savedBoms").innerHTML = boms.length
      ? boms.map(bom => `
        <div class="project-row">
          <div>
            <strong>${escapeHTML(bom.name)}</strong><br>
            <small>${escapeHTML(bom.location || "Location not set")}</small>
          </div>
          <strong>${money(bom.total)}</strong>
          <button class="delete" type="button" data-delete="${escapeHTML(bom.id)}">
            Delete
          </button>
        </div>
      `).join("")
      : '<p class="empty">No saved BOM records yet.</p>';

    $("savedBoms").querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this saved BOM?")) return;

        boms = boms.filter(b => b.id !== button.dataset.delete);

        try {
          localStorage.setItem(BOM_KEY, JSON.stringify(boms));
          renderSaved();
        } catch {
          alert("Unable to update local storage.");
        }
      });
    });
  }

  $("loadBomDesign").addEventListener("click", loadDesign);

  $("addBomItem").addEventListener("click", () => {
    items.push({
      name: "New material",
      description: "",
      quantity: 1,
      unit: "pcs",
      price: 0
    });
    renderItems();
  });

  ["bomMarkup", "bomLabor", "bomTransport"].forEach(id => {
    $(id).addEventListener("input", updateTotals);
  });

  $("saveBom").addEventListener("click", () => {
    if (!activeDesign) {
      alert("Please load a saved PV design first.");
      return;
    }

    if (!items.length) {
      alert("Add at least one material before saving.");
      return;
    }

    const totals = calculateTotals();

    const record = {
      id: String(Date.now()),
      name: activeDesign.name || "Untitled BOM",
      location: activeDesign.location || "",
      designId: activeDesign.id,
      capacityKwp: activeDesign.installedKwp,
      panelCount: activeDesign.panelCount,
      items: JSON.parse(JSON.stringify(items)),
      ...totals,
      created: new Date().toISOString()
    };

    boms.unshift(record);

    try {
      localStorage.setItem(BOM_KEY, JSON.stringify(boms));
      renderSaved();
      alert("BOM saved on this device.");
    } catch {
      boms.shift();
      alert("Unable to save BOM. Check available browser storage.");
    }
  });

  renderItems();
  renderSaved();
})();
