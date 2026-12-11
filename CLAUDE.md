# Monopoly "Nuestro 2026" — Francis & Amanda

Juego tipo Monopoly hecho por Francis para jugar con su novia Amanda (Madrid), basado en el tablero del **día 7** de su calendario de adviento (repo `FR4N6I5/amanda-calendar`, `dia7.html`). Todo en **español**. Amanda juega en una **MacBook** (prioridad escritorio), Francis desde Houston.

## Qué hay en este repo
- `index.html`, `css/juego.css`, `js/` — el juego (sitio estático para GitHub Pages):
  - `js/datos.js` — las 40 casillas (nombres, precios, grupos, miniaturas) y las URLs de las imágenes.
  - `js/reglas.js` — motor del juego (funciones puras sobre el estado JSON). Se prueba con simulaciones en Node.
  - `js/red.js` + `js/config.js` — Supabase si `config.js` tiene URL y clave; si no, **modo prueba** (varias pestañas del mismo navegador vía localStorage). `?prueba=1` fuerza el modo prueba aunque haya Supabase. En modo prueba se pueden trucar los dados desde la consola: `window.dadosTrucados = [[3,3]]`, y editar el estado en `localStorage['monopoly-sala:CODIGO']` (subiendo `version`).
  - `js/app.js` — interfaz: inicio, sala de espera, tablero, dados 3D, panel con billetes, cartas, registro.
  - `supabase/salas.sql` — tablas `salas` y `jugadores`, funciones `crear_sala` / `guardar_sala` (versión optimista: solo escribe quien actúa), tiempo real.
- `referencia/tablero-dia7.html` — el recorrido del día 7 (solo como referencia de diseño, datos y recortes de imágenes; **nada de su experiencia va en el juego**).
- Imágenes generadas (CDN de Higgsfield, permiten CORS) — ver `IMG` en `js/datos.js` (y `tablero-dia7.html`): mesa, hojas de miniaturas A/B/C/D/E (rejillas 3×3 sobre fondo azul #0000FF, se recortan con canvas → `cortar()` / `quitarAzul()`), fichas (fila de arriba, 3 fichas), panorámica de Madeira.

## Tablero (40 casillas, sentido de la ficha)
Esquinas: 0 Salida (cobra $200), 10 **En el gate** / De visita, 20 Parking gratis, 30 **¡Al aeropuerto!** (manda al gate).
- Abajo 1–9: Retiro $60, Cofre, Bernabéu $60, Impuesto de besos (paga $200), Estación Barajas $200, Castillo de Santa Bárbara $100, Sorpresa, Bowling Vista Hermosa $100, Puerto de Alicante $120
- Izquierda 11–19: Maribel Resort $140, Sushi Cero $150, Granada $140, Sierra Nevada $160, Estación de Alicante $200, Cine $180, Cofre, Picalagartos $180, Real Jardín Botánico $200
- Arriba 21–29: Benidorm $220, Sorpresa, Altea $220, Mirador de Altea $240, Aeropuerto de Madrid $200, Lana $260, Parque de Atracciones $260, Samoa Café $150, Plaza Sol $280
- Derecha 31–39: Funchal $300, Porto Moniz $300, Cofre, Calheta $320, Aeropuerto de Madeira $200, Sorpresa, Murcia $350, Impuesto de lujo (paga $100), Alicante $400
Grupos de color, estaciones/aeropuertos y servicios: ver el array `C` en `tablero-dia7.html`.

## Lo que pidió Francis
- **Modos:** local hasta 4 jugadores en el mismo ordenador, y **online hasta 4 con código de invitación**.
- **Online:** Supabase, organización **"FJ"**, proyecto ref `eoepdjbfswltawwcpqtb` (conectado a Claude). Esquema aplicado desde `supabase/salas.sql` (migración `monopoly_salas`). Salas + estado de partida + tiempo real. Para probar online con dos pestañas del mismo navegador, la segunda usa `?yo=2` (otra identidad).
- **Fichas:** perrito, coche, sombrero y una 4.ª: **princesa** plateada (✅ `IMG.princesa`, Nano Banana Pro; princesa de cuento genérica, no un personaje con derechos). Sustituye al barco que se había planeado.
- **Reglas** (Monopoly clásico con cambios):
  - Comprar y pagar alquiler; **alquiler doble con el grupo completo**.
  - Casas y hoteles (construcción pareja).
  - Intercambios entre jugadores.
  - **Hipotecas a la manera de Francis:** el banco te da **la mitad** del precio; para deshipotecar pagas **el precio original completo**.
  - **Sin subastas.**
  - **Gate (cárcel):** sales con dobles, pagando $50 o al 3.er turno. 3 dobles seguidos → gate. "¡Al aeropuerto!" → gate.
  - Pasar por Salida: $200. **Caer justo en la Salida con los dados: $400** (si te lleva una tarjeta, lo normal).
- **Plan acordado:** paso 1 = versión jugable online (sala con código de 6 letras, dados 3D, mover, comprar, alquiler, gate, 16+16 tarjetas, deudas con hipoteca y bancarrota, victoria). Paso 2 = casas/hoteles (✅ hecho: tabla clásica, construcción pareja, banco 32 casas/12 hoteles, venta a mitad de precio, `casas[i]` 0–4 o 5 = hotel), intercambios (✅ hecho: tocando la ficha del otro jugador en el panel; dinero, propiedades y pases; una oferta a la vez en `s.oferta`), hipotecas boca abajo en el panel, modo local.

## Reglas de estilo / contenido
- Estética del calendario: vino (#4a0a17 / #8e0d22), dorado (#e0bb6c), crema, rosa. Letras: Fraunces, Cormorant Garamond, Nunito, Caveat (e Inter en las casillas).
- **No usar** el personaje oficial del Monopoly (ni versiones parecidas) ni logos/fichas oficiales de Hasbro.
- El juego **no tiene personajes ni narrador** (nada de Don Capi ni del recorrido del día 7: sin globo de diálogo, paradas, fotos o textos de recuerdo). Los avisos son mensajes cortos sobre el tablero y el registro de jugadas.
- Sin personas en las imágenes generadas (las fichas son figuritas de metal; la princesa la pidió Francis).
- Casillas como un tablero original: el contenido de cada lado gira hacia el centro (abajo 0°, izquierda 90°, arriba 180°, derecha −90°) con unidades de contenedor (`cqw/cqh`). Orden desde el centro: barra de color → nombre → miniatura → precio. Casas y hoteles van sobre la barra de color y se mantienen de pie (contra-rotados).
- Casa verde y hotel rojo: una sola imagen de Higgsfield (`IMG.piezas`, Nano Banana Pro 16:9 2K), recortada con `cortar(..., [0, .44, 1])` porque el hotel no está centrado en su mitad.
- Publicar con GitHub Pages (estático) y verificar en el navegador.
