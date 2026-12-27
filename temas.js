'use strict';
/* Temas del himnario: cada himno tiene uno, con su escena, sus colores y su ambiente. */
const TEMAS = (() => {
  // clave: [nombre, color de fondo, tinte para modo noche, ambiente]
  const E = {
    navidad: ['Navidad', '#16233f', '#b9c8ea', ''],
    mar: ['Tempestad y calma', '#1b323a', '#a9cbd3', 'gota'],
    cruz: ['La cruz', '#4a2a22', '#ecbfa3', 'polvo'],
    tumba: ['Resurrección', '#45321f', '#e6c79b', 'polvo'],
    siembra: ['Siembra y misión', '#4d3616', '#ecc98c', 'polvo'],
    pastor: ['El buen Pastor', '#2c3a2a', '#c3d0a8', 'polvo'],
    cielo: ['La patria celestial', '#3b4258', '#e9d3b0', 'polvo'],
    rey: ['Alabanza al Rey', '#45141f', '#e8b7a8', 'polvo'],
    biblia: ['La palabra de Dios', '#3a2415', '#e6c79f', 'polvo'],
    luz: ['Luz y guía', '#3a3350', '#d9c3e0', 'polvo'],
    agua: ['Bautismo y agua viva', '#2f3f42', '#cfd9cf', ''],
    huerto: ['Oración y comunión', '#1c2947', '#b8c6ea', ''],
    mesa: ['La santa cena', '#472516', '#ecc391', 'polvo'],
    lucha: ['Valor y fe', '#46302a', '#ecc6a6', 'polvo'],
    ninos: ['Para los niños', '#3c3a22', '#dcd19a', 'polvo'],
    boda: ['Matrimonio', '#4b1c2b', '#ecc0c6', 'polvo'],
    paloma: ['Paz y consuelo', '#33475a', '#c6d6e4', 'polvo'],
    tarde: ['Al caer la tarde', '#432b47', '#e2bfdc', ''],
    amigo: ['El amor de Jesús', '#4d1626', '#ecb9bd', 'polvo'],
    roca: ['Refugio y fortaleza', '#2c3a42', '#bcd0d6', 'gota'],
    puerta: ['Ven a Cristo', '#40301f', '#eccf9d', 'polvo'],
    fuego: ['Consagración', '#3f2413', '#f0c48f', 'polvo'],
    creacion: ['La creación de Dios', '#1f3d3b', '#afd6c8', '']
  };
  const A = {
    navidad: [9, 40, 131, 161], mar: [57, 111, 135, 147], tumba: [154, 211, 225], pastor: [36, 142, 222, 223, 227], mesa: [15, 29, 30, 134], boda: [179],
    ninos: [21, 31, 60, 177, 180, 181], agua: [22, 23, 140, 205, 241, 246], creacion: [182, 192, 200, 209, 210, 238],
    cruz: [45, 46, 51, 69, 75, 82, 100, 123, 126, 183, 184, 189, 193, 194, 199, 206, 219, 236, 244], siembra: [1, 4, 7, 18, 24, 28, 49, 64, 86, 88, 104, 117, 226, 229, 237],
    cielo: [11, 25, 35, 67, 70, 76, 103, 109, 114, 125, 128, 167, 169, 188, 197, 221, 224, 231, 233, 249], biblia: [6, 27, 39, 59, 63, 155, 157, 165, 191, 198],
    luz: [34, 47, 55, 56, 72, 89, 90, 94, 97, 107, 137, 145, 171, 190, 213, 232, 240, 247], huerto: [13, 16, 52, 65, 85, 113, 121, 141, 144, 153, 172, 196, 203, 228, 234, 235, 239],
    lucha: [20, 43, 58, 66, 84, 115, 118, 202, 208], paloma: [37, 77, 79, 92, 122, 173, 176, 185, 215, 218], tarde: [32, 143, 150, 159, 217], roca: [12, 17, 62, 116, 124, 138, 149, 163, 195, 220],
    puerta: [19, 44, 73, 83, 96, 119, 127, 129, 133, 139, 156, 160, 174, 178, 201, 204, 207], fuego: [26, 33, 38, 54, 68, 81, 93, 95, 98, 108, 136, 146, 148, 151, 158, 164, 168, 175, 212, 230, 242],
    amigo: [5, 14, 41, 78, 80, 91, 101, 102, 105, 106, 120, 130, 162, 166, 170, 186, 243], rey: [2, 3, 8, 10, 42, 48, 50, 53, 61, 71, 74, 87, 99, 110, 112, 132, 152, 187, 214, 216, 245, 248]
  };
  // Corario: sus números, por tema. Por dentro se guardan sumando 1000.
  const C = {
    cruz: [3, 12, 27, 71], tumba: [17], siembra: [4, 26, 32, 39, 40, 46, 75, 78, 81], pastor: [25], cielo: [6, 34, 35, 50, 62, 72, 74, 77, 79, 83],
    rey: [8, 16, 18, 19, 20, 21, 28, 33, 45, 48, 51, 52, 54, 58, 61, 64, 69, 86], biblia: [10, 24, 63], luz: [5, 9, 43, 60], agua: [14], huerto: [11, 23, 55],
    lucha: [2, 30, 41, 49, 56, 59], ninos: [76, 82, 84], paloma: [31, 37], tarde: [80], amigo: [7, 15, 44, 66, 68], roca: [29, 36, 53, 73], puerta: [1, 65, 70],
    fuego: [13, 38, 42, 57, 67], creacion: [22, 47, 85, 87]
  };
  for (const k in C) A[k] = A[k].concat(C[k].map(n => 1000 + n));
  const de = {}; for (const k in A) for (const n of A[k]) de[n] = k;
  return {
    lista: Object.keys(E), himnos: A, de: n => de[n] || 'rey',
    nombre: k => E[k][0], color: k => E[k][1], tinte: k => E[k][2], cae: k => E[k][3],
    dibujo: (k, mini) => `<img class="esc" src="escenas/${mini ? 'mini/' : ''}${k}.webp" alt="" ${mini ? 'loading="lazy" width="560" height="224"' : 'width="1600" height="640" fetchpriority="high"'}>`
  };
})();
