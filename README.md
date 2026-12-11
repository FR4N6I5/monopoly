# Nuestro 2026 · el juego de mesa de Francis & Amanda

Juego tipo Monopoly con el tablero del día 7 (nuestros lugares de 2026), para jugar online de 2 a 4 jugadores con un código de invitación.

Es un sitio **estático** (HTML + CSS + JavaScript, sin servidor propio). El estado de cada partida se guarda en **Supabase** y se sincroniza en tiempo real entre los jugadores.

---

## 1. Ponerlo online (una sola vez)

### Paso 1 · Base de datos en Supabase

El proyecto ya está preparado en la organización **FJ** (ref `eoepdjbfswltawwcpqtb`) y `js/config.js` ya tiene su URL y su clave. **Si usas ese proyecto, salta al paso 2.**

Si algún día hace falta montarlo en otro proyecto de Supabase:

1. Entra en [supabase.com](https://supabase.com) → tu proyecto → **SQL Editor**.
2. Copia todo el contenido de [`supabase/salas.sql`](supabase/salas.sql), pégalo y pulsa **Run**. Crea:
   - la tabla `salas` (una fila por partida, con el estado en JSON),
   - la tabla `jugadores` (se rellena sola),
   - las funciones `crear_sala` y `guardar_sala` (las únicas que pueden escribir),
   - y activa el tiempo real para `salas`.
3. Ve a **Project Settings → API** y copia:
   - la **Project URL** (`https://xxxx.supabase.co`),
   - la clave **publishable** (`sb_publishable_…`). Es pública por diseño; nunca uses la `service_role`/`secret`.
4. Pégalas en [`js/config.js`](js/config.js):

   ```js
   export const SUPABASE_URL = "https://xxxx.supabase.co";
   export const SUPABASE_KEY = "sb_publishable_...";
   ```

> Si dejas `config.js` vacío, el juego funciona igual pero en **modo prueba**: solo entre pestañas del mismo navegador.

### Paso 2 · Publicarlo con GitHub Pages

1. Asegúrate de que el código está en la rama **`main`** (si está en otra rama, por ejemplo `paso-1`, haz un *pull request* y fusiónalo en `main`).
2. En GitHub: **Settings → Pages**.
3. En **Build and deployment → Source**, elige **Deploy from a branch**.
4. Rama **`main`**, carpeta **`/ (root)`** → **Save**.
5. Espera 1–2 minutos. La página queda en:

   **https://fr4n6i5.github.io/monopoly/**

Cada vez que se suba un cambio a `main`, GitHub Pages lo vuelve a publicar solo.

---

## 2. Jugar

1. Abre **https://fr4n6i5.github.io/monopoly/** (mejor en ordenador; también funciona en el móvil).
2. Escribe tu nombre, elige ficha y pulsa **Crear partida**. Sale un código de **6 letras**.
3. Pulsa **Copiar enlace de invitación** y mándaselo a la otra persona (o dile el código).
4. La otra persona abre el enlace (o escribe el código en **Unirse con código**), pone su nombre y elige una ficha distinta.
5. Cuando estéis todos en la sala de espera, quien creó la partida pulsa **¡Empezar!**

Durante la partida:

- **Barra espaciadora** = tirar los dados / terminar el turno.
- Toca cualquier casilla para ver su **título de propiedad** (la fila del alquiler que se aplica ahora sale en dorado).
- Con un grupo de color completo aparece **🏠 Construir** en tu panel.
- Toca la **ficha del otro jugador** en el panel para proponerle un **intercambio** (dinero, propiedades y pases del gate). La otra persona lo acepta o lo rechaza.
- Toca tus mini-cartas del panel para **hipotecar** (el banco te da la mitad; para deshipotecar pagas el precio completo).
- Si recargas la página o cierras el navegador, al volver con el mismo enlace entras de nuevo en tu partida.

### Reglas de la casa

- Alquiler **doble** con el grupo completo sin casas; con casas u hoteles, la tabla del título.
- **Sin subastas**: si no compras, la casilla se queda en el banco.
- **Gate** (la cárcel): sales con dobles, pagando $50 o al tercer turno. Tres dobles seguidos o caer en **¡Al aeropuerto!** → al gate.
- Pasar por la **Salida**: $200. Si caes **justo** en la Salida con los dados, cobras **$400** (si te lleva una tarjeta, lo normal).
- **Bancarrota**: si no puedes pagar ni vendiendo casas ni hipotecando, quedas fuera y tus propiedades pasan a quien te arruinó. Gana el último que quede.

---

## 3. Probarlo en local (para desarrollar)

```bash
git clone https://github.com/FR4N6I5/monopoly.git
cd monopoly
python3 -m http.server 8000
```

Abre http://localhost:8000. Hace falta servirlo así (no vale abrir `index.html` con doble clic) porque usa módulos de JavaScript.

Parámetros útiles en la URL:

| Parámetro | Para qué sirve |
|---|---|
| `?prueba=1` | Fuerza el **modo prueba** (sin Supabase): las partidas viven en el navegador y se juega entre pestañas. |
| `?yo=2` | Otra identidad en el mismo navegador, para probar online con dos pestañas (la segunda con `&yo=2`). |

En modo prueba se pueden **trucar los dados** desde la consola del navegador:

```js
window.dadosTrucados = [[3, 3], [1, 2]];   // las próximas tiradas
```

---

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html`, `css/juego.css` | Pantallas y estilos (vino, dorado, crema; Fraunces, Cormorant, Nunito, Caveat). |
| `js/datos.js` | Las 40 casillas, precios, grupos y las imágenes generadas (CDN de Higgsfield). |
| `js/reglas.js` | Motor del juego: dados, compras, alquileres, casas, cartas, gate, deudas, hipotecas. |
| `js/red.js`, `js/config.js` | Conexión con Supabase (o modo prueba). |
| `js/app.js` | Interfaz: tablero, dados 3D, panel con billetes, ventanas y animaciones. |
| `supabase/salas.sql` | Esquema de la base de datos. |
| `referencia/` | El tablero original del día 7 (solo como referencia de diseño). |
