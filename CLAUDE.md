# Monopoly "Nuestro 2026" — Francis & Amanda

Juego tipo Monopoly hecho por Francis para jugar con su novia Amanda (Madrid), basado en el tablero del **día 7** de su calendario de adviento (repo `FR4N6I5/amanda-calendar`, `dia7.html`). Todo en **español**. Amanda juega en una **MacBook** (prioridad escritorio), Francis desde Houston.

## Qué hay en este repo
- `referencia/tablero-dia7.html` — el recorrido del día 7 tal cual está publicado: tablero cuadrado de 40 casillas, miniaturas de cada lugar, fichas, Don Capi (capibara revisor de tren, SVG), cámara, estilos. **Reutilizar su diseño, datos y recortes de imágenes.**
- `referencia/assets/d7/p1…p12.jpg` — fotos reales de las 12 paradas del recorrido.
- Imágenes generadas (CDN de Higgsfield, permiten CORS) — ver `const IMG` en `tablero-dia7.html`: mesa, hojas de miniaturas A/B/C/D/E (rejillas 3×3 sobre fondo azul #0000FF, se recortan con canvas → `cortar()` / `quitarAzul()`), fichas (fila de arriba, 3 fichas), panorámica de Madeira.

## Tablero (40 casillas, sentido de la ficha)
Esquinas: 0 Salida (cobra $200), 10 **En el gate** / De visita, 20 Parking gratis, 30 **¡Al aeropuerto!** (manda al gate).
- Abajo 1–9: Retiro $60, Cofre, Bernabéu $60, Impuesto de besos (paga $200), Estación Barajas $200, Castillo de Santa Bárbara $100, Sorpresa, Bowling Vista Hermosa $100, Puerto de Alicante $120
- Izquierda 11–19: Maribel Resort $140, Sushi Date $150, Granada $140, Sierra Nevada $160, Estación de Alicante $200, Cine $180, Cofre, Picalagartos $180, Real Jardín Botánico $200
- Arriba 21–29: Benidorm $220, Sorpresa, Altea $220, Mirador de Altea $240, Aeropuerto de Madrid $200, Lana $260, Parque de Atracciones $260, Samoa Café $150, Plaza Sol $280
- Derecha 31–39: Funchal $300, Porto Moniz $300, Cofre, Calheta $320, Aeropuerto de Madeira $200, Sorpresa, Murcia $350, Impuesto de lujo (paga $100), Alicante $400
Grupos de color, estaciones/aeropuertos y servicios: ver el array `C` en `tablero-dia7.html`.

## Lo que pidió Francis
- **Modos:** local hasta 4 jugadores en el mismo ordenador, y **online hasta 4 con código de invitación**.
- **Online:** Supabase, workspace/proyecto **"FJ"** (Francis lo creó y lo conectó por GitHub). Salas + estado de partida + tiempo real.
- **Fichas:** las 3 actuales + una 4.ª: un **barco** (generarla con el mismo estilo plateado; fondo azul puro para recortar).
- **Reglas** (Monopoly clásico con cambios):
  - Comprar y pagar alquiler; **alquiler doble con el grupo completo**.
  - Casas y hoteles (construcción pareja).
  - Intercambios entre jugadores.
  - **Hipotecas a la manera de Francis:** el banco te da **la mitad** del precio; para deshipotecar pagas **el precio original completo**.
  - **Sin subastas.**
  - **Gate (cárcel):** sales con dobles, pagando $50 o al 3.er turno. 3 dobles seguidos → gate. "¡Al aeropuerto!" → gate.
  - Pasar por Salida: $200.
- **Plan acordado:** paso 1 = versión jugable online para 2 (sala con código, dados, mover, comprar, alquiler, gate, tarjetas). Paso 2 = casas/hoteles, hipotecas, intercambios, modo local, barco.

## Reglas de estilo / contenido
- Estética del calendario: vino (#4a0a17 / #8e0d22), dorado (#e0bb6c), crema, rosa. Letras: Fraunces, Cormorant Garamond, Nunito, Caveat.
- **No usar** el personaje oficial del Monopoly (ni versiones parecidas) ni logos/fichas oficiales de Hasbro. El anfitrión es **Don Capi**.
- Sin personas en las imágenes generadas.
- Publicar con GitHub Pages (estático) y verificar en el navegador.
