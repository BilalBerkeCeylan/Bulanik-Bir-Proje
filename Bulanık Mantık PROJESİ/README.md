# Elektrikli Araç Menzil Tahmini

`index.html` dosyasını çift tıklayıp tarayıcıda açın. İnternet veya paket kurulumu gerekmez.

Batarya doluluğu, hız, dış sıcaklık, yol eğimi ve kullanılabilir batarya kapasitesini girin. Uygulama bulanık kurallarla tüketimi, ardından kilometre cinsinden yaklaşık kalan menzili hesaplar. Dört hazır senaryo ve çalışan kuralların açıklaması bulunur.

- [Proje raporu](RAPOR.md)
- [Gerçek veriyle eğitim ve ölçüm](EGITIM_RAPORU.md)

Mamdani bulanık mantık ve menzil hesabı `model.js` dosyasındadır. Mevcut bulanık model örnek kurallar kullanır. Gerçek veriyle yapılan ayrı eğitim denemesinde Random Forest, sabit tüketim modelinden daha yüksek hata vermiştir.

Eğitim ve test kıyasını tekrarlamak için [ETS-Data arşivini](https://doi.org/10.26599/ETSD.2023.9190020) indirin. Arşivdeki `Electric Vehicle Trip Energy Consumption Data.csv` dosyasını proje kökünde `data/raw/ets_ev_trips.csv` olarak kaydedip `node train_model.js` komutunu çalıştırın.
