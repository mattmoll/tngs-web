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
| `index.html` | Home: hero, consola de Cedi, clientes, los 5 productos, banda de Pulso, para quién, cómo trabajamos |
| `ia.html` | Pulso, la IA dentro de Cedi: los 3 puestos (receptor, despachador, supervisor) con su demo, conexión, reglas, piloto, preguntas |
| `productos.html` | Cedi, Dehi, Avalon, Moviles y Cafe en detalle |
| `nosotros.html` | Misión, visión, cómo diseñamos, clientes, equipo |
| `contacto.html` | Formulario que arma el mail a ventas@tngs.com.ar |

Estilos en `assets/css/styles.css` (tokens de color arriba, modo oscuro incluido). `assets/js/main.js` solo agrega animaciones, la demo de Pulso y el armado del mail: el sitio se lee completo sin JavaScript.

Todas las páginas llevan `noindex` mientras el sitio sea una vista previa. Cuando reemplace a tngs.com.ar, hay que sacar esa línea de cada `.html`.
