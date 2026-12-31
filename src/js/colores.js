// Un color para cada uno de los 8 agentes de ClipReactor. Los usan las órbitas y
// los carriles de partículas (fondo.js) y la mesa de trabajo (demo-agentes.js).
export const COLORES = ['#1fd267', '#4db8ff', '#ffc53d', '#ff8a4c', '#a48bff', '#1fd3b4', '#ff8fc7', '#5a7dff'];
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
