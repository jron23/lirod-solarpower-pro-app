<!DOCTYPE html>
<html>
  <head></head>
  <body>
    (() =&gt; { "use strict"; const
    DK="lirodSolarPowerPro.designs.v1",BK="lirodSolarPowerPro.boms.v1",CK="lirodSolarPowerPro.catalog.v1",QK="lirodSolarPowerPro.bomCatalogQueue.v1";
    const root=document.getElementById("view-bom");if(!root)return; const
    $=id=&gt;document.getElementById(id),n=v=&gt;Math.max(0,Number(v)||0),m=v=&gt;"₱"+Number(v||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
    const
    e=v=&gt;String(v??"").replace(/[&amp;&lt;&gt;"']/g,c=&gt;({"&amp;":"&amp;","&lt;":"&lt;","&gt;":"&gt;",'"':""","'":"'"}[c]));
    const read=k=&gt;{try{let x=JSON.parse(localStorage.getItem(k)||"[]");return
    Array.isArray(x)?x:[]}catch{return[]}},save=(k,x)=&gt;localStorage.setItem(k,JSON.stringify(x)),same=(a,b)=&gt;String(a||"").trim().toLowerCase()===String(b||"").trim().toLowerCase();
    let designs=read(DK),boms=read(BK),catalog=read(CK),items=[],active=null,savedRecordToPrint=null,editingBomId=null;
    const logo=new URL("lirod-logo.png",location.href).href; root.innerHTML=`
    <div class="page-heading">
      <div>
        <p class="eyebrow">ENGINEERING MATERIAL TAKEOFF · APP-002</p>
        <h1>Automatic Bill of Materials</h1>
        <p class="muted">Layout-based mounting estimates, measured cable takeoff and branded documents.</p>
      </div>
    </div>
    <div class="panel">
      <h2>1. Select saved PV design</h2>
      <label>
        PV design
        <select id="bomDesign">
          <option value="">Select a saved PV design</option>
          ${designs.map(d=&gt;`
          <option value="${e(d.id)}">${e(d.name||"Untitled")} — ${n(d.installedKwp).toFixed(2)} kWp</option>
          `).join("")}
        </select>
      </label>
      <button class="primary" id="loadBomDesign">Generate BOM from design</button>
      <div id="bomDesignInfo"></div>
    </div>
    <div class="panel">
      <h2>Import PV System Build</h2>
      <p class="muted">Import a generated build from the PV System Build Library into this Bill of Materials.</p>
      <button class="primary" id="importSuggestedBuild">Import Suggested Build</button>
      <div id="suggestedBuildNotice"></div>
    </div>
    <div class="panel">
      <h2>2. Site Survey – Roof Structure</h2>
      <p class="muted">Record actual measurements taken during the site visit. Do not guess structural dimensions.</p>

      <div class="fields">
        <label>
          Survey status
          <select id="roofSurveyStatus">
            <option>Not surveyed</option>
            <option>Survey completed</option>
            <option>Follow-up required</option>
          </select>
        </label>

        <label>
          Roof profile / type
          <input id="roofSurveyProfile" placeholder="Rib-type trapezoidal metal" />
        </label>

        <label>
          Roof sheet thickness (mm)
          <input id="roofSurveySheetThickness" type="number" min="0" step=".1" />
        </label>

        <label>
          Purlin material / type
          <input id="roofSurveyPurlinType" placeholder="C-purlin, Z-purlin, timber" />
        </label>

        <label>
          Purlin width / flange (mm)
          <input id="roofSurveyPurlinWidth" type="number" min="0" step=".1" />
        </label>

        <label>
          Purlin depth (mm)
          <input id="roofSurveyPurlinDepth" type="number" min="0" step=".1" />
        </label>

        <label>
          Purlin thickness (mm)
          <input id="roofSurveyPurlinThickness" type="number" min="0" step=".1" />
        </label>

        <label>
          Purlin spacing center-to-center (m)
          <input id="roofSurveyPurlinSpacing" type="number" min="0" step=".01" placeholder="Measure on site" />
        </label>

        <label>
          Approved maximum rail support span (m)
          <input
            id="roofSurveyApprovedSpan"
            type="number"
            min="0"
            step=".01"
            placeholder="Manufacturer specification"
          />
        </label>

        <label>
          Proposed attachment / fixing
          <input id="roofSurveyAttachment" placeholder="L-foot + aluminum rail" />
        </label>

        <label>
          Surveyed by
          <input id="roofSurveyBy" placeholder="Technician name" />
        </label>

        <label>
          Survey date
          <input id="roofSurveyDate" type="date" />
        </label>
      </div>

      <label>
        Site observations / photo references
        <textarea
          id="roofSurveyNotes"
          rows="3"
          placeholder="Roof condition, corrosion, obstructions, fixing locations and photo references"
        ></textarea>
      </label>

      <p class="note">
        IMPORTANT: Purlin spacing is not automatically the approved rail support span. Verify the mounting
        manufacturer's instructions, roof structure, fasteners and wind-load requirements before installation.
      </p>
    </div>
    <div class="panel">
      <h2>2. Mounting layout calculator</h2>
      <p class="muted">Use module dimensions from the manufacturer datasheet and the actual proposed panel layout.</p>
      <div class="fields">
        <label>
          Roof type
          <select id="bomRoof">
            <option>Not specified</option>
            <option>Metal sheet</option>
            <option>Tile</option>
            <option>Concrete</option>
            <option>Ground mount</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          Panel orientation
          <select id="bomOrientation">
            <option value="portrait">Portrait</option>
            <option value="landscape">Landscape</option>
          </select>
        </label>
        <label>
          Panels per row
          <input id="bomPPR" type="number" min="1" placeholder="Layout input" />
        </label>
        <label>
          Number of rows
          <input id="bomRows" type="number" min="1" placeholder="Layout input" />
        </label>
        <label>
          Module length (mm)
          <input id="bomLen" type="number" min="1" placeholder="Datasheet" />
        </label>
        <label>
          Module width (mm)
          <input id="bomWid" type="number" min="1" placeholder="Datasheet" />
        </label>

        <label>
          Rail lines per row
          <input id="bomRailLines" type="number" min="1" value="2" />
        </label>
        <label>
          Stock rail length (m)
          <input id="bomRailStock" type="number" min=".1" step=".1" value="4.2" />
        </label>
        <label>
          Maximum support spacing (m)
          <input id="bomSupportSpacing" type="number" min=".1" step=".1" placeholder="Manufacturer specification" />
        </label>
        <label>
          Fasteners per roof foot / hook
          <input id="bomFastenersPerFoot" type="number" min="1" step="1" value="2" />
        </label>
        <div id="bomMountResult" class="panel"></div>
      </div>
      <div class="panel">
        <h2>3. Electrical route and design inputs</h2>
        <div class="fields">
          <label>
            PV cable route one-way (m)
            <input id="bomPvRoute" type="number" min="0" step=".1" />
          </label>
          <label>
            PV cable allowance (%)
            <input id="bomPvAllow" type="number" min="0" max="100" value="0" />
          </label>
          <label>
            AC cable route one-way (m)
            <input id="bomAcRoute" type="number" min="0" step=".1" />
          </label>
          <label>
            AC cable allowance (%)
            <input id="bomAcAllow" type="number" min="0" max="100" value="0" />
          </label>
          <label>
            Designed PV strings
            <input id="bomStrings" type="number" min="0" step="1" placeholder="Confirmed design" />
          </label>
          <label>
            DC isolator quantity
            <input id="bomDcIso" type="number" min="0" step="1" placeholder="Confirmed design" />
          </label>
          <label>
            DC SPD quantity
            <input id="bomDcSpd" type="number" min="0" step="1" placeholder="Confirmed design" />
          </label>
          <label>
            AC breaker quantity
            <input id="bomAcBrk" type="number" min="0" step="1" placeholder="Confirmed design" />
          </label>
          <label>
            AC SPD quantity
            <input id="bomAcSpd" type="number" min="0" step="1" placeholder="Confirmed design" />
          </label>
        </div>
        <div id="bomElectricalResult" class="result">
          <small>ELECTRICAL TAKEOFF</small>
          <p>Enter measured routes and confirmed design quantities.</p>
        </div>
        <p class="note">
          PV cable quantity = two conductors (positive and negative) × one-way route × entered allowance. AC quantity is
          route length × allowance only; conductor/core count is not inferred. This tool does not select cable size,
          breaker/fuse ratings, SPD ratings or string configuration.
        </p>
      </div>
      <div class="panel">
        <h2>4. Equipment and materials</h2>
        <label>
          Search Philippine PV catalog
          <input id="bomCatalogSearch" type="search" placeholder="Search item, brand or model" />
        </label>
        <div id="bomCatalogResults"></div>
        <div id="bomQueueNotice"></div>
        <div id="bomItems"></div>
        <button class="primary" id="addBomItem">+ Add custom material</button>
      </div>
      <div class="panel">
        <h2>5. Installation costing</h2>
        <div class="fields">
          <label>
            Equipment markup (%)
            <input id="bomMarkup" type="number" min="0" max="1000" value="20" />
          </label>
          <label>
            Labor (₱)
            <input id="bomLabor" type="number" min="0" value="15000" />
          </label>
          <label>
            Transportation (₱)
            <input id="bomTransport" type="number" min="0" value="1500" />
          </label>
        </div>
        <div class="result" id="bomTotals"></div>
        <button class="primary" id="saveBom">Save BOM</button>
        <button id="printBom">Print / Save branded PDF</button>
      </div>
      <div class="section-title">
        <div>
          <h2>Saved BOM records</h2>
          <p class="muted">Stored locally on this device.</p>
        </div>
      </div>
      <div class="records" id="savedBoms"></div>
      <div class="panel" id="savedBomViewer" hidden="">
        <div class="section-title">
          <div>
            <h2>Saved BOM Record Viewer</h2>
            <p class="muted">Review saved project, roof survey and engineering information.</p>
          </div>
          <div class="saved-viewer-actions">
            <button type="button" id="printSavedBom">Print / Save PDF</button>
            <button type="button" id="closeSavedBomViewer">Close</button>
          </div>
        </div>
        <div id="savedBomViewerContent"></div>
      </div>
      <p class="note">
        <b>Engineering safety:</b>
        Preliminary material takeoff only, not a signed electrical or structural design. Verify datasheets, string
        voltage/current, conductor ampacity and voltage drop, protection coordination, grounding, roof structure, wind
        loading, mounting instructions and applicable Philippine requirements before procurement or installation.
      </p>
      `; function
      item(name,desc,qty,unit,basis,price=0,source=""){return{name,description:desc,quantity:qty,unit,price,basis,source,priceVerified:false}}
      function defaults(d){return[ item("Solar PV Module",`${n(d.watts)} W module`,n(d.panelCount),"pcs","Calculated
      from saved PV design"), item("Hybrid / Grid Inverter","Confirm model, rating and
      compatibility",1,"unit","Provisional allowance; verify design"), item("Battery Storage","Confirm chemistry,
      voltage, capacity and BMS",0,"unit","Requires battery design"), item("PV Mounting Rail","Calculated rail length
      from layout",0,"m","Awaiting module dimensions and layout"), item("Mid Clamp","For adjacent panels on shared
      rails",0,"pcs","Awaiting panel layout"), item("End Clamp","For ends of each rail line",0,"pcs","Awaiting panel
      layout"), item("Roof Mounting Accessories","Hooks/feet, brackets and fasteners",0,"set","Requires structural roof
      attachment design"), item("Roof Hooks / Feet","Roof attachment supports; quantity based on approved support
      spacing",0,"pcs","Verify roof type and structural design"), item("Rail Splice Connectors","Connectors joining rail
      sections",0,"pcs","Verify rail joint positions and compatibility"), item("Mounting Fasteners","Bolts or screws for
      roof hooks / feet",0,"pcs","Verify fastener specification and quantity per attachment"), item("PV DC
      Cable","Positive and negative pair; cable size not selected",0,"m","Awaiting measured route"), item("AC
      Cable","Route takeoff; core arrangement and size require design",0,"m","Awaiting measured route"), item("DC
      Isolator","Rating to be selected from approved design",0,"pcs","Quantity requires confirmed design"), item("DC
      Surge Protection Device","Rating/type to be selected from approved design",0,"pcs","Quantity requires confirmed
      design"), item("AC Circuit Breaker","Poles/current/breaking capacity require design",0,"pcs","Quantity requires
      confirmed design"), item("AC Surge Protection Device","Type/system voltage require design",0,"pcs","Quantity
      requires confirmed design"), item("Grounding / Bonding","Conductors and earth accessories",0,"lot","Requires
      grounding design and site survey"), item("PV Connectors / Labels / Consumables","Verify compatibility and
      installation needs",0,"lot","Provisional allowance") ]} function totals(){let
      cost=items.reduce((s,x)=&gt;s+n(x.quantity)*n(x.price),0),rate=n($("bomMarkup").value),markup=cost*rate/100,labor=n($("bomLabor").value),transport=n($("bomTransport").value);return{materialCost:cost,markupRate:rate,markup,labor,transport,total:cost+markup+labor+transport}}
      function pricingAudit(list=items){ const active=list.filter(x=&gt;n(x.quantity)&gt;0); const
      missing=active.filter(x=&gt;n(x.price)&lt;=0).map(x=&gt;x.name); const
      unverified=active.filter(x=&gt;n(x.price)&gt;0&amp;&amp;x.priceVerified!==true).map(x=&gt;x.name); return {
      missing, unverified, ready:missing.length===0&amp;&amp;unverified.length===0,
      status:missing.length===0&amp;&amp;unverified.length===0 ?"READY FOR QUOTATION" :"DRAFT — PRICING INCOMPLETE" }; }
      function syncDerived(name, quantity, basis, unit) { let
      index=items.findIndex(x=&gt;x.name===name);if(index&lt;0)return;
      items[index].quantity=quantity;items[index].basis=basis;if(unit)items[index].unit=unit; let
      row=$("bomItems").querySelector(`[data-i="${index}"]`); if(row){let
      q=row.querySelector('[data-f="quantity"]'),u=row.querySelector('[data-f="unit"]');if(q)q.value=quantity;if(u&amp;&amp;unit)u.value=unit;}
      } function renderItems(){$("bomItems").innerHTML=items.map((x,i)=&gt;`
      <div class="panel bom-line" data-i="${i}">
        <label>
          Material / Equipment
          <input data-f="name" value="${e(x.name)}" />
        </label>
        <label>
          Description
          <input data-f="description" value="${e(x.description)}" />
        </label>
        <div class="fields">
          <label>
            Quantity
            <input data-f="quantity" type="number" min="0" step=".01" value="${n(x.quantity)}" />
          </label>
          <label>
            Unit
            <input data-f="unit" value="${e(x.unit)}" />
          </label>
          <label>
            Unit price (₱)
            <input data-f="price" type="number" min="0" step=".01" value="${n(x.price)}" />
          </label>
          <label>
            Line total
            <input disabled="" value="${m(n(x.quantity)*n(x.price))}" />
          </label>
        </div>
        <p class="muted">
          <b>Quantity basis:</b>
          ${e(x.basis)}
          <br />
          <b>Price status:</b>
          ${n(x.price)&lt;=0?"UNPRICED":x.priceVerified===true?"PRICED — supplier details recorded":"NEEDS
          VERIFICATION"}${x.source?`
          <br />
          <b>Source:</b>
          ${e(x.source)}`:""}
        </p>
        <button class="delete" data-remove="${i}">Remove item</button>
      </div>
      `).join(""); $("bomItems").querySelectorAll("[data-f]").forEach(el=&gt;el.addEventListener("input",()=&gt;{let
      x=items[Number(el.closest("[data-i]").dataset.i)],f=el.dataset.f;x[f]=["quantity","price"].includes(f)?n(el.value):el.value;updateTotals()}));
      $("bomItems").querySelectorAll("[data-remove]").forEach(b=&gt;b.addEventListener("click",()=&gt;{items.splice(Number(b.dataset.remove),1);renderItems()}));updateTotals()}
      function updateTotals(){ let t=totals(),a=pricingAudit(); $("bomTotals").innerHTML=`
      <small>BOM COST SUMMARY</small>
      <p>
        Pricing status:
        <b>${a.status}</b>
      </p>
      <p>
        Equipment cost:
        <b>${m(t.materialCost)}</b>
      </p>
      <p>
        Equipment markup (${t.markupRate}%):
        <b>${m(t.markup)}</b>
      </p>
      <p>
        Labor:
        <b>${m(t.labor)}</b>
      </p>
      <p>
        Transportation:
        <b>${m(t.transport)}</b>
      </p>
      <hr />
      <strong>${m(t.total)}</strong>
      <p>Estimated project total</p>
      <p>
        Unpriced items:
        <b>${a.missing.length}</b>
      </p>
      <p>
        Prices needing verification:
        <b>${a.unverified.length}</b>
      </p>
      ${a.missing.length?`
      <p>
        <b>Missing prices:</b>
        ${e(a.missing.join(", "))}
      </p>
      `:""} ${a.unverified.length?`
      <p>
        <b>Verify supplier details:</b>
        ${e(a.unverified.join(", "))}
      </p>
      `:""}
      <small>
        Draft BOMs can be saved. Verify all active material prices before preparing a final customer quotation.
      </small>
      `; $("bomItems").querySelectorAll("[data-i]").forEach(r=&gt;{ let
      x=items[Number(r.dataset.i)],f=r.querySelector("input[disabled]"); if(f)f.value=m(n(x.quantity)*n(x.price)); }); }
      function mountCalc(){ let ppr=Math.floor(n($("bomPPR").value)), rows=Math.floor(n($("bomRows").value)),
      len=n($("bomLen").value), wid=n($("bomWid").value), rails=Math.floor(n($("bomRailLines").value)),
      stock=n($("bomRailStock").value), spacing=n($("bomSupportSpacing")?.value),
      bolts=Math.floor(n($("bomFastenersPerFoot")?.value)), along=$("bomOrientation").value==="portrait"?wid:len;
      if(!(ppr&amp;&amp;rows&amp;&amp;len&amp;&amp;wid&amp;&amp;rails)){ $("bomMountResult").innerHTML="
      <small>MOUNTING TAKEOFF</small>
      <p>Enter module dimensions and panel layout.</p>
      "; return; } let run=ppr*along/1000, railM=rows*rails*run, mid=rows*Math.max(0,ppr-1)*rails, end=rows*rails*2,
      runs=rows*rails, pieces=stock?runs*Math.ceil(run/stock):0,
      splices=stock?runs*Math.max(0,Math.ceil(run/stock)-1):0, feet=spacing&gt;0?runs*(Math.ceil(run/spacing)+1):0,
      fasteners=feet*bolts; $("bomMountResult").innerHTML= `
      <small>GEOMETRIC LAYOUT ESTIMATE</small>
      <p>
        Total rail length:
        <b>${railM.toFixed(2)} m</b>
        <br />
        Rail runs:
        <b>${runs}</b>
        × ${run.toFixed(2)} m
        <br />
        Stock rails (${stock} m):
        <b>${pieces} pcs estimated by individual rail run</b>
        <br />
        Rail splice connectors:
        <b>${splices} pcs preliminary</b>
        <br />
        Mid clamps:
        <b>${mid} pcs</b>
        <br />
        End clamps:
        <b>${end} pcs</b>
        <br />
        Roof hooks / feet:
        <b>${spacing&gt;0?feet+" pcs":"Enter support spacing"}</b>
        <br />
        Mounting fasteners:
        <b>${spacing&gt;0?fasteners+" pcs":"Awaiting support spacing"}</b>
      </p>
      <small>
        Support spacing must come from the mounting manufacturer and structural design. Verify rail cuts, splice
        positions, clamp zones and attachment schedules.
      </small>
      `; syncDerived("PV Mounting Rail",Number(railM.toFixed(2)),"Rows × rail lines × panels per row × module dimension
      along row","m"); syncDerived("Mid Clamp",mid,"Calculated from panel layout; verify clamp system");
      syncDerived("End Clamp",end,"Two rail-end clamps per rail line per row; verify system detail"); syncDerived("Rail
      Splice Connectors",splices,"Estimated per individual rail run; verify splice layout"); syncDerived("Roof Hooks /
      Feet",feet,"Estimated using entered support spacing; verify structural design"); syncDerived("Mounting
      Fasteners",fasteners,"Estimated fasteners per roof foot/hook; verify manufacturer specification"); updateTotals();
      } function electricalCalc(){let
      pv=n($("bomPvRoute").value)*2*(1+n($("bomPvAllow").value)/100),ac=n($("bomAcRoute").value)*(1+n($("bomAcAllow").value)/100);
      const map={"PV DC Cable":[pv,"Two conductors × measured one-way route × entered allowance"],"AC
      Cable":[ac,"Measured route × allowance; conductor/core count not included"],"DC
      Isolator":[n($("bomDcIso").value),"Quantity entered from approved design; rating not selected"],"DC Surge
      Protection Device":[n($("bomDcSpd").value),"Quantity entered from approved design; rating not selected"],"AC
      Circuit Breaker":[n($("bomAcBrk").value),"Quantity entered from approved design; rating not selected"],"AC Surge
      Protection Device":[n($("bomAcSpd").value),"Quantity entered from approved design; rating not selected"]};
      Object.entries(map).forEach(([name,v])=&gt;syncDerived(name,Number(v[0].toFixed(2)),v[1]));let
      s=n($("bomStrings").value);$("bomElectricalResult").innerHTML=`
      <small>ELECTRICAL ROUTE TAKEOFF</small>
      <p>
        PV cable pair:
        <b>${pv.toFixed(2)} m</b>
        <br />
        AC route takeoff:
        <b>${ac.toFixed(2)} m</b>
        <br />
        Designed strings entered:
        <b>${s||"Not specified"}</b>
      </p>
      <small>No conductor or protection ratings are calculated.</small>
      `;updateTotals()} function
      loadDesign(){designs=read(DK);active=designs.find(d=&gt;String(d.id)===$("bomDesign").value)||null;if(!active){$("bomDesignInfo").innerHTML='
      <p class="empty">Select a valid saved design.</p>
      ';items=[];renderItems();return}items=defaults(active);$("bomDesignInfo").innerHTML=`
      <div class="result">
        <small>LOADED PV DESIGN</small>
        <strong>${n(active.installedKwp).toFixed(2)} kWp</strong>
        <p>
          ${e(active.name||"Untitled")}
          <br />
          ${e(active.location||"Location not set")}
          <br />
          ${n(active.panelCount)} × ${n(active.watts)} W panels
        </p>
      </div>
      `;
      ["bomPPR","bomRows","bomLen","bomWid","bomPvRoute","bomAcRoute","bomStrings","bomDcIso","bomDcSpd","bomAcBrk","bomAcSpd"].forEach(id=&gt;$(id).value="");["bomPvAllow","bomAcAllow"].forEach(id=&gt;$(id).value="0");$("bomRailLines").value="2";$("bomRailStock").value="4.2";$("bomRoof").value="Not
      specified";$("bomMountResult").innerHTML="
      <small>MOUNTING TAKEOFF</small>
      <p>Enter module dimensions and panel layout.</p>
      ";$("bomElectricalResult").innerHTML="
      <small>ELECTRICAL TAKEOFF</small>
      <p>Enter measured routes and confirmed design quantities.</p>
      ";renderItems();importQueue()} // REPLACE the existing matchRef() and addRef() functions in assets/js/bom.js //
      with these versions. This fixes Solar Panels catalog matching without // changing the saved PV panel quantity.
      function matchRef(x){ const key = String(x.name || x.item || "") .trim().toLowerCase(); const category =
      String(x.category || "") .trim().toLowerCase(); const aliases = { "solar pv module": [ "monocrystalline pv
      module", "solar panel", "solar pv module" ], "hybrid solar inverter": [ "hybrid solar inverter" ], "lifepo4
      battery and bms": [ "lifepo4 battery", "lifepo4 battery and bms" ] }; const acceptedNames = [ key,
      ...(aliases[key] || []) ]; return catalog.find(c =&gt; { const savedName = String(c.name || c.item || "")
      .trim().toLowerCase(); const savedCategory = String(c.category || "") .trim().toLowerCase(); const sameName =
      acceptedNames.includes(savedName); const sameSolarPanelCategory = (key === "solar pv module" ||
      category.includes("solar panel")) &amp;&amp; savedCategory.includes("solar panel"); const price = Number(c.price
      ?? c.unitPrice ?? 0); return (sameName || sameSolarPanelCategory) &amp;&amp; Number.isFinite(price) &amp;&amp;
      price &gt; 0; }); } function addRef(x){ const name = x.name || x.item || "Catalog item"; const category =
      String(x.category || "").toLowerCase(); const isSolarPanel = category.includes("solar panel") ||
      String(name).toLowerCase().includes("solar panel") || String(name).toLowerCase().includes("n-type"); // Map
      supplier solar-panel records to the existing BOM panel row. // Keep the quantity calculated from the saved PV
      design. const target = isSolarPanel ? items.find(i =&gt; same(i.name, "Solar PV Module")) : items.find(i =&gt;
      same(i.name, name)); const savedRef = matchRef(x); const sourceRecord = savedRef || x; const rawPrice =
      sourceRecord.price ?? sourceRecord.unitPrice; const price = Number(rawPrice); const hasPrice = rawPrice !== null
      &amp;&amp; rawPrice !== "" &amp;&amp; Number.isFinite(price) &amp;&amp; price &gt; 0; const supplier =
      sourceRecord.supplier || x.supplier || ""; const brand = sourceRecord.brand || x.brand || ""; const model =
      sourceRecord.model || x.model || ""; const priceDate = sourceRecord.date || x.date || ""; const source = [
      supplier ? "Supplier: " + supplier : "", brand ? "Brand: " + brand : "", model ? "Model: " + model : "", priceDate
      ? "Price date: " + priceDate : "", sourceRecord.source || x.source || "" ].filter(Boolean).join(" Â· "); if
      (target) { // Do not overwrite quantity, unit or engineering quantity basis. if (hasPrice) target.price = price;
      const details = [brand, model, x.description || sourceRecord.notes] .filter(Boolean).join(" Â· "); if (details)
      target.description = details; if (source) target.source = source; target.priceVerified = hasPrice &amp;&amp;
      Boolean(supplier &amp;&amp; priceDate &amp;&amp; (sourceRecord.source || x.source)); renderItems(); return; }
      items.push(item( name, [brand, model, x.description || sourceRecord.notes].filter(Boolean).join(" Â· "),
      Number(x.quantity) &gt; 0 ? Number(x.quantity) : 1, x.unit || "pcs", "Added from local supplier catalog; verify
      quantity and current quote", hasPrice ? price : 0, source || "Local catalog reference" )); renderItems(); }
      function importQueue(){let q=read(QK);if(!q.length)return;let
      count=q.length;q.forEach(addRef);try{save(QK,[])}catch{}$("bomQueueNotice").innerHTML=`
      <p class="note">
        Imported ${count} queued catalog reference(s). Matching BOM lines were reused where possible. Review quantities
        and prices.
      </p>
      `;renderItems()} function importSuggestedBuild(){ const queue = read(QK); let meta = null; try { meta =
      JSON.parse( localStorage.getItem( "lirodSolarPowerPro.suggestedBuildMeta.v1" ) || "null" ); } catch(error) {
      alert("Unable to read suggested build details."); return; } if(!queue.length || !meta){ alert("No complete
      suggested build found. Generate a build first."); return; } items = queue.map(x =&gt; { const supplierRef =
      matchRef(x); const sourceRecord = supplierRef || x; const rawPrice = sourceRecord.price ?? sourceRecord.unitPrice
      ?? x.price ?? x.unitPrice; const price = Number(rawPrice); const hasPrice = rawPrice !== null &amp;&amp; rawPrice
      !== "" &amp;&amp; Number.isFinite(price) &amp;&amp; price &gt; 0; const supplier = sourceRecord.supplier || "";
      const brand = sourceRecord.brand || x.brand || ""; const model = sourceRecord.model || x.model || ""; const
      priceDate = sourceRecord.date || ""; const source = [ supplier ? "Supplier: " + supplier : "", brand ? "Brand: " +
      brand : "", model ? "Model: " + model : "", priceDate ? "Price date: " + priceDate : "", sourceRecord.source ||
      "PV System Build Library" ].filter(Boolean).join(" · "); const description = [ brand, model, x.description ||
      sourceRecord.notes ].filter(Boolean).join(" · "); return item( x.name || "Equipment", description || "Suggested PV
      system equipment", Number(x.quantity) || 1, x.unit || "pcs", "Suggested build — verify specifications and
      quantities", hasPrice ? price : 0, source ); }); active = { id: "suggested-" + Date.now(), name: meta.systemType +
      " " + meta.requestedCapacityKw + " kW Suggested Build", location: "To be confirmed", installedKwp:
      Number(meta.actualArrayKwp) || 0, panelCount: Number(meta.panelCount) || 0 }; save(QK, []);
      $("bomQueueNotice").innerHTML = `
      <p class="note">
        Imported ${items.length} suggested build items. ${e(meta.systemType)} · ${n(meta.requestedCapacityKw)} kW
        requested · ${n(meta.actualArrayKwp).toFixed(2)} kWp PV array. Review all quantities and specifications.
      </p>
      `; renderItems(); updateTotals(); } $("importSuggestedBuild").addEventListener( "click", importSuggestedBuild );
      function searchCatalog(){catalog=read(CK); let
      q=$("bomCatalogSearch").value.trim().toLowerCase(),found=catalog.filter(x=&gt;!q||[x.name,x.item,x.brand,x.model,x.category,x.description].join("
      ").toLowerCase().includes(q)).slice(0,12); $("bomCatalogResults").innerHTML=found.length?found.map((x,i)=&gt;{let
      s=matchRef(x),p=s?n(s.price??s.unitPrice):n(x.price??x.unitPrice); return`
      <div class="project-row">
        <div>
          <strong>${e(x.name||x.item||"Catalog item")}</strong>
          <br />
          <small>
            ${e([x.brand,x.model,x.supplier].filter(Boolean).join(" · ")||"Catalog reference")} — ${p?m(p):"Price not
            verified"}
          </small>
        </div>
        <button data-add="${i}">Add / Match</button>
      </div>
      `}).join(""):'
      <p class="empty">No matching saved supplier reference. Add one in Philippine PV Catalog or enter manually.</p>
      ';
      $("bomCatalogResults").querySelectorAll("[data-add]").forEach(b=&gt;b.addEventListener("click",()=&gt;{addRef(found[Number(b.dataset.add)]);
      renderItems()}))} function renderSaved(){ $("savedBoms").innerHTML=boms.length?boms.map(b=&gt;`
      <div class="project-row">
        <div>
          <strong>${e(b.name)}</strong>
          <br />
          <small>${e(b.location||"Location not set")} · ${new Date(b.created).toLocaleDateString("en-PH")}</small>
          <br />
          <small><b>${e(b.pricingAudit?.status||"Saved legacy BOM — review pricing")}</b></small>
        </div>
        <strong>${m(b.total)}</strong>
        <button type="button" data-view="${e(b.id)}">View</button>
        <button type="button" data-edit="${e(b.id)}">Edit</button>
        <button class="delete" data-del="${e(b.id)}">Delete</button>
      </div>
      `).join(""):'
      <p class="empty">No saved BOM records yet.</p>
      '; $("savedBoms").querySelectorAll("[data-view]").forEach(button=&gt;{ button.addEventListener("click",()=&gt;{
      const record=boms.find(x=&gt;String(x.id)===button.dataset.view); if(!record)return alert("Saved BOM record not
      found."); showSavedBom(record); }); }); $("savedBoms").querySelectorAll("[data-edit]").forEach(button=&gt;{
      button.addEventListener("click",()=&gt;{ const record=boms.find(x=&gt;String(x.id)===button.dataset.edit);
      if(!record)return alert("Saved BOM record not found."); loadSavedBomForEdit(record); }); });
      $("savedBoms").querySelectorAll("[data-del]").forEach(button=&gt;{ button.addEventListener("click",()=&gt;{
      if(!confirm("Delete this saved BOM?"))return; boms=boms.filter(x=&gt;String(x.id)!==button.dataset.del); try{
      save(BK,boms); renderSaved(); }catch{ alert("Unable to update local storage."); } }); }); } function
      loadSavedBomForEdit(record){ if(!record)return alert("Saved BOM record not found.");
      editingBomId=String(record.id); active={ id:record.designId||("saved-"+record.id), name:record.name||"Saved BOM",
      location:record.location||"", installedKwp:n(record.capacityKwp), panelCount:n(record.panelCount) };
      $("bomDesignInfo").innerHTML= `
      <p class="note">Editing saved BOM: ${e(record.name)}. Save BOM will update this record.</p>
      `; const set=(id,value)=&gt;{ const el=$(id);
      if(el&amp;&amp;value!==undefined&amp;&amp;value!==null)el.value=value; }; set("bomRoof",record.roofType); const
      s=record.roofSurvey||{}; set("roofSurveyStatus",s.status); set("roofSurveyProfile",s.profile);
      set("roofSurveySheetThickness",s.sheetThicknessMm); set("roofSurveyPurlinType",s.purlinType);
      set("roofSurveyPurlinWidth",s.purlinWidthMm); set("roofSurveyPurlinDepth",s.purlinDepthMm);
      set("roofSurveyPurlinThickness",s.purlinThicknessMm); set("roofSurveyPurlinSpacing",s.purlinSpacingM);
      set("roofSurveyApprovedSpan",s.approvedRailSupportSpanM); set("roofSurveyAttachment",s.attachment);
      set("roofSurveyBy",s.surveyedBy); set("roofSurveyDate",s.surveyDate); set("roofSurveyNotes",s.notes); const
      mi=record.mountingInputs||{}; set("bomOrientation",mi.orientation); set("bomPPR",mi.panelsPerRow);
      set("bomRows",mi.rows); set("bomLen",mi.moduleLengthMm); set("bomWid",mi.moduleWidthMm);
      set("bomRailLines",mi.railLines); set("bomRailStock",mi.railStockLengthM);
      set("bomSupportSpacing",mi.supportSpacingM); set("bomFastenersPerFoot",mi.fastenersPerFoot); const
      ei=record.engineeringInputs||{}; set("bomPvRoute",ei.pvRouteM); set("bomPvAllow",ei.pvAllowance);
      set("bomAcRoute",ei.acRouteM); set("bomAcAllow",ei.acAllowance); set("bomStrings",ei.strings);
      set("bomDcIso",ei.dcIsolators); set("bomDcSpd",ei.dcSpd); set("bomAcBrk",ei.acBreakers); set("bomAcSpd",ei.acSpd);
      items=JSON.parse(JSON.stringify(record.items||[])); set("bomMarkup",record.markupRate??20);
      set("bomLabor",record.labor??15000); set("bomTransport",record.transport??1500); renderItems(); updateTotals();
      $("savedBomViewer").hidden=true; $("bomItems").scrollIntoView({behavior:"smooth",block:"start"}); } function
      showSavedBom(record){ savedRecordToPrint=record; const rows=(record.items||[]).map(x=&gt;` ${e(x.name)}
      ${e(x.description)} ${e(x.quantity)} ${e(x.unit)} ${m(n(x.price))} ${m(n(x.quantity)*n(x.price))} `).join("");
      const s=record.roofSurvey||{}; $("savedBomViewerContent").innerHTML=`
      <h2>${e(record.name)}</h2>
      <p>
        <b>Location:</b>
        ${e(record.location||"Not specified")}
      </p>
      <p>
        <b>Saved:</b>
        ${new Date(record.created).toLocaleString("en-PH")}
      </p>

      <h3>Roof Structure Site Survey</h3>
      <p>
        <b>Status:</b>
        ${e(s.status||"Not recorded")}
      </p>
      <p>
        <b>Roof profile:</b>
        ${e(s.profile||"Not recorded")}
      </p>
      <p>
        <b>Purlin type:</b>
        ${e(s.purlinType||"Not recorded")}
      </p>
      <p>
        <b>Purlin spacing:</b>
        ${e(s.purlinSpacingM||"Not recorded")} m
      </p>
      <p>
        <b>Approved rail support span:</b>
        ${e(s.approvedRailSupportSpanM||"Not recorded")} m
      </p>
      <p>
        <b>Attachment:</b>
        ${e(s.attachment||"Not recorded")}
      </p>
      <p>
        <b>Survey notes:</b>
        ${e(s.notes||"None recorded")}
      </p>

      <h3>Bill of Materials</h3>
      ${rows}
      <table class="bom-print-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit</th>
            <th>Unit price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>

      <h3>Project Cost</h3>
      <p>
        Equipment:
        <b>${m(record.materialCost)}</b>
      </p>
      <p>
        Markup:
        <b>${m(record.markup)}</b>
      </p>
      <p>
        Labor:
        <b>${m(record.labor)}</b>
      </p>
      <p>
        Transportation:
        <b>${m(record.transport)}</b>
      </p>
      <h3>Project Total: ${m(record.total)}</h3>
      `; $("savedBomViewer").hidden=false; $("savedBomViewer").scrollIntoView({behavior:"smooth"}); } function
      printDoc(){ if(!active) return alert("Load a saved PV design first."); const t=totals(); const
      rows=items.map(x=&gt;` ${e(x.name)} ${e(x.description)} ${e(x.quantity)} ${e(x.unit)} ${m(n(x.price))}
      ${m(n(x.quantity)*n(x.price))} ${e(x.basis)} `).join(""); const s={ status:$("roofSurveyStatus").value,
      profile:$("roofSurveyProfile").value, sheetThicknessMm:n($("roofSurveySheetThickness").value),
      purlinType:$("roofSurveyPurlinType").value, purlinWidthMm:n($("roofSurveyPurlinWidth").value),
      purlinDepthMm:n($("roofSurveyPurlinDepth").value), purlinThicknessMm:n($("roofSurveyPurlinThickness").value),
      purlinSpacingM:n($("roofSurveyPurlinSpacing").value),
      approvedRailSupportSpanM:n($("roofSurveyApprovedSpan").value), attachment:$("roofSurveyAttachment").value,
      surveyedBy:$("roofSurveyBy").value, surveyDate:$("roofSurveyDate").value, notes:$("roofSurveyNotes").value };
      const surveyHtml=`
      <h2>Roof Structure Site Survey</h2>
      <table>
        <tbody>
          <tr>
            <th>Survey field</th>
            <th>Recorded information</th>
          </tr>
          <tr>
            <td>Status</td>
            <td>${e(s.status||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Roof profile</td>
            <td>${e(s.profile||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Roof sheet thickness</td>
            <td>${e(s.sheetThicknessMm||"Not recorded")} mm</td>
          </tr>
          <tr>
            <td>Purlin type</td>
            <td>${e(s.purlinType||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Purlin width</td>
            <td>${e(s.purlinWidthMm||"Not recorded")} mm</td>
          </tr>
          <tr>
            <td>Purlin depth</td>
            <td>${e(s.purlinDepthMm||"Not recorded")} mm</td>
          </tr>
          <tr>
            <td>Purlin thickness</td>
            <td>${e(s.purlinThicknessMm||"Not recorded")} mm</td>
          </tr>
          <tr>
            <td>Purlin spacing</td>
            <td>${e(s.purlinSpacingM||"Not recorded")} m</td>
          </tr>
          <tr>
            <td>Approved rail support span</td>
            <td>${e(s.approvedRailSupportSpanM||"Not recorded")} m</td>
          </tr>
          <tr>
            <td>Attachment / fixing</td>
            <td>${e(s.attachment||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Surveyed by</td>
            <td>${e(s.surveyedBy||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Survey date</td>
            <td>${e(s.surveyDate||"Not recorded")}</td>
          </tr>
          <tr>
            <td>Site observations</td>
            <td>${e(s.notes||"None recorded")}</td>
          </tr>
        </tbody>
      </table>
      `; const w=window.open("","_blank"); if(!w) return alert("Please allow pop-ups to print the BOM.");
      w.document.write(`

      <meta charset="UTF-8" />
      <title>LiRod SolarPower Pro - Bill of Materials</title>
      <style>
                body{font-family:Arial,sans-serif;color:#263b40;margin:30px}
                header{display:flex;align-items:center;gap:20px;border-bottom:5px solid #174b42;padding-bottom:20px}
                header img{width:150px;height:auto;object-fit:contain}
                h1,h2{color:#174b42}
                .details{line-height:1.8;margin:20px 0}
         .bom-print-table{
          width:100%;
          border-collapse:collapse;
          table-layout:fixed;
          font-size:11px;
        }

        .bom-print-table th,
        .bom-print-table td{
          overflow-wrap:anywhere;
          padding:5px 4px;
        }

        .bom-print-table th:nth-child(1),
        .bom-print-table td:nth-child(1){width:16%}

        .bom-print-table th:nth-child(2),
        .bom-print-table td:nth-child(2){width:30%}

        .bom-print-table th:nth-child(3),
        .bom-print-table td:nth-child(3){
          width:6%;
          text-align:center;
          padding-left:2px;
          padding-right:2px;
        }

        .bom-print-table th:nth-child(4),
        .bom-print-table td:nth-child(4){
          width:8%;
          text-align:center;
          padding-left:2px;
          padding-right:2px;
        }

        .bom-print-table th:nth-child(5),
        .bom-print-table td:nth-child(5){width:18%}

        .bom-print-table th:nth-child(6),
        .bom-print-table td:nth-child(6){width:22%}
                th,td{border:1px solid #b9c8c3;padding:7px;text-align:left}
                th{background:#edf4ef}
                .totals{margin-top:20px;line-height:2}
                .grand{font-size:24px;font-weight:bold;color:#174b42;border-top:2px solid #174b42;padding-top:10px}
                .note{font-size:10px;color:#687b78;margin-top:25px}



        /* LiRod SolarPower Pro - Safari Print Fix */

          @page {
          size: A4;
          margin: 10mm 5mm 5mm 5mm;
        }
        }

        @media print {

          html,
          body {
            width: auto !important;
            height: auto !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            -webkit-text-size-adjust: 100%;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          body {
          font-family: Arial, sans-serif;
          font-size: 9px;
          color: #263b40;
          }

          header {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 10px;
        }

        .bom-saved-print-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
        }

        .bom-saved-print-table th:nth-child(1),
        .bom-saved-print-table td:nth-child(1) {
        width: 17%; }

        .bom-saved-print-table th:nth-child(2),
        .bom-saved-print-table td:nth-child(2) {
        width: 30%; }

        .bom-saved-print-table th:nth-child(3),
        .bom-saved-print-table td:nth-child(3) {
          width: 10%;
          padding-left: 2px;
          padding-right: 2px;
          text-align: center;
          white-space: nowrap;
        }

        .bom-saved-print-table th:nth-child(4),
        .bom-saved-print-table td:nth-child(4) {
          width: 10%;
          padding-left: 2px;
          padding-right: 2px;
          text-align: center;
          white-space: nowrap;
        }

        .bom-saved-print-table th:nth-child(5),
        .bom-saved-print-table td:nth-child(5) {
        width: 16%; }

        .bom-saved-print-table th:nth-child(6),
        .bom-saved-print-table td:nth-child(6) {
        width: 17%; }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .totals {
            margin-top: 8px;
            line-height: 1.35;
          }

          .grand {
            font-size: 18px;
            padding-top: 4px;
          }

          .note {
            font-size: 9px;
            margin-top: 6px;
            margin-bottom: 0;
          }

          img {
            max-width: 100%;
            height: auto;
          }
          /* Landscape printing correction */

        @page landscape {
          size: A4 landscape;
          margin: 5mm;
        }

        @media print {

          html,
          body {
            max-width: 100% !important;
            overflow: visible !important;
          }

          table {
            width: 100% !important;
            table-layout: fixed;
          }

          th,
          td {
            overflow-wrap: break-word;
            word-wrap: break-word;
          }

          img {
            max-width: 100% !important;
          }

        }
      </style>

      <header>
        <img src="${logo}" alt="LiRod Solar Power logo" />
        <div>
          <h1>LiRod SolarPower Pro</h1>
          <p>LiRod Solar Power · Solar PV Installation Services</p>
          <b>POWER YOUR HOME. SAVE MORE. GO SOLAR!</b>
        </div>
      </header>
      <h2>Bill of Materials</h2>
      <div class="details">
        <b>Project:</b>
        ${e(active.name||"PV Project")}
        <br />
        <b>Location:</b>
        ${e(active.location||"Not specified")}
        <br />
        <b>Prepared:</b>
        ${new Date().toLocaleDateString()}
      </div>
      ${surveyHtml}${rows}
      <table class="bom-saved-print-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit</th>
            <th>Unit price</th>
            <th>Line total</th>
            <th>Quantity basis</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
      <div class="totals">
        Equipment cost:
        <b>${m(t.materialCost)}</b>
        <br />
        Equipment markup (${t.markupRate}%):
        <b>${m(t.markup)}</b>
        <br />
        Labor:
        <b>${m(t.labor)}</b>
        <br />
        Transportation:
        <b>${m(t.transport)}</b>
        <div class="grand">Project Total: ${m(t.total)}</div>
      </div>
      <p class="note">
        Preliminary material takeoff only. Verify electrical design, equipment ratings, site measurements and supplier
        prices before procurement and installation.
      </p>
      <script>
                window.onload=async()=>{
          const images=Array.from(document.images);

          await Promise.all(images.map(img=>{
            if(img.complete) return Promise.resolve();
            return new Promise(resolve=>{
              img.onload=resolve;
              img.onerror=resolve;
            });
          }));

          setTimeout(()=>window.print(),1000);
        };
              <\/script>
            </body>
            </html>
          `);
          w.document.close();
        }
        $("loadBomDesign").addEventListener("click",loadDesign);$("addBomItem").addEventListener("click",()=>{items.push(item("New material","",1,"pcs","Quantity entered by user"));renderItems()});$("bomCatalogSearch").addEventListener("input",searchCatalog);
        ["bomMarkup","bomLabor","bomTransport"].forEach(id=>$(id).addEventListener("input",updateTotals));
        ["bomPPR","bomRows","bomLen","bomWid","bomRailLines","bomRailStock","bomOrientation","bomRoof","bomSupportSpacing","bomFastenersPerFoot"].forEach(id=>{ $(id).addEventListener("input",mountCalc);$(id).addEventListener("change",mountCalc)});
        ["bomPvRoute","bomPvAllow","bomAcRoute","bomAcAllow","bomStrings","bomDcIso","bomDcSpd","bomAcBrk","bomAcSpd"].forEach(id=>$(id).addEventListener("input",electricalCalc));

        $("saveBom").addEventListener("click",()=>{
          if(!active){
            return alert("Load a saved PV design first.");
          }

          const previousBoms=JSON.parse(JSON.stringify(boms));
          const previousEditingBomId=editingBomId;

          try{
            const t=totals();
            const audit=pricingAudit();

            const record={
              id:String(Date.now()),
              name:active.name||"Untitled BOM",
              location:active.location||"",
              designId:active.id,
              capacityKwp:active.installedKwp,
              panelCount:active.panelCount,
              roofType:$("bomRoof").value,

              roofSurvey:{
                status:$("roofSurveyStatus").value,
                profile:$("roofSurveyProfile").value,
                sheetThicknessMm:n($("roofSurveySheetThickness").value),
                purlinType:$("roofSurveyPurlinType").value,
                purlinWidthMm:n($("roofSurveyPurlinWidth").value),
                purlinDepthMm:n($("roofSurveyPurlinDepth").value),
                purlinThicknessMm:n($("roofSurveyPurlinThickness").value),
                purlinSpacingM:n($("roofSurveyPurlinSpacing").value),
                approvedRailSupportSpanM:n($("roofSurveyApprovedSpan").value),
                attachment:$("roofSurveyAttachment").value,
                surveyedBy:$("roofSurveyBy").value,
                surveyDate:$("roofSurveyDate").value,
                notes:$("roofSurveyNotes").value
              },

              mountingInputs:{
                orientation:$("bomOrientation").value,
                panelsPerRow:n($("bomPPR").value),
                rows:n($("bomRows").value),
                moduleLengthMm:n($("bomLen").value),
                moduleWidthMm:n($("bomWid").value),
                railLines:n($("bomRailLines").value),
                railStockLengthM:n($("bomRailStock").value),
                supportSpacingM:n($("bomSupportSpacing").value),
                fastenersPerFoot:n($("bomFastenersPerFoot").value)
              },

              engineeringInputs:{
                pvRouteM:n($("bomPvRoute").value),
                pvAllowance:n($("bomPvAllow").value),
                acRouteM:n($("bomAcRoute").value),
                acAllowance:n($("bomAcAllow").value),
                strings:n($("bomStrings").value),
                dcIsolators:n($("bomDcIso").value),
                dcSpd:n($("bomDcSpd").value),
                acBreakers:n($("bomAcBrk").value),
                acSpd:n($("bomAcSpd").value)
              },

              items:JSON.parse(JSON.stringify(items)),
              pricingAudit:audit,
              ...t,
              created:new Date().toISOString()
            };

            if(editingBomId){
              const index=boms.findIndex(
                x=>String(x.id)===editingBomId
              );

              if(index>=0){
                record.id=editingBomId;
                record.created=boms[index].created||record.created;
                boms[index]=record;
              }else{
                boms.unshift(record);
              }
            }else{
              boms.unshift(record);
            }

            // Save before displaying success.
            save(BK,boms);

            // Clear edit mode only after successful persistence.
            editingBomId=null;

            renderSaved();

            alert(audit.ready
              ? "Complete BOM saved successfully."
              : "Draft BOM saved successfully. Some prices still need verification."
            );

          }catch(error){

            // Restore the previous in-memory records.
            boms=previousBoms;
            editingBomId=previousEditingBomId;

            alert(
              "Unable to save BOM. Existing saved records were preserved.\n"+
              error.message
            );
          }
        });

        $("printBom").addEventListener("click",()=>{if(!active)return alert("Load a saved PV design first.");printDoc()});

        function printSavedDoc(){
          if(!savedRecordToPrint){
            alert("Open a saved BOM record first.");
            return;
          }

          const w=window.open("about:blank","_blank");

          if(!w){
            alert("Safari blocked the print window. Allow pop-ups for this site and try again.");
            return;
          }

          const content=$("savedBomViewerContent").innerHTML;

          w.document.open();
          w.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <title>LiRod Saved BOM</title>
              <style>
                *{box-sizing:border-box}
                body{font-family:Arial,sans-serif;margin:24px;color:#263b40}
                h1,h2,h3{color:#174b42}
         .bom-saved-print-table{
          width:100%;
          border-collapse:collapse;
          font-size:12px;
          table-layout:fixed;
        }

        .bom-saved-print-table th:nth-child(1),
        .bom-saved-print-table td:nth-child(1){
        width:17% !important;}

        .bom-saved-print-table th:nth-child(2),
        .bom-saved-print-table td:nth-child(2){
        width:0% !important;}

        .bom-saved-print-table th:nth-child(3),
        .bom-saved-print-table td:nth-child(3){
          width:12% !important;}
          padding-left:3px;
          padding-right:3px;
          text-align:center;
        }

        .bom-saved-print-table th:nth-child(4),
        .bom-saved-print-table td:nth-child(4){
          width:12% !important;}
          padding-left:3px;
          padding-right:3px;
          text-align:center;
        }

        .bom-saved-print-table th:nth-child(5),
        .bom-saved-print-table td:nth-child(5){
        width:16% !important;}

        .bom-saved-print-table th:nth-child(6),
        .bom-saved-print-table td:nth-child(6){
        width:17% !important;}
          th,td{border:1px solid #b9c8c3;
          padding:8px;text-align:left;
          overflow-wrap:anywhere;
          vertical-align:top}
          th{background:#edf4ef}
          p{line-height:1.6}
          @page{size:auto;margin:12mm}
              @media print{body{margin:0}}
              </style>
            </head>
            <body>
              <div style="display:flex;align-items:center;gap:15px;margin-bottom:25px">
          <img src="https://jron23.github.io/lirod-solarpower-pro-app/lirod-logo.png"
               alt="LiRod SolarPower Pro"
               style="width:90px;height:90px;object-fit:contain">
          <h1>LiRod SolarPower Pro</h1>
        </div>
        <div style="padding:10px;margin:12px 0;border:1px solid #ccc"><strong>Pricing status:</strong> ${e(savedRecordToPrint.pricingAudit?.status||"Saved legacy BOM — review pricing")}</div>
              ${content}
            </body>
            </html>
          `);

          w.document.close();
          w.focus();
          const logo=w.document.querySelector("img");
        if(logo && !logo.complete){
          logo.onload=()=>w.print();
          logo.onerror=()=>w.print();
        }else{
          w.setTimeout(()=>w.print(),500);
        }
        }

        $("printSavedBom").addEventListener("click",printSavedDoc);

        $("closeSavedBomViewer").addEventListener("click",()=>{
          $("savedBomViewer").hidden=true;
          savedRecordToPrint=null;
          $("savedBoms").scrollIntoView({behavior:"smooth",block:"start"});
        });

        renderItems();searchCatalog();renderSaved();
        })();
      </script>
    </div>
  </body>
</html>
