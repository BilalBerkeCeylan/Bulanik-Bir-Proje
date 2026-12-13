// Basit, açıklanabilir örnek model. Değerler gerçek bir araca göre kalibre edilmemiştir.
const model = (() => {
  function trapez(x, a, b, c, d) {
    if (x < a || x > d) return 0;
    const sol = a === b || x >= b ? 1 : (x - a) / (b - a);
    const sag = c === d || x <= c ? 1 : (d - x) / (d - c);
    return Math.max(0, Math.min(sol, sag));
  }

  const giris = {
    hiz: [[5, 5, 20, 50], [25, 55, 75, 100], [80, 110, 140, 140]],
    sicaklik: [[-20, -20, -5, 12], [0, 15, 23, 33], [26, 38, 50, 50]],
    egim: [[-8, -8, -3, 0], [-2, -0.3, 0.3, 2], [0, 3, 8, 8]],
  };
  const cikis = [[9, 9, 11, 16], [13, 16, 19, 23], [20, 25, 30, 30]];
  const isimler = {
    hiz: ["düşük hız", "orta hız", "yüksek hız"],
    sicaklik: ["soğuk hava", "ılıman hava", "sıcak hava"],
    egim: ["iniş", "düz yol", "çıkış"],
    tuketim: ["az", "orta", "yüksek"],
  };
  const puanlar = { hiz: [1, 0, 2], sicaklik: [2, 0, 1], egim: [-1, 0, 2] };

  function tahmin({ soc, hiz, sicaklik, egim, kapasite = 60 }) {
    const degerler = { soc, hiz, sicaklik, egim, kapasite };
    if (Object.values(degerler).some((v) => !Number.isFinite(v))) throw new Error("Tüm alanlara sayı girin.");
    if (soc < 0 || soc > 100 || hiz < 5 || hiz > 140 || sicaklik < -20 || sicaklik > 50 || egim < -8 || egim > 8 || kapasite <= 0 || kapasite > 200) {
      throw new Error("Girdiler gösterilen aralıklar içinde olmalı.");
    }

    const uyelik = Object.fromEntries(["hiz", "sicaklik", "egim"].map((ad) =>
      [ad, giris[ad].map((kose) => trapez(degerler[ad], ...kose))]));
    const kurallar = [];
    for (let h = 0; h < 3; h++) for (let s = 0; s < 3; s++) for (let e = 0; e < 3; e++) {
      const guc = Math.min(uyelik.hiz[h], uyelik.sicaklik[s], uyelik.egim[e]);
      if (guc === 0) continue;
      const puan = puanlar.hiz[h] + puanlar.sicaklik[s] + puanlar.egim[e];
      const sonuc = puan <= 0 ? 0 : puan <= 2 ? 1 : 2;
      kurallar.push({ h, s, e, sonuc, guc });
    }

    // Mamdani min-max çıkarımı ve ağırlık merkezi durulaştırması.
    let pay = 0, payda = 0;
    for (let n = 180; n <= 600; n++) {
      const x = n * 0.05; // kWh / 100 km
      const derece = Math.max(...kurallar.map((k) => Math.min(k.guc, trapez(x, ...cikis[k.sonuc]))));
      pay += x * derece;
      payda += derece;
    }
    if (payda === 0) throw new Error("Bu girdi için kural bulunamadı.");
    const tuketim = pay / payda;
    const rezerv = 10; // Gösterge %10'a indiğinde sürüşü bitirme varsayımı.
    const enerji = kapasite * Math.max(0, soc - rezerv) / 100;
    const menzil = 100 * enerji / tuketim;
    const kuralDetaylari = kurallar.sort((a, b) => b.guc - a.guc).slice(0, 3).map((k) => ({
      metin: `${isimler.hiz[k.h]} + ${isimler.sicaklik[k.s]} + ${isimler.egim[k.e]} → ${isimler.tuketim[k.sonuc]} tüketim`,
      guc: k.guc,
    }));
    const bazMenzil = 100 * enerji / 18; // Karşılaştırma için sabit varsayım; gerçek sonuç değil.
    return { menzil, tuketim, enerji, bazMenzil, kuralDetaylari, etkinKuralSayisi: kurallar.length };
  }

  return { tahmin };
})();

if (typeof module !== "undefined") module.exports = model;
