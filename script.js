// script.js - Tienda SYX
// Edita SOLO estas dos constantes con tus datos:
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRVBR7F0140LZnAsmywFXATsdgC2NPJWcs36iXxyWsOwLdaA5yZlj2X8VcQcDnEaM_0euNMaodnsFbD/pub?gid=0&single=true&output=csv";
const WHATSAPP_NUMBER = "5491138437425";

// -------------------------
// CSV parser simple confiable
// -------------------------
function parseCSV(text) {
  const lines = text.split("\n").map(l => l.trim());
  return lines.map(line =>
    line.split(",").map(v => v.replace(/^"|"$/g, "").trim())
  );
}

async function fetchCSV(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("HTTP " + resp.status);
  return await resp.text();
}

let productos = [];

function rowsToObjects(rows) {
  const headers = rows[0].map(h => h.trim().toLowerCase());
  return rows.slice(1).map(r => {
    const o = {};
    headers.forEach((h, i) => (o[h] = r[i] || ""));
    return o;
  });
}

async function loadProducts() {
  try {
    const csv = await fetchCSV(SHEET_CSV_URL);
    const rows = parseCSV(csv);
    productos = rowsToObjects(rows);

    renderHome();
    renderProductosList();
    setupSearch();
    updateHeaderWhatsapp();
  } catch (e) {
    console.error(e);
    const g = document.getElementById("products-grid");
    if (g) g.innerHTML = "<p>Error cargando productos.</p>";
  }
}

function getField(p, keys) {
  for (let k of keys) if (p[k]) return p[k];
  return "";
}

function renderHome() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = "";
  productos.forEach(p => {
    const title = getField(p, ["nombre", "title", "name"]);
    const image = getField(p, ["imagen", "image", "foto", "url"]);

    const a = document.createElement("a");
    a.className = "product-card-home";
    a.href = "productos.html";
    a.innerHTML = `
      <div class="product-banner" style="background-image:url('${image || "assets/logo.png"}')"></div>
      <div class="product-title-home">${title}</div>
    `;
    grid.appendChild(a);
  });
}

function renderProductosList(list = null) {
  const data = list || productos;
  const listEl = document.getElementById("products-list");
  if (!listEl) return;

  listEl.innerHTML = "";
  data.forEach(p => {
    const title = getField(p, ["nombre"]);
    const image = getField(p, ["imagen"]);
    const price = getField(p, ["precio"]);
    const desc = getField(p, ["descripcion"]);

    const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hola, quiero consultar por: ${title} - ${price}`
    )}`;

    const item = document.createElement("div");
    item.className = "product-card";
    item.innerHTML = `
      <div class="product-img" style="background-image:url('${image}')"></div>
      <div class="product-info">
        <h3>${title}</h3>
        <div class="product-price">$${price}</div>
        <p>${desc}</p>
        <a class="btn-wapp" href="${wa}" target="_blank">Consultar por WhatsApp</a>
      </div>
    `;

    listEl.appendChild(item);
  });
}

function setupSearch() {
  const search = document.getElementById("search");
  if (!search) return;

  search.addEventListener("input", () => {
    const q = search.value.toLowerCase();

    const filtered = productos.filter(p => {
      const name = (p["nombre"] || "").toLowerCase();
      const desc = (p["descripcion"] || "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    });

    renderProductosList(filtered);
  });
}

function updateHeaderWhatsapp() {
  const el = document.getElementById("wa-top");
  if (el) el.href = `https://wa.me/${WHATSAPP_NUMBER}`;
}

document.addEventListener("DOMContentLoaded", loadProducts);
