# Morrow · La lámpara que ensaya el amanecer

> **Sleep in the dark. Wake in the light.**  
> Duerme en la oscuridad. Despierta en la luz.

Una experiencia web cinematográfica que presenta **Morrow**, una lámpara de mesita de noche diseñada para acompañarte en el cierre del día y ensayar el amanecer antes de tu alarma. La portada actúa como un título de película: se mantiene visible hasta que la experiencia completa está lista para ser revelada.

---

## Autor

**Ivan Requena Puig**  
Diseño, desarrollo front-end e interacción.

---

## Capturas de pantalla

| Vista | Descripción |
|-------|-------------|
| ![Portada landscape](screenshots/cover-landscape.jpg) | Portada en horizontal: tipografía a la izquierda, anillo de luz y atmósfera nocturna |
| ![Portada portrait](screenshots/cover-portrait.jpg) | Portada en vertical (móvil): centrado y escalado adaptativo |
| ![Detalle logo](screenshots/logo-detail.jpg) | Detalle del wordmark «Morrow» con el anillo/sol animado |
| ![Modo software](screenshots/software-mode.jpg) | Botón «Entrar en Morrow» cuando no hay GPU hardware |

> *Nota: las capturas se generan a partir del layout real. Coloca aquí tus propias imágenes de alta resolución si las tienes.*

---

## Funcionalidades

### 1. Portada cinematográfica (Cover)
- Fondo de alta resolución adaptativo (wide / standard / tall) según relación de aspecto.
- Tipografía fluida con unidad `--u` que se recalcula en cada resize.
- Scrim (velo) diferente para landscape y portrait para mantener legibilidad.
- Animación de “glint” (destello) en la línea del eyebrow.
- Wordmark con anillo/sol generado por CSS (máscara + degradado + drop-shadow).

### 2. Carga inteligente de la experiencia
- La página real de Morrow se descarga desde un CDN (CloudFront) y se inyecta en un `<iframe>` mediante `srcdoc`.
- Comunicación `postMessage` para saber cuándo la experiencia interior está lista (`morrow: 'ready'`).
- Reintentos automáticos de fetch (hasta 3 intentos con backoff).
- Mensaje de estado si la carga tarda más de 20 s o falla.

### 3. Detección de GPU / Software Rendering
- Comprueba WebGL y el renderer (SwiftShader, llvmpipe, softpipe…).
- Si detecta renderizado por software, muestra un botón manual en lugar del fade automático.
- Evita que la experiencia “se arrastre” en máquinas sin aceleración hardware.

### 4. Timing de título
- La portada permanece visible **al menos 1,5 segundos** una vez dibujada, para que se perciba como tarjeta de título incluso en conexiones rápidas.
- Fade-out suave (1,2 s) con `cubic-bezier` y eliminación del nodo del DOM.

### 5. Accesibilidad y rendimiento
- Respeto a `prefers-reduced-motion`.
- Fuentes cargadas con timeout de seguridad.
- Layout recalculado en cada `resize` sin thrashing.
- Imágenes WebP de alta resolución servidas desde CDN.

### 6. Responsive total
- Tres sets de imágenes optimizados:
  - **Wide** (≥ 1.55 ratio) – 2560×1440
  - **Standard** (landscape) – 2048×1536
  - **Tall** (portrait) – 1170×2080
- Posicionamiento del texto relativo al centro del anillo de luz de la imagen.

---

## Stack tecnológico

| Capa | Tecnología |
|------|------------|
| **Estructura** | HTML5 semántico |
| **Estilos** | CSS moderno (custom properties, mask, filter, cubic-bezier, container-aware sizing) |
| **Lógica** | JavaScript vanilla (ES2020+) – sin frameworks |
| **Fuentes** | Geist + Geist Mono (Google Fonts) |
| **Imágenes** | WebP optimizado servido desde AWS CloudFront |
| **Experiencia interior** | Cargada vía `fetch` + `iframe` + `srcdoc` desde CDN Higgsfield |
| **Detección GPU** | WebGL / WebGL2 + `WEBGL_debug_renderer_info` |
| **Comunicación** | `postMessage` entre portada e iframe |
| **Hosting / CDN** | AWS CloudFront |
| **Herramientas de build** | Ninguna (archivos planos listos para servir) |

---

## Estructura del proyecto

```
morrow-landing/
├── index.html              # Punto de entrada (textos en español)
├── css/
│   └── styles.css          # Todos los estilos de la portada
├── js/
│   └── main.js             # Lógica de layout, carga y detección GPU
├── assets/                 # (opcional) assets locales
├── screenshots/            # Capturas para documentación
└── README.md               # Este archivo
```

---

## Cómo ejecutar

1. Sirve la carpeta con cualquier servidor estático:

   ```bash
   # Con Python
   python -m http.server 8080

   # Con Node (serve)
   npx serve .
   ```

2. Abre `http://localhost:8080` en el navegador.

3. Para forzar la portada sin fade automático añade `#cover` a la URL.

---

## Textos originales → Español

| Original | Español |
|----------|---------|
| The lamp that rehearses the sunrise | La lámpara que ensaya el amanecer |
| Sleep in the dark. Wake in the light. | Duerme en la oscuridad. Despierta en la luz. |
| Enter Morrow | Entrar en Morrow |
| Still on its way. On a slow connection this can take a minute. | Sigue en camino. En una conexión lenta puede tardar un minuto. |
| Morrow could not load (…) | Morrow no pudo cargar (…) |

---

## Notas de diseño

- La tipografía usa una unidad relativa `--u` calculada a partir de la altura/anchura de la ventana y de la posición del anillo de luz en la imagen de fondo.
- El anillo del logo es puro CSS: un círculo con `mask` radial + degradado cálido + doble `drop-shadow`.
- El scrim cambia según orientación para no competir con el texto.
- Todo el código es vanilla y no depende de librerías externas más allá de las fuentes.

---

## Licencia / Uso

Proyecto de demostración / portfolio.  
Autor: **Ivan Requena Puig**.  
Revisa los derechos de las imágenes y del contenido de Morrow antes de uso comercial.

---

*Hecho con atención al detalle y amor por las noches bien terminadas.*
