/* Laboratuvar cihazlarının ayrıntılı 3B modelleri (three.js ile yordamsal geometri).
   Bilerek klasik betik: sayfa file:// ile açıldığında da yüklensin.
   Kullanım: const kur = window.MODEL_KUR(THREE, { gizli: ["K01"] });
   Yerel eksenler: ön yüz +z yönüne bakar, genişlik x, derinlik z, zemin y = 0.
   Ölçüler fotoğraflardan tahmindir. */
window.MODEL_KUR = function (THREE, ayar = {}) {
  const gizli = new Set(ayar.gizli || []);

  // ---------- Yardımcılar ----------
  const onbellek = new Map();
  function M(renk, ek = {}) {
    if (renk && renk.isMaterial) return renk;
    const anahtar = ek.map ? null : renk + JSON.stringify(ek);
    if (anahtar && onbellek.has(anahtar)) return onbellek.get(anahtar);
    const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.75, ...ek });
    if (anahtar) onbellek.set(anahtar, m);
    return m;
  }
  const METAL = (renk = "#b9bdc0") => M(renk, { metalness: 0.6, roughness: 0.32 });
  const PARLAK = renk => M(renk, { roughness: 0.25, metalness: 0.1 });
  function ekle(g, geo, renk, x, y, z, ek) { const m = new THREE.Mesh(geo, M(renk, ek)); m.position.set(x, y, z); g.add(m); return m; }
  // y: alt yüz yüksekliği
  const kutu = (g, w, h, d, renk, x = 0, y = 0, z = 0, ek) => ekle(g, new THREE.BoxGeometry(w, h, d), renk, x, y + h / 2, z, ek);
  const sil = (g, r, h, renk, x = 0, y = 0, z = 0, ek, seg = 28, r2 = r) =>
    ekle(g, new THREE.CylinderGeometry(r2, r, h, seg), renk, x, y + h / 2, z, ek);
  // yatay silindir; (x, y, z) merkez
  function silY(g, r, uz, renk, x, y, z, eksen = "x", ek, seg = 24) {
    const m = ekle(g, new THREE.CylinderGeometry(r, r, uz, seg), renk, x, y, z, ek);
    if (eksen === "x") m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2;
    return m;
  }
  // +z yönüne bakan düzlem; (x, y, z) merkez
  const yuz = (g, w, h, renk, x, y, z, ek) => ekle(g, new THREE.PlaneGeometry(w, h), renk, x, y, z, ek);
  function doku(ciz, gw = 256, gh = 64) {
    const c = document.createElement("canvas"); c.width = gw; c.height = gh;
    ciz(c.getContext("2d"), gw, gh);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function yaziDoku(metin, { bg = "#4a3a2e", fg = "#f3efe6", font = "bold 30px Segoe UI, sans-serif", gw = 256, gh = 64 } = {}) {
    return doku((x, w, h) => {
      x.fillStyle = bg; x.fillRect(0, 0, w, h);
      x.fillStyle = fg; x.font = font; x.textAlign = "center"; x.textBaseline = "middle";
      const s = String(metin).split("\n");
      s.forEach((t, i) => x.fillText(t, w / 2, h * (i + 0.5) / s.length));
    }, gw, gh);
  }
  const levha = (g, w, h, t, x, y, z, ek = {}) => yuz(g, w, h, "#ffffff", x, y, z, { map: t, roughness: 0.6, ...ek });
  function alt(g, no) { const a = new THREE.Group(); a.userData.altNo = no; g.add(a); return a; }
  let tohum = 11;
  const rast = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

  function radyasyonDoku(metin = "DİKKAT!\nRADYOAKTİF MADDE") {
    return doku((x, w, h) => {
      x.fillStyle = "#f6d200"; x.fillRect(0, 0, w, h);
      const cx = metin ? h * 0.5 : w / 2, cy = h / 2, R = h * 0.36;
      x.fillStyle = "#111";
      for (let i = 0; i < 3; i++) {
        const a0 = Math.PI / 2 + i * 2 * Math.PI / 3 - Math.PI / 6;
        x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a0, a0 + Math.PI / 3); x.closePath(); x.fill();
      }
      x.fillStyle = "#f6d200"; x.beginPath(); x.arc(cx, cy, R * 0.3, 0, 7); x.fill();
      x.fillStyle = "#111"; x.beginPath(); x.arc(cx, cy, R * 0.2, 0, 7); x.fill();
      if (metin) {
        const s = metin.split("\n");
        x.font = "bold 30px Segoe UI, sans-serif"; x.textBaseline = "middle"; x.fillText(s[0], h * 0.98, h * 0.36);
        x.font = "bold 19px Segoe UI, sans-serif"; x.fillText(s[1] || "", h * 0.98, h * 0.68);
      }
    }, metin ? 320 : 128, 128);
  }
  const ORTEC_KAHVE = "#5a4636", ORTEC_BEJ = "#d8d3bd";
  const ortecBant = yaziDoku("ORTEC®   ORTEC®   ORTEC®", { bg: ORTEC_BEJ, fg: "#4a3a2e", font: "bold 34px Arial, sans-serif", gw: 1024, gh: 64 });

  // Ön yüze bakan ekran (monitör)
  function monitor(g, w, h, x, y, z, acik = false) {
    const m = new THREE.Group(); m.position.set(x, y, z); g.add(m);
    kutu(m, 0.2, 0.012, 0.16, "#1b1d20", 0, 0, 0);
    kutu(m, 0.04, 0.1, 0.03, "#1b1d20", 0, 0.01, -0.02);
    kutu(m, w, h, 0.035, "#141619", 0, 0.08, 0);
    yuz(m, w - 0.025, h - 0.025, acik ? "#1d3a6b" : "#0b0d10", 0, 0.08 + h / 2, 0.0185, { roughness: 0.2, emissive: acik ? "#163a6e" : "#000000", emissiveIntensity: acik ? 0.5 : 0 });
    return m;
  }
  const klavye = (g, x, y, z, w = 0.44) => { kutu(g, w, 0.022, 0.15, "#1c1e21", x, y, z); kutu(g, w - 0.03, 0.006, 0.12, "#2b2e33", x, y + 0.022, z + 0.005); };
  const fare = (g, x, y, z) => { const m = ekle(g, new THREE.SphereGeometry(0.03, 16, 8), "#1c1e21", x, y + 0.012, z); m.scale.set(0.9, 0.45, 1.5); };
  function kasa(g, x, y, z, { w = 0.18, h = 0.38, d = 0.4, on = "#2a2d31", yan = "#b8bcc0" } = {}) {
    kutu(g, w, h, d, yan, x, y, z, { metalness: 0.3, roughness: 0.5 });
    yuz(g, w - 0.01, h - 0.01, on, x, y + h / 2, z + d / 2 + 0.001, { roughness: 0.4 });
    kutu(g, w * 0.7, 0.03, 0.005, "#55595e", x, y + h * 0.78, z + d / 2 + 0.002);
    sil(g, 0.006, 0.004, "#2e8cff", x, y + h * 0.15, z + d / 2 + 0.003, { emissive: "#2e8cff", emissiveIntensity: 0.6 }).rotation.x = Math.PI / 2;
  }
  function laptop(g, x, y, z, aci = 1.85) {
    const l = new THREE.Group(); l.position.set(x, y, z); g.add(l);
    kutu(l, 0.36, 0.02, 0.25, "#1f2125", 0, 0, 0);
    kutu(l, 0.32, 0.003, 0.12, "#2c3036", 0, 0.02, -0.02);
    const kapak = new THREE.Group(); kapak.position.set(0, 0.02, -0.125); kapak.rotation.x = -(aci - Math.PI / 2); l.add(kapak);
    kutu(kapak, 0.36, 0.24, 0.012, "#1f2125", 0, 0, 0);
    yuz(kapak, 0.33, 0.2, "#3b6fa8", 0, 0.125, 0.0065, { emissive: "#24527f", emissiveIntensity: 0.5, roughness: 0.2 });
  }

  // Masa ayakları: dört köşe dikme
  function bacaklar(g, w, d, h, renk = "#7b7f84", k = 0.035, ic = 0.03) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
      kutu(g, k, h, k, renk, sx * (w / 2 - ic), 0, sz * (d / 2 - ic), { metalness: 0.4, roughness: 0.55 });
  }
  // Beyaz kapak, gri kenarlı laboratuvar dolabı kapağı
  function dolapKapagi(g, w, h, x, y, z) {
    kutu(g, w, h, 0.016, "#eceeef", x, y, z);
    kutu(g, 0.02, h, 0.02, "#9aa3ad", x - w / 2 + 0.01, y, z + 0.002);
    kutu(g, 0.02, h, 0.02, "#9aa3ad", x + w / 2 - 0.01, y, z + 0.002);
    silY(g, 0.009, 0.025, "#8d949b", x + w / 2 - 0.05, y + h * 0.8, z + 0.02, "z");
  }

  const B = {};

  // ---------- M01 Ahşap kitaplık (f15): alt dolap, üstte açık raflar ----------
  B.M01 = ({ G, D, H }) => {
    const g = new THREE.Group(), ah = "#b8864b", koyu = "#a8773f";
    const altH = 0.8, ustD = 0.38, uz = -D / 2 + ustD / 2;
    const dolap = gizli.has("K01") ? g : alt(g, "K01");
    kutu(dolap, G, altH, D, ah, 0, 0, 0);
    kutu(dolap, G / 2 - 0.012, altH - 0.09, 0.018, koyu, -G / 4, 0.05, D / 2 + 0.009);
    kutu(dolap, G / 2 - 0.012, altH - 0.09, 0.018, koyu, G / 4, 0.05, D / 2 + 0.009);
    silY(dolap, 0.012, 0.02, "#c9c9c9", -0.03, 0.62, D / 2 + 0.025, "z", { metalness: 0.7, roughness: 0.3 });
    if (!gizli.has("K01")) levha(dolap, 0.2, 0.08, radyasyonDoku(), G / 4, 0.48, D / 2 + 0.02);
    kutu(g, 0.022, H - altH, ustD, ah, -G / 2 + 0.011, altH, uz);
    kutu(g, 0.022, H - altH, ustD, ah, G / 2 - 0.011, altH, uz);
    kutu(g, G, 0.022, ustD, ah, 0, H - 0.022, uz);
    kutu(g, G - 0.04, H - altH, 0.012, koyu, 0, altH, -D / 2 + 0.006);
    for (const y of [1.17, 1.52, 1.87]) kutu(g, G - 0.044, 0.02, ustD - 0.012, ah, 0, y, uz + 0.006);
    // Y05 kitaplar (üst iki raf)
    const kit = alt(g, "Y05");
    const renkler = ["#2a4b8d", "#f1f1ee", "#7d2f2f", "#3b3f44", "#c9c3ad", "#1e3a6e", "#5d7a9c", "#e7e1cf"];
    for (let x = -G / 2 + 0.04; x < -0.02;) {
      const w = 0.025 + rast() * 0.035, h = 0.2 + rast() * 0.09;
      kutu(kit, w, h, 0.18 + rast() * 0.06, renkler[Math.floor(rast() * renkler.length)], x + w / 2, 1.89, uz + 0.02);
      x += w + 0.003;
    }
    for (let x = -G / 2 + 0.04; x < -0.18;) {
      const w = 0.035 + rast() * 0.02, h = 0.24 + rast() * 0.06;
      kutu(kit, w, h, 0.2, rast() < 0.7 ? "#1f3f8f" : "#e9e7e0", x + w / 2, 1.54, uz + 0.02);
      x += w + 0.003;
    }
    // L04 ağ anahtarları
    const sw = alt(g, "L04");
    kutu(sw, 0.44, 0.045, 0.22, "#e9eaec", 0.27, 1.89, uz + 0.04);
    kutu(sw, 0.4, 0.045, 0.2, "#d6dade", 0.25, 1.935, uz + 0.03);
    for (const [y, z] of [[1.9125, uz + 0.151], [1.9575, uz + 0.131]])
      for (let i = 0; i < 12; i++) yuz(sw, 0.014, 0.012, "#3b414a", 0.12 + i * 0.022, y, z);
    // L03 yedek NIM modülleri: rafta yatık yığın, dolap üstünde dik dizi
    const nim = alt(g, "L03");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - (i === 2 ? 1 : 0); j++) {
      const x = -G / 2 + 0.16 + i * 0.235;
      kutu(nim, 0.22, 0.042, 0.26, METAL("#c9ccce"), x, 1.19 + j * 0.044, uz + 0.04);
      for (let k = 0; k < 3; k++) silY(nim, 0.009, 0.02, "#1d1f22", x - 0.07 + k * 0.07, 1.211 + j * 0.044, uz + 0.18, "z");
    }
    for (let i = 0; i < 5; i++) {
      const x = -G / 2 + 0.07 + i * 0.04;
      kutu(nim, 0.035, 0.22, 0.25, METAL("#cdd0d2"), x, altH, uz + 0.02);
      for (const y of [0.88, 0.95]) silY(nim, 0.008, 0.02, "#1d1f22", x, y, uz + 0.155, "z");
    }
    kutu(nim, 0.11, 0.13, 0.16, METAL("#aeb2b6"), -G / 2 + 0.33, altH, uz + 0.02);
    // spray ve eldiven
    sil(g, 0.025, 0.15, "#6b3b8a", G / 2 - 0.2, altH, uz + 0.06);
    kutu(g, 0.16, 0.03, 0.1, "#e1c23a", G / 2 - 0.42, altH, uz + 0.05);
    // L05 masa telefonu
    const tel = alt(g, "L05");
    kutu(tel, 0.2, 0.05, 0.17, "#e8e3d4", 0.4, 1.19, uz + 0.06);
    kutu(tel, 0.05, 0.035, 0.19, "#e8e3d4", 0.31, 1.24, uz + 0.06);
    return g;
  };

  // ---------- M02 Bilgisayar tezgâhı (f13) + B01 ----------
  B.M02 = ({ G, D, H }) => {
    const g = new THREE.Group();
    kutu(g, G, 0.03, D, "#f0f0ee", 0, H - 0.03, 0);
    bacaklar(g, G, D, H - 0.03, "#80868d");
    kutu(g, G - 0.08, 0.62, D - 0.16, "#e3e5e7", 0, 0.2, -0.05);
    dolapKapagi(g, G / 2 - 0.06, 0.6, -G / 4 + 0.01, 0.21, D / 2 - 0.12);
    dolapKapagi(g, G / 2 - 0.06, 0.6, G / 4 - 0.01, 0.21, D / 2 - 0.12);
    const pc = alt(g, "B01");
    monitor(pc, 0.44, 0.28, -0.08, H, -0.15, true);
    kasa(pc, 0.38, H, -0.08, { on: "#24272b" });
    klavye(pc, -0.08, H, 0.1);
    fare(pc, 0.22, H, 0.12);
    kutu(g, 0.24, 0.02, 0.17, "#d9c7b4", -0.42, H, 0.05);
    return g;
  };

  // ---------- M03 Uzun tezgâh (f14, f07): dolaplar, açık bölme, evye, arka pano ve raf ----------
  B.M03 = ({ G, D, H, s }) => {
    const g = new THREE.Group();
    kutu(g, G, 0.035, D, "#f0f0ee", 0, H - 0.035, 0.01);
    kutu(g, G, 0.55, 0.02, "#8f9aab", 0, H, -D / 2 + 0.01);
    kutu(g, G, 0.02, 0.18, "#eeeeec", 0, H + 0.43, -D / 2 + 0.1);
    // modüller: [genişlik, tür]
    const moduller = [[1.15, "dolap"], [0.9, "acik"], [1.5, "evye"]];
    const top = moduller.reduce((a, m) => a + m[0], 0), olc = G / top;
    let x0 = -G / 2;
    for (const [mw0, tur] of moduller) {
      const mw = mw0 * olc;
      for (const xx of [x0 + 0.03, x0 + mw - 0.03]) for (const zz of [-D / 2 + 0.06, D / 2 - 0.06])
        kutu(g, 0.04, H - 0.035, 0.04, "#7f858b", xx, 0, zz, { metalness: 0.4, roughness: 0.55 });
      if (tur === "acik") {
        kutu(g, mw, 0.03, 0.03, "#7f858b", x0 + mw / 2, 0.12, D / 2 - 0.06);
      } else {
        const kapakSay = tur === "evye" ? 3 : 2;
        kutu(g, mw - 0.1, 0.66, D - 0.2, "#e3e5e7", x0 + mw / 2, 0.17, -0.06);
        const kw = (mw - 0.1) / kapakSay;
        for (let i = 0; i < kapakSay; i++) dolapKapagi(g, kw - 0.01, 0.64, x0 + 0.05 + kw * (i + 0.5), 0.18, D / 2 - 0.15);
      }
      x0 += mw;
    }
    // evye ve batarya
    const ex = (s.evye_x ?? s.x + G / 3) - s.x;
    kutu(g, 0.52, 0.004, 0.4, METAL("#aeb4b9"), ex, H, 0.02);
    kutu(g, 0.44, 0.003, 0.32, "#6f767c", ex, H + 0.002, 0.03, { metalness: 0.5, roughness: 0.4 });
    sil(g, 0.018, 0.12, METAL("#c4c9cd"), ex, H, -D / 2 + 0.12);
    silY(g, 0.012, 0.16, METAL("#c4c9cd"), ex, H + 0.12, -D / 2 + 0.2, "z");
    // Y04 numune kapları ve kutular
    const kap = alt(g, "Y04");
    for (let i = 0; i < 8; i++) {
      const x = -G / 2 + 0.12 + i * 0.09;
      sil(kap, 0.035, 0.075, M("#eef2f4", { transparent: true, opacity: 0.8, roughness: 0.2 }), x, H + 0.45, -D / 2 + 0.1);
      sil(kap, 0.037, 0.02, i < 3 ? "#e8792b" : "#f2f2ee", x, H + 0.525, -D / 2 + 0.1);
    }
    kutu(kap, 0.4, 0.1, 0.3, "#e9805f", -G / 2 + 0.3, H, 0.08);
    kutu(kap, 0.08, 0.12, 0.08, "#3b4f6b", -G / 2 + 1.2, H + 0.45, -D / 2 + 0.1);
    laptop(g, -G / 2 + 1.55, H, 0.05);
    // K03 uyarı etiketi (tezgâh kenarı)
    levha(alt(g, "K03"), 0.18, 0.06, radyasyonDoku("DİKKAT!\nRADYOAKTİF ALAN"), -G / 2 + 0.55, H - 0.018, D / 2 + 0.012);
    return g;
  };

  // ---------- M04 Çalışma masası 24 (f16): monitörler, dizüstü, osiloskop, multimetre ----------
  B.M04 = ({ G, D, H }) => {
    const g = new THREE.Group(), ah = "#d9c9ad";
    kutu(g, G, 0.03, D, ah, 0, H - 0.03, 0);
    kutu(g, 0.025, H - 0.03, D - 0.04, "#cdbd9f", -G / 2 + 0.03, 0, 0);
    kutu(g, 0.025, H - 0.03, D - 0.04, "#cdbd9f", G / 2 - 0.03, 0, 0);
    kutu(g, G - 0.08, 0.38, 0.02, "#cdbd9f", 0, 0.3, -D / 2 + 0.06);
    levha(g, 0.07, 0.03, yaziDoku("24", { bg: "#f4f1ea", fg: "#222", font: "bold 40px Segoe UI" }), G / 2 - 0.12, H - 0.015, D / 2 + 0.002);
    const pc = alt(g, "B03");
    monitor(pc, 0.5, 0.3, -0.38, H, -0.25);
    monitor(pc, 0.4, 0.27, 0.0, H, -0.27);
    klavye(pc, -0.35, H, 0.0);
    laptop(pc, 0.02, H, 0.05);
    kutu(pc, 0.18, 0.1, 0.12, "#1a1c1f", -0.55, H, 0.1);
    kasa(pc, -G / 2 + 0.2, 0, -0.1, { w: 0.17, h: 0.36, d: 0.38, on: "#1a1c1f", yan: "#2a2d31" });
    const osk = alt(g, "L01");
    kutu(osk, 0.32, 0.15, 0.14, "#ddd8c8", 0.4, H, -0.27);
    yuz(osk, 0.1, 0.08, "#1b2733", 0.31, H + 0.085, -0.199, { emissive: "#0f2b3f", emissiveIntensity: 0.4 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) silY(osk, 0.009, 0.015, "#3a3d42", 0.4 + i * 0.035, H + 0.055 + j * 0.05, -0.195, "z");
    const mm = alt(g, "L02");
    kutu(mm, 0.09, 0.035, 0.18, "#f2c81a", 0.45, H, 0.12);
    yuz(mm, 0.06, 0.035, "#9fb3a0", 0.45, H + 0.036, 0.1).rotation.x = -Math.PI / 2;
    return g;
  };

  // ---------- M05 Ahşap bilgisayar masası, PC 21 (f27) ----------
  B.M05 = ({ G, D, H }) => {
    const g = new THREE.Group(), ah = "#8a4a2c";
    kutu(g, G, 0.03, D, ah, 0, H - 0.03, 0);
    kutu(g, 0.022, H - 0.03, D, ah, -G / 2 + 0.011, 0, 0);
    kutu(g, 0.022, H - 0.03, D, ah, G / 2 - 0.011, 0, 0);
    kutu(g, 0.02, H - 0.03, D, ah, G / 2 - 0.25, 0, 0);
    kutu(g, 0.23, 0.02, D, ah, G / 2 - 0.13, 0.05, 0);
    kutu(g, 0.22, H - 0.03, 0.02, "#7a4026", G / 2 - 0.13, 0, -D / 2 + 0.01);
    levha(g, 0.06, 0.03, yaziDoku("21", { bg: "#f4f1ea", fg: "#222", font: "bold 40px Segoe UI" }), G / 2 - 0.13, 0.5, 0.15);
    const pc = alt(g, "B02");
    kasa(pc, G / 2 - 0.13, 0.07, -0.02, { w: 0.17, h: 0.36, d: 0.38 });
    monitor(pc, 0.46, 0.3, -0.08, H, -0.16);
    klavye(pc, -0.1, H, 0.08);
    fare(pc, 0.22, H, 0.1);
    return g;
  };

  // ---------- M06 Kurşun kale masası (f26, f32) ----------
  B.M06 = ({ G, D, H }) => {
    const g = new THREE.Group(), ah = "#e7e2d8";
    kutu(g, G, 0.03, D, ah, 0, H - 0.03, 0);
    kutu(g, G - 0.02, H - 0.03, 0.025, "#ddd7cb", 0, 0, -D / 2 + 0.02);
    kutu(g, G - 0.02, H - 0.03, 0.025, "#ddd7cb", 0, 0, D / 2 - 0.02);
    kutu(g, 0.02, 0.15, D - 0.06, "#ddd7cb", 0, H - 0.18, 0);
    levha(g, 0.05, 0.03, yaziDoku("5", { bg: "#f4f1ea", fg: "#222", font: "bold 40px Segoe UI" }), 0, 0.45, D / 2 - 0.005);
    return g;
  };

  // ---------- D07 Kurşun tuğla kalesi + D06 NaI dedektörü + D05 CryoSecure (f26, f29, f35, f25) ----------
  B.D07 = ({ G, D, H, y }) => {
    const g = new THREE.Group(), pb = M("#5d6166", { roughness: 0.55, metalness: 0.25 });
    // tuğlalar 0,2 × 0,05 × 0,1 m; ön (−x) tarafta dedektör için ağız
    const tw = 0.2, th = 0.05, td = 0.1;
    for (let kat = 0; kat < 4; kat++) {
      const yy = y + kat * th;
      for (let j = 0; j < Math.round(D / td); j++) {
        const z = -D / 2 + td * (j + 0.5);
        const ortada = Math.abs(z) < 0.08 && kat >= 1 && kat <= 2;
        kutu(g, tw - 0.004, th - 0.003, td - 0.004, pb, G / 2 - tw / 2, yy, z);
        if (!ortada) kutu(g, tw - 0.004, th - 0.003, td - 0.004, pb, -G / 2 + tw / 2, yy, z);
      }
    }
    kutu(g, G, th - 0.003, D, pb, 0, y + 4 * th, 0);
    for (const z of [-0.12, 0.12]) {
      const kulp = ekle(g, new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), "#2b2d30", 0, y + 5 * th, z);
      kulp.rotation.y = Math.PI / 2;
    }
    // D06 NaI: kristal + PMT + ScintiPack 296 tabanı, alüminyum profil tutucuda
    const nai = alt(g, "D06");
    const ny = y + 0.1;
    silY(nai, 0.042, 0.07, METAL("#c8ccd0"), -G / 2 - 0.035, ny, 0, "x");
    silY(nai, 0.034, 0.16, "#7a6a55", -G / 2 - 0.15, ny, 0, "x", { roughness: 0.6 });
    silY(nai, 0.03, 0.1, "#857153", -G / 2 - 0.28, ny, 0, "x");
    silY(nai, 0.006, 0.03, METAL(), -G / 2 - 0.345, ny, 0, "x");
    kutu(nai, 0.04, ny - 0.02, 0.04, METAL("#b7bcc0"), -G / 2 - 0.2, 0, 0);
    kutu(nai, 0.5, 0.03, 0.04, METAL("#b7bcc0"), -G / 2 - 0.2, 0, 0);
    kutu(nai, 0.06, 0.05, 0.06, METAL("#a7acb1"), -G / 2 - 0.2, ny - 0.05, 0);
    // D05 CryoSecure kompresör güç denetleyicisi (masada)
    const cs = alt(g, "D05");
    kutu(cs, 0.24, 0.08, 0.2, "#e4e0d4", 0, y, -D / 2 - 0.22);
    levha(cs, 0.2, 0.05, yaziDoku("ORTEC\nCryoSecure", { bg: "#e4e0d4", fg: "#333", font: "bold 22px Segoe UI" }), 0, y + 0.04, -D / 2 - 0.22 + 0.101);
    return g;
  };

  // ---------- D03 Düşük fonlu kurşun zırh, Vommak (f24, f26, f28, f32) + D01 HPGe ----------
  B.D03 = ({ G, D, H }) => {
    const g = new THREE.Group(), gri = "#d4d7d3", acik = "#e2e4e1";
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      kutu(g, 0.1, 0.55, 0.1, acik, sx * (G / 2 - 0.12), 0, sz * (D / 2 - 0.1));
      sil(g, 0.06, 0.02, METAL("#9da3a8"), sx * (G / 2 - 0.12), 0, sz * (D / 2 - 0.1));
    }
    kutu(g, G - 0.05, 0.16, D - 0.02, acik, 0, 0.55, 0);
    kutu(g, G - 0.12, 0.47, D - 0.08, gri, 0, 0.71, 0);
    kutu(g, G, 0.025, D, METAL("#c3c7c9"), 0, 1.18, 0);
    // raylar ve uç tamponları
    for (const sz of [-1, 1]) {
      silY(g, 0.012, G + 0.28, METAL("#a9aeb2"), 0, 1.235, sz * (D / 2 - 0.04), "x");
      for (const sx of [-1, 1]) {
        kutu(g, 0.03, 0.12, 0.05, "#f2f2f0", sx * (G / 2 + 0.12), 1.16, sz * (D / 2 - 0.04));
        ekle(g, new THREE.SphereGeometry(0.03, 12, 8), "#1d1f22", sx * (G / 2 + 0.15), 1.25, sz * (D / 2 - 0.04)).scale.set(1.3, 1, 1);
      }
    }
    // sürgülü kapak (pencere = +x tarafı), tekerlekli
    const kx = G * 0.2;
    kutu(g, G * 0.55, 0.13, D * 0.82, "#d9dbd8", kx, 1.205, 0);
    kutu(g, G * 0.55, 0.012, D * 0.82, METAL("#c9cccd"), kx, 1.335, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      silY(g, 0.035, 0.03, "#5b5f63", kx + sx * G * 0.22, 1.235, sz * (D / 2 - 0.04), "z");
    kutu(g, 0.03, 0.06, 0.2, "#f2f2f0", kx + G * 0.275 + 0.015, 1.25, 0);
    // açık ağız (dewar = −x tarafı): beyaz çerçeve, bakır iç yüzey
    const ax = -G / 2 + 0.42;
    kutu(g, 0.6, 0.02, 0.6, "#f4f4f1", ax, 1.205, 0);
    kutu(g, 0.42, 0.012, 0.42, M("#b06d3b", { metalness: 0.5, roughness: 0.45 }), ax, 1.213, 0);
    const hp = alt(g, "D01");
    sil(hp, 0.045, 0.045, METAL("#c9cdd1"), ax - 0.08, 1.225, 0.04);
    sil(hp, 0.046, 0.01, "#f6f6f4", ax - 0.08, 1.27, 0.04);
    // soğuk parmak: ağzın altından aşağı inen paslanmaz boru
    sil(g, 0.035, 0.35, METAL("#c4c8cb"), ax, 0.2, 0);
    // uç tutamağı
    const tut = ekle(g, new THREE.TorusGeometry(0.09, 0.012, 8, 20, Math.PI), "#f2f2f0", -G / 2 - 0.02, 1.0, 0);
    tut.rotation.set(0, Math.PI / 2, -Math.PI / 2);
    levha(g, 0.2, 0.06, yaziDoku("vommak", { bg: "#c7cacc", fg: "#111", font: "italic bold 34px Arial" }), 0.25, 0.63, D / 2 + 0.002);
    return g;
  };

  // ---------- D02 Büyük sıvı azot dewar'ı (f24, f33) ----------
  B.D02 = ({ s }) => {
    const g = new THREE.Group(), r = s.r, h = s.h;
    sil(g, r * 0.97, 0.04, "#bdb7a1", 0, 0, 0);
    sil(g, r, h - 0.04, ORTEC_BEJ, 0, 0.04, 0, { roughness: 0.5 });
    const kub = ekle(g, new THREE.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), ORTEC_BEJ, 0, h, 0, { roughness: 0.5 });
    kub.scale.y = 0.38;
    sil(g, 0.07, 0.06, METAL("#c9ccce"), 0, h + r * 0.36, 0);
    sil(g, 0.08, 0.035, "#d0cbb6", 0, h + r * 0.36 + 0.06, 0);
    const bant = ekle(g, new THREE.CylinderGeometry(r + 0.003, r + 0.003, 0.09, 48, 1, true), "#ffffff", 0, h * 0.74, 0, { map: ortecBant, roughness: 0.5 });
    bant.rotation.y = 0.4;
    ekle(g, new THREE.CylinderGeometry(r + 0.004, r + 0.004, 0.012, 48, 1, true), ORTEC_KAHVE, 0, h * 0.74 + 0.05, 0);
    ekle(g, new THREE.CylinderGeometry(r + 0.004, r + 0.004, 0.012, 48, 1, true), ORTEC_KAHVE, 0, h * 0.74 - 0.05, 0);
    for (const sx of [-1, 1]) {
      const k = ekle(g, new THREE.TorusGeometry(0.075, 0.014, 10, 20, Math.PI), "#c8c2aa", sx * r * 0.62, h + 0.05, 0);
      k.rotation.y = Math.PI / 2;
    }
    const et = levha(g, 0.12, 0.04, yaziDoku("−2?00 V", { bg: "#f4f4f0", fg: "#222", font: "bold 30px Segoe UI" }), 0, h * 0.88, r + 0.004);
    et.rotation.y = 0;
    return g;
  };

  // ---------- E09 Beyaz tekerlekli raf (f30) ----------
  B.E09 = ({ G, D, H }) => {
    const g = new THREE.Group(), b = "#f5f5f3", k = 0.03;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * (G / 2 - k / 2), z = sz * (D / 2 - k / 2);
      kutu(g, k, H - 0.08, k, b, x, 0.08, z);
      kutu(g, 0.02, 0.04, 0.05, "#9aa0a6", x, 0.045, z);
      silY(g, 0.035, 0.025, "#3b3e42", x, 0.035, z, "x");
    }
    for (const y of [0.1, 0.6, 1.05, H - k]) {
      for (const sz of [-1, 1]) kutu(g, G, k, k, b, 0, y, sz * (D / 2 - k / 2));
      for (const sx of [-1, 1]) kutu(g, k, k, D, b, sx * (G / 2 - k / 2), y, 0);
    }
    for (const y of [0.6, 1.05]) kutu(g, G - 0.04, 0.008, D - 0.04, "#ececea", 0, y + k - 0.008, 0);
    for (const sx of [-1, 1]) kutu(g, k * 0.8, k * 0.8, D, b, sx * (G / 2 - k / 2), 0.35, 0);
    return g;
  };

  // NIM modülü ön paneli
  function nimModul(g, x, y, z, genislik, adi, dugme = 2, bnc = 2) {
    const w = 0.0343 * genislik - 0.002, h = 0.2;
    kutu(g, w, h, 0.012, "#4a3a2e", x, y, z);
    levha(g, w - 0.004, 0.03, yaziDoku("ORTEC\n" + adi, { bg: "#4a3a2e", fg: "#efe9dc", font: "bold 22px Arial", gw: 128, gh: 64 }), x, y + h - 0.025, z + 0.0065);
    for (let i = 0; i < dugme; i++) silY(g, 0.009, 0.018, "#16181b", x, y + h - 0.07 - i * 0.04, z + 0.015, "z");
    for (let i = 0; i < bnc; i++) silY(g, 0.005, 0.02, METAL("#cfd3d6"), x, y + 0.03 + i * 0.03, z + 0.016, "z");
  }
  // ---------- E01 ORTEC 4001C NIM bin + E02–E06 modüller (f30, f33) ----------
  B.E01 = ({ G, D, H, y }) => {
    const g = new THREE.Group(), yan = "#cbc4b2";
    for (const sx of [-1, 1]) {
      kutu(g, 0.018, H, D, yan, sx * (G / 2 - 0.009), y, 0);
      const kulp = ekle(g, new THREE.TorusGeometry(0.06, 0.006, 8, 16, Math.PI), METAL(), sx * (G / 2 - 0.03), y + H / 2, D / 2 + 0.01);
      kulp.rotation.z = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
    }
    kutu(g, G - 0.04, 0.01, D, METAL("#b8bbbd"), 0, y, 0);
    kutu(g, G - 0.04, 0.01, D, METAL("#b8bbbd"), 0, y + H - 0.01, 0);
    kutu(g, G - 0.04, H - 0.02, 0.01, "#5d6064", 0, y + 0.01, -D / 2 + 0.06);
    kutu(g, G - 0.06, 0.16, 0.22, METAL("#c9ccce"), 0, y + 0.03, -D / 2 - 0.08);
    const z = D / 2 - 0.01, x0 = -G / 2 + 0.02;
    const yer = (slot, gen) => x0 + 0.0343 * (slot + gen / 2);
    nimModul(alt(g, "E03"), yer(0, 2), y + 0.01, z, 2, "659", 1, 2);
    nimModul(alt(g, "E04"), yer(2, 1), y + 0.01, z, 1, "490B", 3, 2);
    nimModul(alt(g, "E05"), yer(5, 2), y + 0.01, z, 2, "927", 0, 3);
    nimModul(alt(g, "E06"), yer(8, 1), y + 0.01, z, 1, "480", 1, 2);
    nimModul(alt(g, "E02"), yer(10, 1), y + 0.01, z, 1, "4003", 0, 0);
    kutu(g, 0.032, 0.2, 0.012, "#4a3a2e", yer(11, 1) + 0.004, y + 0.01, z);
    levha(g, 0.03, 0.03, yaziDoku("4001C\nBIN", { bg: "#4a3a2e", fg: "#efe9dc", font: "bold 22px Arial", gw: 128, gh: 64 }), yer(11, 1) + 0.004, y + 0.185, z + 0.0065);
    sil(g, 0.006, 0.006, "#c0392b", yer(11, 1) + 0.004, y + 0.13, z + 0.008, { emissive: "#c0392b", emissiveIntensity: 0.6 }).rotation.x = Math.PI / 2;
    return g;
  };

  // ---------- E07 CAEN VME kasası + E08 V1725D (f30, f01) ----------
  B.E07 = ({ G, D, H, y }) => {
    const g = new THREE.Group(), al = METAL("#c4c8cb");
    for (const sx of [-1, 1]) {
      kutu(g, 0.02, H, D, al, sx * (G / 2 - 0.01), y, 0);
      kutu(g, 0.02, 0.32, 0.03, al, sx * (G / 2 + 0.005), y + 0.15, D / 2 - 0.01);
    }
    kutu(g, G, 0.012, D, al, 0, y + H - 0.012, 0);
    kutu(g, G - 0.04, 0.012, D, al, 0, y + 0.11, 0);
    // arka düzlem (yeşil PCB) ve konnektörler
    kutu(g, G - 0.04, H - 0.14, 0.01, "#2f5a3a", 0, y + 0.125, -D / 2 + 0.05);
    for (let i = 0; i < 21; i++) {
      const x = -G / 2 + 0.035 + i * 0.0205;
      kutu(g, 0.006, 0.13, 0.012, "#c9c2a8", x, y + 0.16, -D / 2 + 0.06);
      kutu(g, 0.006, 0.13, 0.012, "#c9c2a8", x, y + 0.33, -D / 2 + 0.06);
      kutu(g, 0.004, 0.01, D - 0.1, "#9aa0a6", x, y + H - 0.03, 0);
    }
    // ön alt panel: kırmızı CAEN güç/fan paneli
    kutu(g, G, 0.1, 0.02, "#b5262b", 0, y, D / 2 - 0.01);
    levha(g, 0.22, 0.04, yaziDoku("CAEN  Nuclear Physics", { bg: "#b5262b", fg: "#ffffff", font: "bold 26px Arial", gw: 512, gh: 64 }), -0.1, y + 0.05, D / 2 + 0.001);
    yuz(g, 0.1, 0.025, "#14181c", 0.1, y + 0.065, D / 2 + 0.001, { emissive: "#0c2230", emissiveIntensity: 0.4 });
    for (const x of [-0.12, 0.12]) yuz(g, 0.13, 0.03, "#e7e7e5", x, y + 0.025, D / 2 + 0.0012);
    // E08 V1725D kartı
    const kart = alt(g, "E08");
    const kx = -G / 2 + 0.035 + 7 * 0.0205;
    kutu(kart, 0.02, H - 0.14, 0.012, "#b5262b", kx, y + 0.125, D / 2 - 0.02);
    levha(kart, 0.018, 0.03, yaziDoku("CAEN", { bg: "#1d4fa0", fg: "#fff", font: "bold 30px Arial", gw: 128, gh: 64 }), kx, y + H - 0.04, D / 2 - 0.013);
    for (let i = 0; i < 4; i++) silY(kart, 0.004, 0.02, METAL("#d3d6d9"), kx, y + 0.3 - i * 0.03, D / 2 - 0.004, "z");
    silY(kart, 0.003, 0.4, "#e0782c", kx + 0.01, y + 0.2, D / 2 + 0.05, "x");
    return g;
  };

  // ---------- M07 Tekerlekli taşıma arabası (f12) ----------
  B.M07 = ({ G, D, H }) => {
    const g = new THREE.Group(), cel = M("#9aa0a6", { metalness: 0.4, roughness: 0.5 });
    kutu(g, G, 0.02, D, "#d2b48a", 0, H - 0.02, 0);
    kutu(g, G, 0.04, D, cel, 0, H - 0.06, 0);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * (G / 2 - 0.08), z = sz * (D / 2 - 0.08);
      kutu(g, 0.03, 0.18, 0.04, cel, x, 0.11, z);
      silY(g, 0.07, 0.035, "#4a4d52", x, 0.07, z, "x");
      silY(g, 0.035, 0.037, "#c9cdd1", x, 0.07, z, "x");
    }
    // sağ (+x) yanda dik tutma çerçevesi
    const tx = G / 2 - 0.02;
    for (const sz of [-1, 1]) kutu(g, 0.035, 0.62, 0.035, cel, tx, H, sz * (D / 2 - 0.02));
    kutu(g, 0.035, 0.035, D, cel, tx, H + 0.6, 0);
    return g;
  };

  // ---------- S01 Wallac Guardian 1414 sıvı sintilasyon sayacı (f08, f12) ----------
  B.S01 = ({ G, D, y }) => {
    const g = new THREE.Group(), krem = "#ece9df", mavi = "#2f4f9e";
    kutu(g, G - 0.06, 0.04, D - 0.04, mavi, 0, y, 0);
    kutu(g, G, 0.22, D, krem, 0, y + 0.04, 0);
    yuz(g, 0.1, 0.012, "#3a3c40", 0, y + 0.09, D / 2 + 0.001);
    yuz(g, 0.12, 0.045, "#f6f5f0", -G / 2 + 0.1, y + 0.21, D / 2 + 0.001);
    // siyah cam kapak ve yeşil çubuk
    kutu(g, G, 0.035, D * 0.62, M("#1a1d26", { roughness: 0.15, metalness: 0.3 }), 0, y + 0.26, D * 0.19);
    silY(g, 0.011, G + 0.06, "#2f8a5a", 0, y + 0.27, D / 2 + 0.02, "x");
    kutu(g, G - 0.02, 0.03, 0.06, mavi, 0, y + 0.26, -D / 2 + 0.17);
    // arka üst gövde: PerkinElmer / Guardian yazısı
    const uw = G * 0.55;
    kutu(g, uw, 0.2, 0.3, krem, 0, y + 0.29, -D / 2 + 0.15);
    const logo = doku((x, w, h) => {
      x.fillStyle = "#e3e1d8"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#ffffff"; x.beginPath(); x.arc(h * 0.55, h / 2, h * 0.42, 0, 7); x.fill();
      x.strokeStyle = "#2f8a5a"; x.lineWidth = 3; x.stroke();
      x.fillStyle = "#3a3fbf"; x.fillRect(h * 0.42, h * 0.25, h * 0.1, h * 0.3);
      x.fillStyle = "#111"; x.font = "bold 20px Arial"; x.fillText("PerkinElmer", h * 0.22, h * 0.72);
      x.fillStyle = "#2f8a5a"; x.font = "52px Arial"; x.fillText("Guardian", h * 1.2, h * 0.55);
      x.fillStyle = "#222"; x.font = "bold 15px Arial"; x.fillText("1414 LIQUID SCINTILLATION COUNTER", h * 1.2, h * 0.82);
    }, 512, 128);
    levha(g, uw - 0.03, (uw - 0.03) / 4, logo, 0, y + 0.4, -D / 2 + 0.301);
    kutu(g, uw, 0.03, 0.08, M("#9aa3b3", { transparent: true, opacity: 0.6, roughness: 0.2 }), 0, y + 0.49, -D / 2 + 0.12);
    levha(g, 0.06, 0.03, yaziDoku("19", { bg: "#f4f1ea", fg: "#222", font: "bold 40px Segoe UI" }), 0.25, y + 0.02, D / 2 + 0.002);
    return g;
  };

  // ---------- S02 Vommak PLC denetimli dolap (f11, f09, f10) ----------
  B.S02 = ({ G, D, H }) => {
    const g = new THREE.Group(), gri = "#e6e7e3";
    kutu(g, G, 0.88, D, gri, 0, 0.03, 0);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sil(g, 0.025, 0.03, "#3b3e42", sx * (G / 2 - 0.06), 0, sz * (D / 2 - 0.06));
    // sarı kumanda şeridi
    kutu(g, G, 0.09, 0.03, "#e3b21f", 0, 0.91, D / 2 - 0.0);
    yuz(g, 0.13, 0.04, "#1c2018", -G / 2 + 0.15, 0.955, D / 2 + 0.016);
    yuz(g, 0.08, 0.02, "#9fb38c", -G / 2 + 0.14, 0.958, D / 2 + 0.017, { emissive: "#5a6e4a", emissiveIntensity: 0.3 });
    silY(g, 0.012, 0.03, "#1d1f22", 0.05, 0.955, D / 2 + 0.03, "z");
    silY(g, 0.008, 0.035, "#c9cdd1", 0.14, 0.955, D / 2 + 0.03, "z");
    silY(g, 0.028, 0.03, "#c62828", G / 2 - 0.12, 0.955, D / 2 + 0.035, "z");
    kutu(g, G, H - 1.0, D, gri, 0, 1.0, 0);
    kutu(g, 0.16, 0.025, 0.03, "#1d1f22", 0, 1.13, D / 2 + 0.01);
    levha(g, 0.16, 0.04, yaziDoku("vommak", { bg: "#c7cacc", fg: "#111", font: "italic bold 34px Arial" }), 0.2, 1.24, D / 2 + 0.001);
    levha(g, 0.06, 0.04, yaziDoku("17", { bg: "#f4f1ea", fg: "#222", font: "bold 40px Segoe UI" }), 0.2, 1.3, D / 2 + 0.002);
    for (const x of [-0.25, 0, 0.25]) kutu(g, 0.08, 0.02, 0.05, "#1d1f22", x, H, D / 2 - 0.1);
    return g;
  };

  // ---------- Y01 Yağlı elektrikli radyatör (f11) ----------
  B.Y01 = ({ G, D, H }) => {
    const g = new THREE.Group(), k = "#efeadb";
    const n = 11, ad = (G - 0.1) / n;
    for (let i = 0; i < n; i++) {
      const x = -G / 2 + 0.1 + ad * (i + 0.5);
      kutu(g, ad * 0.55, H - 0.12, D * 0.7, k, x, 0.1, 0);
      ekle(g, new THREE.CylinderGeometry(ad * 0.28, ad * 0.28, D * 0.7, 12), k, x, H - 0.02, 0).rotation.x = Math.PI / 2;
    }
    kutu(g, 0.1, H - 0.1, D * 0.72, "#e4e0d2", -G / 2 + 0.05, 0.08, 0);
    kutu(g, 0.06, 0.12, 0.01, "#2a2c30", -G / 2 + 0.05, H - 0.2, D * 0.36);
    for (const sx of [-1, 1]) {
      kutu(g, 0.03, 0.03, D, "#d9d4c4", sx * (G / 2 - 0.12), 0.05, 0);
      for (const sz of [-1, 1]) silY(g, 0.03, 0.02, "#2a2c30", sx * (G / 2 - 0.12), 0.03, sz * (D / 2 - 0.03), "x");
    }
    return g;
  };

  // ---------- Y02 Duvar tipi klima ----------
  B.Y02 = ({ G, D, H, y }) => {
    const g = new THREE.Group();
    kutu(g, G, H, D, "#f7f7f5", 0, y, 0, { roughness: 0.4 });
    kutu(g, G - 0.06, 0.03, 0.01, "#b9bcbf", 0, y + 0.04, D / 2);
    yuz(g, 0.05, 0.015, "#2a2c30", G / 2 - 0.1, y + H - 0.08, D / 2 + 0.001);
    return g;
  };

  // ---------- D04 Kompresör ve yatay kriyostat (f32) ----------
  B.D04 = ({ G, D, H }) => {
    const g = new THREE.Group();
    kutu(g, G, H, D, "#e6e1d3", 0, 0, 0);
    for (let i = 0; i < 6; i++) yuz(g, G * 0.6, 0.012, "#8a8f94", 0, 0.1 + i * 0.04, D / 2 + 0.001);
    const kr = new THREE.Group(); g.add(kr);
    silY(kr, 0.05, 0.7, METAL("#cfd3d6"), -G / 2 - 0.4, H * 0.85, -0.05, "x");
    silY(kr, 0.065, 0.04, METAL("#b7bcc0"), -G / 2 - 0.05, H * 0.85, -0.05, "x");
    const yol = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-G / 2 - 0.03, H * 0.85, -0.05), new THREE.Vector3(-G / 2 + 0.05, H * 0.3, 0.15),
      new THREE.Vector3(0, 0.05, 0.3), new THREE.Vector3(0.05, 0.25, D / 2 + 0.02)]);
    ekle(g, new THREE.TubeGeometry(yol, 40, 0.028, 10), "#1c1d1f", 0, 0, 0, { roughness: 0.9 });
    return g;
  };

  // ---------- D08 Silindirik ORTEC kabı (f17) ----------
  B.D08 = ({ s }) => {
    const g = new THREE.Group(), r = s.r, h = s.h;
    sil(g, r * 1.45, 0.02, ORTEC_BEJ, 0, 0, 0);
    sil(g, r, h - 0.1, ORTEC_BEJ, 0, 0.02, 0, { roughness: 0.55 });
    sil(g, r * 1.02, 0.08, ORTEC_BEJ, 0, h - 0.08, 0, { roughness: 0.55 });
    ekle(g, new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.004, 32, 1, true), "#8b8670", 0, h - 0.082, 0);
    const bant = ekle(g, new THREE.CylinderGeometry(r + 0.002, r + 0.002, 0.06, 40, 1, true), "#ffffff", 0, h * 0.42, 0, { map: ortecBant });
    bant.rotation.y = -0.6;
    for (const dy of [-0.034, 0.034]) ekle(g, new THREE.CylinderGeometry(r + 0.003, r + 0.003, 0.01, 40, 1, true), ORTEC_KAHVE, 0, h * 0.42 + dy, 0);
    sil(g, 0.006, 0.04, METAL(), 0, h, 0);
    sil(g, 0.022, 0.025, "#1d1f22", 0, h + 0.03, 0, undefined, 8);
    for (const a of [0, Math.PI]) kutu(g, 0.03, 0.12, 0.04, ORTEC_BEJ, Math.cos(a) * (r + 0.015), h - 0.16, Math.sin(a) * (r + 0.015));
    return g;
  };

  // ---------- D09 Sıvı azot taşıma kabı TR… (f14) ----------
  B.D09 = ({ s }) => {
    const g = new THREE.Group(), r = s.r, h = s.h;
    sil(g, r * 0.95, 0.03, "#e7e7e4", 0, 0, 0);
    sil(g, r, h - 0.12, "#f4f4f2", 0, 0.03, 0, { roughness: 0.45 });
    const k = ekle(g, new THREE.SphereGeometry(r, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), "#f4f4f2", 0, h - 0.09, 0, { roughness: 0.45 });
    k.scale.y = 0.5;
    sil(g, 0.05, 0.06, "#e7e7e4", 0, h - 0.09 + r * 0.48, 0);
    sil(g, 0.06, 0.03, "#d5d5d2", 0, h - 0.03 + r * 0.48, 0);
    ekle(g, new THREE.CylinderGeometry(r + 0.002, r + 0.002, 0.05, 40, 1, true), "#ffffff", 0, h * 0.3, 0,
      { map: yaziDoku("TR2…      TR2…      TR2…", { bg: "#f4f4f2", fg: "#2550a8", font: "bold 34px Arial", gw: 1024, gh: 64 }) }).rotation.y = 0.8;
    return g;
  };

  // ---------- Sahnede ayrıca kullanılan parçalar ----------
  const P = {};
  P.ofisKoltugu = (renk = "#ece6d6") => {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const a = i * 2 * Math.PI / 5, kol = new THREE.Group(); kol.rotation.y = a; g.add(kol);
      kutu(kol, 0.03, 0.025, 0.3, METAL("#c6cacd"), 0, 0.06, 0.15);
      ekle(kol, new THREE.SphereGeometry(0.025, 10, 8), "#222", 0, 0.025, 0.3);
    }
    sil(g, 0.025, 0.36, METAL("#c6cacd"), 0, 0.07, 0);
    kutu(g, 0.48, 0.08, 0.46, renk, 0, 0.42, 0, { roughness: 0.5 });
    kutu(g, 0.46, 0.55, 0.07, renk, 0, 0.55, -0.22, { roughness: 0.5 });
    for (const sx of [-1, 1]) {
      const k = ekle(g, new THREE.TorusGeometry(0.13, 0.012, 8, 16, Math.PI), METAL("#c6cacd"), sx * 0.25, 0.58, 0);
      k.rotation.y = Math.PI / 2;
    }
    return g;
  };
  P.kumasSandalye = (renk = "#8c7b6a") => {
    const g = new THREE.Group();
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kutu(g, 0.022, 0.45, 0.022, "#1d1f22", sx * 0.2, 0, sz * 0.19);
    kutu(g, 0.45, 0.06, 0.44, renk, 0, 0.45, 0);
    for (const sx of [-1, 1]) kutu(g, 0.022, 0.42, 0.022, "#1d1f22", sx * 0.2, 0.5, -0.2);
    kutu(g, 0.43, 0.3, 0.04, renk, 0, 0.6, -0.21);
    return g;
  };
  P.tabure = () => {
    const g = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, b = ekle(g, new THREE.CylinderGeometry(0.012, 0.012, 0.64, 8), METAL("#b9bdc0"), Math.cos(a) * 0.13, 0.32, Math.sin(a) * 0.13);
      b.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
    }
    sil(g, 0.17, 0.04, "#c8955a", 0, 0.63, 0);
    return g;
  };
  // Dökme kalorifer peteği (pencere altı), genişlik w
  P.petek = (w, h = 0.6) => {
    const g = new THREE.Group(), n = Math.max(4, Math.round(w / 0.06));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * (w / n);
      kutu(g, w / n * 0.7, h, 0.16, "#f1efe8", x, 0.1, 0, { roughness: 0.5 });
    }
    for (const y of [0.15, h + 0.05]) silY(g, 0.02, w, "#e6e3da", 0, y, 0, "x");
    return g;
  };
  // Pencere: PVC çerçeve, orta kayıt, mermer denizlik, yarı açık jaluzi
  P.pencere = (w, h) => {
    const g = new THREE.Group(), pvc = "#f6f6f3";
    yuz(g, w, h, M("#a9c6dc", { emissive: "#7a9cb8", emissiveIntensity: 0.35, roughness: 0.1 }), 0, h / 2, 0.004);
    const jal = doku((x, ww, hh) => { for (let y = 0; y < hh; y += 6) { x.fillStyle = "rgba(245,245,240,0.92)"; x.fillRect(0, y, ww, 4); } }, 64, 256);
    yuz(g, w - 0.06, h * 0.7, M("#ffffff", { map: jal, transparent: true, roughness: 0.6 }), 0, h * 0.62, 0.012);
    for (const sx of [-1, 1]) kutu(g, 0.06, h, 0.07, pvc, sx * (w / 2 - 0.03), 0, 0.035);
    kutu(g, w, 0.06, 0.07, pvc, 0, 0, 0.035);
    kutu(g, w, 0.06, 0.07, pvc, 0, h - 0.06, 0.035);
    kutu(g, 0.06, h, 0.07, pvc, 0, 0, 0.035);
    kutu(g, w + 0.12, 0.04, 0.2, "#e4e0d4", 0, -0.04, 0.06);
    return g;
  };
  P.kapi = (w, h, { renk = "#f4f4f1", kasa = "#f0f0ec", cam = false } = {}) => {
    const g = new THREE.Group();
    for (const sx of [-1, 1]) kutu(g, 0.07, h + 0.07, 0.06, kasa, sx * (w / 2 + 0.035), 0, 0.02);
    kutu(g, w + 0.14, 0.07, 0.06, kasa, 0, h, 0.02);
    kutu(g, w, h, 0.04, renk, 0, 0, 0);
    if (cam) yuz(g, w * 0.45, h * 0.5, M("#8fa3ad", { roughness: 0.15 }), -w * 0.1, h * 0.62, 0.021);
    silY(g, 0.01, 0.13, METAL("#cfd3d6"), w / 2 - 0.15, 1.0, 0.05, "x");
    kutu(g, 0.03, 0.18, 0.012, METAL("#cfd3d6"), w / 2 - 0.1, 0.92, 0.026);
    return g;
  };
  P.mantarPano = (w, h) => {
    const g = new THREE.Group();
    kutu(g, w, h, 0.02, "#b07d46", 0, 0, 0);
    yuz(g, w - 0.04, h - 0.04, "#c9a172", 0, h / 2, 0.011);
    for (let i = 0; i < 9; i++) yuz(g, 0.07 + rast() * 0.05, 0.06 + rast() * 0.07, rast() < 0.2 ? "#f5e7a8" : "#fbfbf8",
      -w / 2 + 0.07 + rast() * (w - 0.14), 0.07 + rast() * (h - 0.14), 0.012 + i * 0.0003);
    return g;
  };
  P.cerceveliResim = (w, h, t) => {
    const g = new THREE.Group();
    kutu(g, w, h, 0.012, "#efede6", 0, 0, 0);
    yuz(g, w - 0.06, h - 0.06, "#ffffff", 0, h / 2, 0.007, { map: t });
    return g;
  };
  P.afisDoku = () => doku((x, w, h) => {
    const gr = x.createRadialGradient(w * 0.6, h * 0.35, 10, w * 0.55, h * 0.4, w * 0.6);
    gr.addColorStop(0, "#f2d9a8"); gr.addColorStop(0.35, "#d49a52"); gr.addColorStop(0.7, "#a86d34"); gr.addColorStop(1, "#5a3a20");
    x.fillStyle = gr; x.fillRect(0, 0, w, h * 0.76);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${rast() * 0.8})`; x.fillRect(rast() * w, rast() * h * 0.76, 1.5, 1.5); }
    for (const [cx, cy, r, c] of [[0.66, 0.2, 18, "#9ec3ff"], [0.5, 0.48, 10, "#bcd6ff"], [0.75, 0.55, 22, "#f6b7c7"]]) {
      const g2 = x.createRadialGradient(cx * w, cy * h, 1, cx * w, cy * h, r); g2.addColorStop(0, c); g2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g2; x.fillRect(0, 0, w, h);
    }
    x.fillStyle = "#f4f1ea"; x.fillRect(0, h * 0.76, w, h * 0.24);
    x.fillStyle = "#555"; x.font = "italic 20px Georgia"; x.textAlign = "center"; x.fillText("Colorful Clouds Near Rho Ophiuchi", w / 2, h * 0.83);
    x.fillStyle = "#aaa"; for (let i = 0; i < 4; i++) x.fillRect(w * 0.08, h * (0.87 + i * 0.03), w * 0.84, 2);
  }, 512, 360);
  P.portreDoku = () => doku((x, w, h) => {
    x.fillStyle = "#f3f2ee"; x.fillRect(0, 0, w, h);
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#d8d8d6"); gr.addColorStop(1, "#a9a9a6");
    x.fillStyle = gr; x.fillRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9);
    x.fillStyle = "#2a2a2a"; x.beginPath(); x.moveTo(w * 0.15, h * 0.95); x.lineTo(w * 0.3, h * 0.6); x.lineTo(w * 0.7, h * 0.6); x.lineTo(w * 0.85, h * 0.95); x.fill();
    x.fillStyle = "#6d6d6b"; x.beginPath(); x.ellipse(w * 0.5, h * 0.4, w * 0.17, h * 0.17, 0, 0, 7); x.fill();
  }, 128, 180);
  P.radyasyonLevhasi = (w = 0.26, h = 0.36) => {
    const g = new THREE.Group();
    yuz(g, w, h, "#ffffff", 0, h / 2, 0, {
      map: doku((x, ww, hh) => {
        x.fillStyle = "#fbfbf7"; x.fillRect(0, 0, ww, hh);
        x.fillStyle = "#f6d200"; x.beginPath(); x.moveTo(ww / 2, hh * 0.05); x.lineTo(ww * 0.92, hh * 0.55); x.lineTo(ww * 0.08, hh * 0.55); x.fill();
        x.strokeStyle = "#111"; x.lineWidth = 5; x.stroke();
        const cx = ww / 2, cy = hh * 0.38, R = ww * 0.15; x.fillStyle = "#111";
        for (let i = 0; i < 3; i++) { const a0 = Math.PI / 2 + i * 2 * Math.PI / 3 - Math.PI / 6; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a0, a0 + Math.PI / 3); x.fill(); }
        x.fillStyle = "#f6d200"; x.fillRect(ww * 0.12, hh * 0.68, ww * 0.76, hh * 0.24);
        x.fillStyle = "#111"; x.font = "bold 22px Segoe UI"; x.textAlign = "center"; x.fillText("DİKKAT!", ww / 2, hh * 0.78); x.font = "15px Segoe UI"; x.fillText("Radyasyon Alanı", ww / 2, hh * 0.87);
      }, 128, 176)
    });
    return g;
  };
  P.duvarKolonu = (d, h, w = 0.25) => { const g = new THREE.Group(); kutu(g, w, h, d, "#f1f1ee", 0, 0, 0); return g; };

  return { B, P, radyasyonDoku };
};
