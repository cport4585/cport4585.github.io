// Dibujos esquemáticos de escritorios, en un lienzo de 320 x 200. Sin logotipos.
const fondo = (cielo, sol, monte, mar) => `
  <rect width="320" height="200" fill="${cielo}"/>
  <circle cx="236" cy="62" r="24" fill="${sol}"/>
  <path d="M0 138 L46 92 L84 122 L128 66 L176 118 L206 96 L252 132 L292 104 L320 126 V156 H0Z" fill="${monte}"/>
  <rect y="152" width="320" height="48" fill="${mar}"/>`;
const lineas = (x, y, n, ancho, color) => Array.from({ length: n }, (_, i) =>
  `<rect x="${x}" y="${y + i * 9}" width="${ancho * [0.9, 0.55, 0.75, 0.4, 0.85, 0.6, 0.7, 0.35][i % 8]}" height="4" fill="${color}"/>`).join('');
const ventana = (x, y, w, h, r, barra, cuerpo) => `
  <rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" rx="${r}" fill="#0b0c10" opacity=".35"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${cuerpo}"/>
  <path d="M${x} ${y + 14} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + 14}Z" fill="${barra}"/>`;
const iconos = (x, y, n, paso, lado, color, r = 3) => Array.from({ length: n }, (_, i) =>
  `<rect x="${x + i * paso}" y="${y}" width="${lado}" height="${lado}" rx="${r}" fill="${i === 0 ? 'var(--acento)' : color}"/>`).join('');

export const ESCRITORIOS = {
  gnome: fondo('#23405c', 'var(--acento-claro)', '#14263a', '#0d1a28') +
    '<rect width="320" height="12" fill="#0b0c10"/><rect x="146" y="4" width="28" height="4" rx="2" fill="#fff"/><rect x="8" y="4" width="16" height="4" rx="2" fill="#fff"/><rect x="292" y="4" width="20" height="4" rx="2" fill="#b3b8c4"/>' +
    ventana(66, 30, 188, 122, 9, '#e4e6ec', '#ffffff') + '<circle cx="243" cy="37" r="3" fill="#555a66"/>' + lineas(80, 58, 8, 150, '#cfd2da') +
    '<rect x="96" y="172" width="128" height="22" rx="8" fill="#0b0c10" opacity=".85"/>' + iconos(103, 176, 6, 20, 14, '#b3b8c4', 4),
  kde: fondo('#cfe6f7', '#ffb627', '#2d7fb8', '#1b5480') +
    ventana(40, 22, 176, 112, 5, '#343842', '#ffffff') + '<path d="M196 26 l6 6 m0 -6 l-6 6" stroke="#fff" stroke-width="1.6"/><rect x="40" y="36" width="46" height="98" fill="#e8eaef"/>' + lineas(48, 46, 6, 30, '#b3b8c4') + iconos(98, 50, 4, 28, 20, '#b3b8c4') + iconos(98, 84, 4, 28, 20, '#cfd2da') +
    ventana(178, 78, 118, 76, 5, '#343842', '#0b0c10') + lineas(188, 100, 5, 90, 'var(--acento-claro)') +
    '<rect y="178" width="320" height="22" fill="#17191f"/>' + iconos(6, 182, 6, 20, 14, '#b3b8c4') + '<rect x="282" y="184" width="30" height="4" fill="#fff"/><rect x="288" y="191" width="24" height="3" fill="#b3b8c4"/>',
  xfce: fondo('#e8eaef', '#ffffff', '#b3b8c4', '#8b909d') +
    '<rect width="320" height="14" fill="#343842"/><rect x="4" y="3" width="34" height="8" rx="1" fill="var(--acento)"/><rect x="44" y="3" width="60" height="8" fill="#555a66"/><rect x="286" y="5" width="28" height="4" fill="#fff"/>' +
    iconos(14, 28, 1, 0, 18, '#fff') + iconos(14, 60, 1, 0, 18, '#fff') +
    ventana(62, 34, 204, 112, 2, '#555a66', '#ffffff') + lineas(74, 58, 8, 170, '#b3b8c4') +
    '<rect x="112" y="178" width="96" height="22" fill="#343842"/>' + iconos(119, 182, 4, 23, 14, '#e8eaef', 2),
  hyprland: fondo('#14263a', '#ffb627', '#17324a', '#0b0c10') +
    '<rect x="8" y="6" width="304" height="13" rx="6" fill="#0b0c10"/>' + [0, 1, 2, 3].map((i) => `<circle cx="${20 + i * 10}" cy="12.5" r="3" fill="${i ? '#555a66' : 'var(--acento-claro)'}"/>`).join('') + '<rect x="270" y="10.5" width="32" height="4" rx="2" fill="#fff"/>' +
    '<rect x="9" y="26" width="148" height="165" rx="8" fill="#0b0c10" stroke="var(--acento-claro)" stroke-width="2"/>' + lineas(20, 40, 8, 120, 'var(--acento-claro)') + lineas(20, 118, 6, 90, '#555a66') +
    '<rect x="164" y="26" width="147" height="79" rx="8" fill="#0b0c10" stroke="#343842" stroke-width="2"/>' + lineas(176, 40, 6, 120, '#b3b8c4') +
    '<rect x="164" y="112" width="70" height="79" rx="8" fill="#17191f" stroke="#343842" stroke-width="2"/><path d="M174 178 V160 M184 178 V146 M194 178 V154 M204 178 V136 M214 178 V150 M224 178 V130" stroke="#ffb627" stroke-width="5"/>' +
    '<rect x="241" y="112" width="70" height="79" rx="8" fill="#17191f" stroke="#343842" stroke-width="2"/><circle cx="276" cy="151" r="20" fill="none" stroke="var(--acento-claro)" stroke-width="7" stroke-dasharray="84 42"/>',
  i3: '<rect width="320" height="200" fill="#0b0c10"/>' +
    '<rect x="1" y="1" width="159" height="184" fill="#101217" stroke="var(--acento)" stroke-width="2"/>' + lineas(10, 14, 8, 130, 'var(--acento-claro)') + lineas(10, 92, 8, 110, '#b3b8c4') +
    '<rect x="162" y="1" width="157" height="91" fill="#101217" stroke="#343842" stroke-width="2"/>' + lineas(172, 14, 8, 130, '#b3b8c4') +
    '<rect x="162" y="94" width="157" height="91" fill="#101217" stroke="#343842" stroke-width="2"/>' + lineas(172, 107, 8, 120, '#555a66') +
    '<rect y="187" width="320" height="13" fill="#17191f"/>' + iconos(2, 188.5, 4, 13, 10, '#343842', 0) + '<rect x="236" y="192" width="80" height="4" fill="#fff"/>',
  windows: '<rect width="320" height="200" fill="#dff3ff"/><path d="M0 200 V120 C70 60 120 170 190 96 S290 60 320 84 V200Z" fill="#8fcdf5"/><path d="M0 200 V160 C80 110 150 200 230 140 S300 120 320 130 V200Z" fill="#4a9fe0"/>' +
    ventana(74, 26, 172, 116, 6, '#eef4f8', '#ffffff') + '<path d="M232 30 l6 6 m0 -6 l-6 6" stroke="#555a66" stroke-width="1.6"/><rect x="74" y="40" width="44" height="102" fill="#f2f6f9"/>' + lineas(82, 50, 7, 30, '#b9c9d6') + iconos(130, 52, 4, 28, 20, '#c5dcee').replace('var(--acento)', '#4a9fe0') + iconos(130, 86, 4, 28, 20, '#c5dcee').replace('var(--acento)', '#c5dcee') +
    '<rect y="180" width="320" height="20" fill="#f4f8fb"/>' + iconos(110, 184, 6, 17, 12, '#9db4c6').replace('var(--acento)', '#4a9fe0') + '<rect x="288" y="185" width="24" height="3" fill="#555a66"/><rect x="292" y="191" width="20" height="3" fill="#9db4c6"/>',
};
