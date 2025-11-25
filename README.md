Tienda SYX - Proyecto estático
==============================

Archivos:
- index.html : Página principal (muestra tarjetas)
- productos.html : Listado detallado (foto, título, precio, botón WhatsApp)
- style.css : Estilos
- script.js : Carga productos desde Google Sheets (CSV) y renderiza
- assets/logo.png : Logo (placeholder)

INSTRUCCIONES RÁPIDAS:
1) Publicá tu Google Sheet: Archivo -> Publicar en la web -> seleccionar hoja -> Formato: CSV.
   Copiá la URL resultante (termina en ?output=csv o /export?format=csv&gid=...).

2) Abrí `script.js` y reemplazá:
   - SHEET_CSV_URL = "REEMPLAZAR_POR_URL_CSV"
   - WHATSAPP_NUMBER = "54911XXXXXXX"

3) Probá localmente: abrí `index.html` en el navegador (funciona sin servidor).
   Para evitar problemas CORS si usás una URL con https desde file://, usar un servidor local:
   - Python 3: `python -m http.server 8000` desde la carpeta del proyecto.
   - Abrir http://localhost:8000

4) Subir a GitHub:
   - Crear repo, hacer push y activar GitHub Pages en branch `main`.

CSV esperado (ejemplo de headers, pero el script busca cabezeras comunes):
nombre,precio,descripcion,imagen

Ejemplo de fila:
Auriculares X, 5990, Auriculares in-ear con micrófono, https://example.com/img.jpg
