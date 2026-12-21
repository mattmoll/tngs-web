# TNGS · sitio nuevo y marca 2027

Sitio estático, sin dependencias ni build. Solo hace falta Node.

Para levantarlo, desde PowerShell:

```powershell
cd C:\Development\TNGSWeb
node tools/serve.mjs
```

Queda en http://localhost:4321. Se corta con Ctrl+C.

Si el puerto 4321 ya está ocupado, usá otro:

```powershell
$env:PORT=4322; node tools/serve.mjs
```

## Páginas

| Archivo | Qué es |
|---|---|
| `index.html` | Home: hero, consola de Cedi, clientes, los productos (Cedi, Dehi, Ávalon, Merlin y Riven), banda de Pulse, para quién, cómo trabajamos |
| `ia.html` | Pulse, la IA dentro de Cedi: los 3 puestos (receptor, despachador, supervisor) con su demo, conexión, reglas, piloto, preguntas |
| `productos.html` | Cedi, Dehi, Ávalon, Merlin y Riven en detalle, con acceso a Pulse |
| `nosotros.html` | Misión, visión, cómo diseñamos, clientes, equipo |
| `contacto.html` | Formulario de consulta. Con la access key de Web3Forms en `data-key` la envía directo, si no arma el mail a ventas@tngs.com.ar |

Estilos en `assets/css/styles.css` (tokens de color arriba, modo oscuro incluido). `assets/js/main.js` solo agrega animaciones, la demo de Pulse y el envío del formulario (Web3Forms, o el mail si no hay clave): el sitio se lee completo sin JavaScript.

Todas las páginas llevan `noindex` mientras el sitio sea una vista previa. Cuando reemplace a tngs.com.ar, hay que sacar esa línea de cada `.html`.
