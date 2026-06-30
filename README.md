# 🎡 Ruleta de la Suerte — MG Joyas

> Ruleta interactiva para captación de clientes. Los usuarios giran una ruleta virtual para ganar descuentos y premios acumulando puntos. Ideal para ferias, eventos o tienda online.

![Vista previa](print/juego.jpg)

---

## ✨ Funcionalidades

- **🎯 Ruleta animada** — Diseño tipo esfera de reloj con segmentos ponderados por probabilidad
- **🏆 Sistema Multi-Score** — 4 premios acumulables: 5% OFF, 10% OFF, Envío Gratis y Llavero Exclusivo
- **📅 5 giros diarios** — El botón se bloquea al agotar los giros del día (se renueva cada día)
- **🎉 Confetti + Sonido** — Efectos visuales y de audio al ganar un premio (Web Audio API, sin archivos externos)
- **💾 Persistencia** — Puntos y estado guardados en `localStorage` (no se pierden al recargar)
- **📱 Responsive** — Adaptado a mobile, tablet y desktop
- **🔗 Código único** — Cada premio genera un código personalizado para canje

---

## 🎮 Cómo funciona

1. El usuario tiene **5 giros por día**
2. Cada giro cae en un segmento de la ruleta (con probabilidades ponderadas)
3. Si cae en **premio** → suma 1 punto a esa categoría + **confetti + sonido de victoria**
4. Si cae en **"Intenta de Nuevo"** → no suma puntos
5. Al llegar a **100 puntos** en cualquier premio:
   - Todos los scores se reinician
   - Aparece un **modal con el cupón** (código de descuento)
   - El usuario **toma captura** y se lo envía a su vendedora
   - El botón se bloquea hasta el día siguiente
6. Al cambiar la fecha → **5 giros nuevos**

---

## 🏷️ Premios disponibles

| Premio | Emoji | Probabilidad | Código base |
|--------|:-----:|:------------:|:-----------:|
| Llavero Exclusivo | 🔑 | 10.1% | `LLAVERO` |
| 5% OFF | ✨ | 2.9% | `RULETA5` |
| 10% OFF | 💎 | 4.3% | `RULETA10` |
| Envío Gratis | 📦 | 7.2% | `ENVIOFREE` |
| Intenta de Nuevo | 🔄 | 75.5% | — |

> Las probabilidades se definen por `weight` en `js/prizes.js`. A mayor weight, más probable.

---

## 🗂️ Estructura del proyecto

```
ruleta-de-la-suerte/
├── index.html              # Página principal
├── css/
│   └── style.css           # Estilos (responsive, modal, ruleta)
├── js/
│   ├── app.js              # Lógica principal, estado, UI, confetti
│   ├── prizes.js           # Configuración de premios y selección aleatoria
│   ├── sounds.js           # Sonidos con Web Audio API
│   └── wheel.js            # Clase Wheel: dibujo y animación de la ruleta
├── print/                  # Capturas e imágenes de referencia
├── assets/                 # Recursos adicionales
├── LICENSE
└── README.md
```

---

## 🛠️ Tecnologías

- **HTML5 / CSS3** — Estructura y diseño responsive
- **Vanilla JavaScript (ES6+)** — Toda la lógica, sin frameworks
- **Canvas API** — Dibujo y animación de la ruleta y confetti
- **Web Audio API** — Síntesis de sonidos en tiempo real (sin archivos .mp3)
- **localStorage** — Persistencia de datos del usuario

---

## 🚀 Cómo usar

1. Cloná o descargá el proyecto
2. Abrí `index.html` en tu navegador (Chrome, Edge, Firefox, Safari)
3. ¡A girar!

> No requiere servidor ni dependencias. Funciona directamente desde el sistema de archivos.

---

## 📸 Capturas

| Vista | Descripción |
|-------|-------------|
| `print/ruleta_v6_layout.png` | Diseño original de la ruleta |
| `print/ruleta_v7_gold_divider.png` | Variante con divisor dorado |
| `print/ruleta_mobile.png` | Vista responsive mobile |
| `print/juego.jpg` | Vista general del juego |
| `print/modal_premio.png` | Modal de premio al llegar a 100 puntos |

---

## 📄 Licencia

MIT License — Ver [LICENSE](LICENSE) para más detalles.

---

Hecho con ❤️ para **MG Joyas** — Plata 925 · @mg_joyas
