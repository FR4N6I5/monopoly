// Datos del tablero — nombres, precios, grupos y miniaturas del tablero del día 7
export const COL = { marron: "#8a4b2a", celeste: "#a9d8f2", rosa: "#d6338a", naranja: "#f29421", rojo: "#e3262b", amarillo: "#ffe23d", verde: "#1fa64a", azul: "#1b4aa3" };
export const GRUPO = { marron: "Marrón", celeste: "Azul claro", rosa: "Rosa · road trip", naranja: "Naranja", rojo: "Rojo", amarillo: "Amarillo", verde: "Verde · Portugal 🇵🇹", azul: "Azul oscuro", tren: "Estación", avion: "Aeropuerto", servicio: "Servicio" };
export const C = [];
C[0] = { t: "salida", n: "Salida", emo: "➡️" };
C[1] = { g: "marron", n: "Parque El Retiro", s: ["A", 0] };
C[2] = { t: "cofre", n: "Cofre de recuerdos", emo: "💌" };
C[3] = { g: "marron", n: "Santiago Bernabéu", s: ["A", 1] };
C[4] = { t: "impuesto", n: "Impuesto de besos", emo: "💋" };
C[5] = { g: "tren", n: "Estación Barajas", s: ["A", 2] };
C[6] = { g: "celeste", n: "Castillo de Santa Bárbara", s: ["A", 3] };
C[7] = { t: "suerte", n: "Sorpresa", emo: "❓" };
C[8] = { g: "celeste", n: "Bowling Center Vista Hermosa", s: ["A", 4] };
C[9] = { g: "celeste", n: "Puerto de Alicante", s: ["A", 5] };
C[10] = { t: "carcel", n: "En el gate", emo: "✈️" };
C[11] = { g: "rosa", n: "Maribel Resort", s: ["E", 0] };
C[12] = { g: "servicio", n: "Sushi Cero", emo: "🍣", s: ["E", 1] };
C[13] = { g: "rosa", n: "Granada", s: ["A", 7] };
C[14] = { g: "rosa", n: "Sierra Nevada", s: ["A", 8] };
C[15] = { g: "tren", n: "Estación de Alicante", s: ["B", 0] };
C[16] = { g: "naranja", n: "Cine", s: ["B", 3] };
C[17] = { t: "cofre", n: "Cofre de recuerdos", emo: "💌" };
C[18] = { g: "naranja", n: "Picalagartos", s: ["B", 2] };
C[19] = { g: "naranja", n: "Real Jardín Botánico", s: ["B", 1] };
C[20] = { t: "parking", n: "Parking gratis", emo: "🅿️" };
C[21] = { g: "rojo", n: "Benidorm", s: ["B", 4] };
C[22] = { t: "suerte", n: "Sorpresa", emo: "❓" };
C[23] = { g: "rojo", n: "Altea", s: ["B", 5], estrella: true };
C[24] = { g: "rojo", n: "Mirador de Altea", s: ["B", 6] };
C[25] = { g: "avion", n: "Aeropuerto de Madrid", s: ["B", 7] };
C[26] = { g: "amarillo", n: "Lana", s: ["C", 0] };
C[27] = { g: "amarillo", n: "Parque de Atracciones de Madrid", s: ["B", 8] };
C[28] = { g: "servicio", n: "Samoa Café", emo: "🥂", s: ["C", 6] };
C[29] = { g: "amarillo", n: "Plaza Sol", s: ["C", 1] };
C[30] = { t: "vuela", n: "¡Al aeropuerto!", emo: "✈️" };
C[31] = { g: "verde", n: "Funchal", s: ["C", 3] };
C[32] = { g: "verde", n: "Porto Moniz", s: ["C", 4] };
C[33] = { t: "cofre", n: "Cofre de recuerdos", emo: "💌" };
C[34] = { g: "verde", n: "Calheta", s: ["C", 5] };
C[35] = { g: "avion", n: "Aeropuerto de Madeira", s: ["C", 7] };
C[36] = { t: "suerte", n: "Sorpresa", emo: "❓" };
C[37] = { g: "azul", n: "Murcia", s: ["C", 8] };
C[38] = { t: "impuesto", n: "Impuesto de lujo", emo: "💎" };
C[39] = { g: "azul", n: "Alicante", s: ["D", 0] };
export const ESQ = [0, 10, 20, 30], N = 40;
export const PRECIO = { 1: 60, 3: 60, 5: 200, 6: 100, 8: 100, 9: 120, 11: 140, 12: 150, 13: 140, 14: 160, 15: 200, 16: 180, 18: 180, 19: 200, 21: 220, 23: 220, 24: 240, 25: 200, 26: 260, 27: 260, 28: 150, 29: 280, 31: 300, 32: 300, 34: 320, 35: 200, 37: 350, 39: 400 };
export const PAGA = { 4: 200, 38: 100 };
C.forEach((c, i) => { if (PRECIO[i]) c.p = PRECIO[i]; if (PAGA[i]) c.paga = PAGA[i]; });

// imágenes generadas (CDN con CORS)
export const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3N2cKkdE3k5lLRsG9NmV3KLWtl8/";
export const IMG = {
  hojaA: CDN + "hf_20261207_042339_7cb41224-9454-42e2-ad80-a8be6f4a4c6b.png",
  hojaB: CDN + "hf_20261207_042430_7e5c5423-ae89-4724-b6b3-c2e46a03981b.png",
  hojaC: CDN + "hf_20261207_042604_e3ae2da6-e4f1-4dee-84d4-6cc0dfd4d58f.png",
  fichas: CDN + "hf_20261207_042454_b2ced577-7e5d-4fb4-82f2-3d48033dca9d.png",
  princesa: CDN + "hf_20261211_225858_3e41e15e-b295-49f3-910a-30337504b1ec.png",   // 4.ª ficha: princesa plateada, Nano Banana Pro
  piezas: CDN + "hf_20261211_215933_97ee3316-4348-4128-b430-8d8c5eca1944.png",   // casa verde (izquierda) y hotel rojo (derecha), Nano Banana Pro
  hojaE: CDN + "hf_20261207_071645_e1896bbf-f9d4-49ab-badd-092157506b4a.png",   // Maribel Resort, Sushi Cero
  hojaD: "https://d8j0ntlcm91z4.cloudfront.net/user_3N2cKkdE3k5lLRsG9NmV3KLWtl8/hf_20261207_042825_61e6f0fe-6bdb-4457-a926-6c4ff6007eff.png",
};
