// script.js - Tienda SYX
// Edita SOLO estas dos constantes con tus datos:
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRVBR7F0140LZnAsmywFXATsdgC2NPJWcs36iXxyWsOwLdaA5yZlj2X8VcQcDnEaM_0euNMaodnsFbD/pub?gid=0&single=true&output=csv"; // Ej: https://docs.google.com/spreadsheets/d/e/XXX/pub?output=csv
const WHATSAPP_NUMBER = "5491138437425"; // sin '+' ni espacios

/* -------------------------
  No hace falta tocar más abajo
   ------------------------- */

// Helper: parse CSV robusto (soporta comillas)
function parseCSV(csv, delimiter = ",") {
  const rows = [];
  const pattern = new RegExp(
    (
      // Delimiters.
      "(\" + delimiter + "|\r?\n|\r|^)" +
      // Quoted fields.
      "(?:"([^"]*(?:""[^"]*)*)"|" +
      // Standard fields.
      "([^"\" + delimiter + "\r\n]*))"
    ), "gi"
  );

  let matches = null;
  let row = [];
  while ((matches = pattern.exec(csv))) {
    const matchedDelimiter = matches[1];
    if (matchedDelimiter.length && matchedDelimiter !== delimiter) {
      rows.push(row);
      row = [];
    }
    let matchedValue = matches[2] ? matches[2].replace(/""/g, '"') : matches[3];
    row.push(matchedValue);
  }
  if (row.length) rows.push(row);
  // return array of rows (first row headers)
  return rows;
}

async function fetchCSV(url) {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('HTTP ' + resp.status);
  return await resp.text();
}

let productos = [];

function rowsToObjects(rows) {
  if (!rows || !rows.length) return [];
  const headers = rows[0].map(h => h.trim().toLowerCase());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = r[i] ? r[i].trim() : '');
    return obj;
  });
}

async function loadProducts() {
  try {
    if (!SHEET_CSV_URL || SHEET_CSV_URL.includes('REEMPLAZAR_POR_URL_CSV')) {
      console.warn('SHEET_CSV_URL no configurada. Usa "REEMPLAZAR_POR_URL_CSV" en script.js');
      document.getElementById('products-grid') && (document.getElementById('products-grid').innerHTML = '<p style="text-align:center">Configura la URL CSV en <code>script.js</code>.</p>');
      return;
    }
    const csv = await fetchCSV(SHEET_CSV_URL);
    const rows = parseCSV(csv);
    productos = rowsToObjects(rows);
    renderHome();
    renderProductosList();
    setupSearch();
    updateHeaderWhatsapp();
  } catch (e) {
    console.error('Error cargando productos:', e);
    const g = document.getElementById('products-grid');
    if (g) g.innerHTML = '<p style="text-align:center;color:#b00">Error cargando productos. Revisa la consola.</p>';
  }
}

function getField(p, keys) {
  for (let k of keys) {
    if (p[k] !== undefined && p[k] !== '') return p[k];
  }
  return '';
}

function renderHome() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = '';
  productos.forEach(p => {
    const title = getField(p, ['nombre','title','name']);
    const image = getField(p, ['imagen','image','foto','url']);
    const a = document.createElement('a');
    a.className = 'product-card-home';
    a.href = 'productos.html';
    a.innerHTML = `
      <div class="product-banner" style="background-image:url('${image || 'assets/logo.png'}')"></div>
      <div class="product-title-home">${title || 'Producto'}</div>
    `;
    grid.appendChild(a);
  });
}

function renderProductosList(list = null) {
  const data = list || productos;
  const listEl = document.getElementById('products-list');
  if (!listEl) return;
  listEl.innerHTML = '';
  data.forEach(p => {
    const title = getField(p, ['nombre','title','name']);
    const image = getField(p, ['imagen','image','foto','url']);
    const price = getField(p, ['precio','price','valor']) || '';
    const desc = getField(p, ['descripcion','description','detalle']) || '';
    const waText = encodeURIComponent(`Hola, quiero consultar por: ${title} - ${price}`);
    const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;

    const item = document.createElement('div');
    item.className = 'product-card';
    item.innerHTML = `
      <div class="product-img" style="background-image:url('${image || 'assets/logo.png'}')"></div>
      <div class="product-info">
        <h3>${title}</h3>
        <div class="product-price">${price ? '$' + price : ''}</div>
        <p class="product-desc">${desc}</p>
        <a class="btn-wapp" href="${waHref}" target="_blank" rel="noopener">Consultar por WhatsApp</a>
      </div>
    `;
    listEl.appendChild(item);
  });
}

function setupSearch() {
  const search = document.getElementById('search');
  if (!search) return;
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    if (!q) {
      renderProductosList();
      return;
    }
    const filtered = productos.filter(p => {
      const name = getField(p, ['nombre','title','name']).toLowerCase();
      const desc = getField(p, ['descripcion','description','detalle']).toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
    // If currently on home, open productos.html (simple behavior)
    if (document.getElementById('products-grid')) {
      // navigate to productos.html and pass query param
      const url = new URL(window.location.href);
      url.pathname = 'productos.html';
      url.searchParams.set('q', q);
      window.location.href = url.toString();
      return;
    }
    renderProductosList(filtered);
  });

  // If productos.html and has ?q= param, prefilter
  const params = new URLSearchParams(window.location.search);
  if (params.has('q')) {
    const q0 = params.get('q');
    search.value = q0;
    const event = new Event('input');
    search.dispatchEvent(event);
  }
}

function updateHeaderWhatsapp() {
  const waTop = document.getElementById('wa-top');
  const waTop2 = document.getElementById('wa-top-2');
  const href = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (waTop) waTop.href = href;
  if (waTop2) waTop2.href = href;
}

// init
document.addEventListener('DOMContentLoaded', loadProducts);
