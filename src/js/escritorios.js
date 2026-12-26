// Dibujos esquemáticos de escritorios, en un lienzo de 320 x 200. Sin logotipos.
const fondo = (cielo, sol, monte, mar) => `
  <rect width="320" height="200" fill="${cielo}"/>
  <circle cx="236" cy="62" r="24" fill="${sol}"/>
  <path d="M0 138 L46 92 L84 122 L128 66 L176 118 L206 96 L252 132 L292 104 L320 126 V156 H0Z" fill="${monte}"/>
  <rect y="152" width="320" height="48" fill="${mar}"/>`;
const lineas = (x, y, n, ancho, color) => Array.from({ length: n }, (_, i) =>
  `<rect x="${x}" y="${y + i * 9}" width="${ancho * [0.9, 0.55, 0.75, 0.4, 0.85, 0.6, 0.7, 0.35][i % 8]}" height="4" fill="${color}"/>`).join('');
const ventana = (x, y, w, h, r, barra, cuerpo) => `
  <rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" rx="${r}" fill="#07120b" opacity=".35"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${cuerpo}"/>
  <path d="M${x} ${y + 14} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + 14}Z" fill="${barra}"/>`;
const iconos = (x, y, n, paso, lado, color, r = 3) => Array.from({ length: n }, (_, i) =>
  `<rect x="${x + i * paso}" y="${y}" width="${lado}" height="${lado}" rx="${r}" fill="${i === 0 ? '#00c04b' : color}"/>`).join('');

export const ESCRITORIOS = {
  gnome: fondo('#1d4a33', '#5cf08f', '#0f2f1f', '#0a2014') +
    '<rect width="320" height="12" fill="#07120b"/><rect x="146" y="4" width="28" height="4" rx="2" fill="#fff"/><rect x="8" y="4" width="16" height="4" rx="2" fill="#fff"/><rect x="292" y="4" width="20" height="4" rx="2" fill="#a9bbaf"/>' +
    ventana(66, 30, 188, 122, 9, '#dfe7e1', '#ffffff') + '<circle cx="243" cy="37" r="3" fill="#4b5a50"/>' + lineas(80, 58, 8, 150, '#c3cfc7') +
    '<rect x="96" y="172" width="128" height="22" rx="8" fill="#07120b" opacity=".85"/>' + iconos(103, 176, 6, 20, 14, '#a9bbaf', 4),
  kde: fondo('#bff5d1', '#ff3d94', '#00994a', '#00602a') +
    ventana(40, 22, 176, 112, 5, '#27392e', '#ffffff') + '<path d="M196 26 l6 6 m0 -6 l-6 6" stroke="#fff" stroke-width="1.6"/><rect x="40" y="36" width="46" height="98" fill="#e4ebe6"/>' + lineas(48, 46, 6, 30, '#a9bbaf') + iconos(98, 50, 4, 28, 20, '#a9bbaf') + iconos(98, 84, 4, 28, 20, '#c3cfc7') +
    ventana(178, 78, 118, 76, 5, '#27392e', '#07120b') + lineas(188, 100, 5, 90, '#5cf08f') +
    '<rect y="178" width="320" height="22" fill="#112018"/>' + iconos(6, 182, 6, 20, 14, '#a9bbaf') + '<rect x="282" y="184" width="30" height="4" fill="#fff"/><rect x="288" y="191" width="24" height="3" fill="#a9bbaf"/>',
  xfce: fondo('#e4ebe6', '#ffffff', '#a9bbaf', '#7d9285') +
    '<rect width="320" height="14" fill="#27392e"/><rect x="4" y="3" width="34" height="8" rx="1" fill="#00c04b"/><rect x="44" y="3" width="60" height="8" fill="#4b5a50"/><rect x="286" y="5" width="28" height="4" fill="#fff"/>' +
    iconos(14, 28, 1, 0, 18, '#fff') + iconos(14, 60, 1, 0, 18, '#fff') +
    ventana(62, 34, 204, 112, 2, '#4b5a50', '#ffffff') + lineas(74, 58, 8, 170, '#a9bbaf') +
    '<rect x="112" y="178" width="96" height="22" fill="#27392e"/>' + iconos(119, 182, 4, 23, 14, '#e4ebe6', 2),
  hyprland: fondo('#0f2f1f', '#ff3d94', '#0b3d23', '#07120b') +
    '<rect x="8" y="6" width="304" height="13" rx="6" fill="#07120b"/>' + [0, 1, 2, 3].map((i) => `<circle cx="${20 + i * 10}" cy="12.5" r="3" fill="${i ? '#4b5a50' : '#5cf08f'}"/>`).join('') + '<rect x="270" y="10.5" width="32" height="4" rx="2" fill="#fff"/>' +
    '<rect x="9" y="26" width="148" height="165" rx="8" fill="#07120b" stroke="#5cf08f" stroke-width="2"/>' + lineas(20, 40, 8, 120, '#5cf08f') + lineas(20, 118, 6, 90, '#4b5a50') +
    '<rect x="164" y="26" width="147" height="79" rx="8" fill="#07120b" stroke="#27392e" stroke-width="2"/>' + lineas(176, 40, 6, 120, '#a9bbaf') +
    '<rect x="164" y="112" width="70" height="79" rx="8" fill="#112018" stroke="#27392e" stroke-width="2"/><path d="M174 178 V160 M184 178 V146 M194 178 V154 M204 178 V136 M214 178 V150 M224 178 V130" stroke="#ff3d94" stroke-width="5"/>' +
    '<rect x="241" y="112" width="70" height="79" rx="8" fill="#112018" stroke="#27392e" stroke-width="2"/><circle cx="276" cy="151" r="20" fill="none" stroke="#5cf08f" stroke-width="7" stroke-dasharray="84 42"/>',
  i3: '<rect width="320" height="200" fill="#07120b"/>' +
    '<rect x="1" y="1" width="159" height="184" fill="#0c1a11" stroke="#00c04b" stroke-width="2"/>' + lineas(10, 14, 8, 130, '#5cf08f') + lineas(10, 92, 8, 110, '#a9bbaf') +
    '<rect x="162" y="1" width="157" height="91" fill="#0c1a11" stroke="#27392e" stroke-width="2"/>' + lineas(172, 14, 8, 130, '#a9bbaf') +
    '<rect x="162" y="94" width="157" height="91" fill="#0c1a11" stroke="#27392e" stroke-width="2"/>' + lineas(172, 107, 8, 120, '#4b5a50') +
    '<rect y="187" width="320" height="13" fill="#112018"/>' + iconos(2, 188.5, 4, 13, 10, '#27392e', 0) + '<rect x="236" y="192" width="80" height="4" fill="#fff"/>',
  windows: '<rect width="320" height="200" fill="#dff3ff"/><path d="M0 200 V120 C70 60 120 170 190 96 S290 60 320 84 V200Z" fill="#8fcdf5"/><path d="M0 200 V160 C80 110 150 200 230 140 S300 120 320 130 V200Z" fill="#4a9fe0"/>' +
    ventana(74, 26, 172, 116, 6, '#eef4f8', '#ffffff') + '<path d="M232 30 l6 6 m0 -6 l-6 6" stroke="#4b5a50" stroke-width="1.6"/><rect x="74" y="40" width="44" height="102" fill="#f2f6f9"/>' + lineas(82, 50, 7, 30, '#b9c9d6') + iconos(130, 52, 4, 28, 20, '#c5dcee').replace('#00c04b', '#4a9fe0') + iconos(130, 86, 4, 28, 20, '#c5dcee').replace('#00c04b', '#c5dcee') +
    '<rect y="180" width="320" height="20" fill="#f4f8fb"/>' + iconos(110, 184, 6, 17, 12, '#9db4c6').replace('#00c04b', '#4a9fe0') + '<rect x="288" y="185" width="24" height="3" fill="#4b5a50"/><rect x="292" y="191" width="20" height="3" fill="#9db4c6"/>',
};
