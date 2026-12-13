# Bulanık Mantık ile Elektrikli Araçlarda Kalan Menzil Tahmini

## 1. Projenin amacı

Bu projede, elektrikli bir aracın batarya doluluğu ve beklenen sürüş koşulları kullanılarak kalan menzili yaklaşık olarak kilometre cinsinden hesaplayan küçük bir web uygulaması hazırlanmıştır. Kullanıcı dört temel bilgi girer: batarya doluluğu (%), ortalama hız (km/sa), dış sıcaklık (°C) ve yol eğimi (%). Ayrıca kullanılabilir batarya kapasitesi (kWh) değiştirilebilir.

Uygulama tek bir `index.html` dosyasından açılır; internet, sunucu veya ek paket kurulumu gerekmez. Hazır normal sürüş, soğuk hava, otoyol ve yokuş senaryoları karşılaştırma yapmayı kolaylaştırır.

## 2. Bulanık mantık bu projede nerede kullanıldı?

**Bulanık mantık, hız/sıcaklık/eğimden enerji tüketimini tahmin etme aşamasında kullanılır.** Doğrudan SOC yüzdesini “düşük, orta, yüksek” olarak sınıflayıp menzil etiketi üretmek yerine, önce sayısal bir `kWh/100 km` tüketimi hesaplanır. Sonra bu tüketim ve bataryadaki kullanılabilir enerjiyle kilometre bulunur.

Örneğin 70 km/sa hız yalnızca tek bir sınıfa zorla atanmaz; seçilen üyelik eğrilerine göre “orta hız” ve yakınındaki kümelere farklı derecelerde ait olabilir. Aynı şey sıcaklık ve eğim için de geçerlidir. Böylece sınırdaki küçük bir değişim sert bir sonuç sıçraması oluşturmaz.

Model **Mamdani bulanık çıkarımını** uygular:

1. **Bulanıklaştırma:** Her girdi üç trapez üyelik fonksiyonundan geçirilir. Hız için düşük/orta/yüksek; sıcaklık için soğuk/ılıman/sıcak; eğim için iniş/düz/çıkış kümeleri vardır.
2. **Kural çalıştırma:** `3 × 3 × 3 = 27` adet “EĞER ... İSE ...” kuralı bulunur. Örnek: “EĞER hız yüksek VE hava soğuk VE yol çıkışsa tüketim yüksektir.” Üç koşulun en küçük üyelik derecesi kuralın gücüdür (`min`).
3. **Birleştirme:** Çalışan kuralların önerdiği az/orta/yüksek tüketim kümeleri kırpılır ve nokta nokta en büyük değer alınarak birleştirilir (`max`).
4. **Durulaştırma:** Birleşen alanın ağırlık merkezi alınır. Sonuç, `kWh/100 km` cinsinden tek bir sayıdır.

Kodda bu işlemler [model.js](model.js) dosyasındaki `trapez` ve `tahmin` fonksiyonlarındadır. Ekrandaki “en güçlü çalışan kurallar” listesi, çıkan tüketimin nasıl oluştuğunu kullanıcıya gösterir.

## 3. Başlangıç kümeleri ve kurallar

Trapez köşeleri `[a, b, c, d]` biçimindedir. Değerler ölçümle öğrenilmiş değildir; proje için makul örnek sınırlar seçilmiştir.

| Değişken | Kümeler ve trapez köşeleri |
|---|---|
| Hız (km/sa) | düşük `[5,5,20,50]`; orta `[25,55,75,100]`; yüksek `[80,110,140,140]` |
| Sıcaklık (°C) | soğuk `[-20,-20,-5,12]`; ılıman `[0,15,23,33]`; sıcak `[26,38,50,50]` |
| Eğim (%) | iniş `[-8,-8,-3,0]`; düz `[-2,-0.3,0.3,2]`; çıkış `[0,3,8,8]` |
| Tüketim (kWh/100 km) | az `[9,9,11,16]`; orta `[13,16,19,23]`; yüksek `[20,25,30,30]` |

Kuralların temel mantığı şudur: orta hız ve ılıman hava tüketimi azaltır; yüksek hız, soğuk hava ve çıkış eğimi artırır; iniş eğimi azaltabilir. Düşük hız için dur-kalk/yardımcı tüketim olasılığı nedeniyle orta hıza göre biraz daha yüksek tüketim varsayılmıştır. Bu varsayım akıcı düşük hızlı sürüşlerde doğru olmayabilir.

Kurallar kodda tutarlı bir puanlama ile oluşturulur. Hızın düşük/orta/yüksek olması `1/0/2`; sıcaklığın soğuk/ılıman/sıcak olması `2/0/1`; eğimin iniş/düz/çıkış olması `-1/0/2` puan getirir. Toplam `0` veya altındaysa az, `1–2` ise orta, `3` veya üstündeyse yüksek tüketim kuralı çalışır. Bu puanlama **nihai tüketim hesabı değildir**; yalnızca 27 kuralın hangi tüketim kümesini işaret ettiğini belirler. Nihai sayı Mamdani birleştirme ve durulaştırmayla çıkar.

## 4. Tüketimden kilometreye geçiş

Batarya için %10 SOC rezerv ayrılmıştır. Kullanıcının girdiği kullanılabilir kapasite `C` (kWh), mevcut doluluk `SOC` (%) ve bulanık sistemin tüketimi `c` (kWh/100 km) olsun:

```text
Kalan enerji E = C × max(SOC − 10, 0) / 100       [kWh]
Kalan menzil R = 100 × E / c                       [km]
```

Örneğin uygulamanın normal sürüş ayarında `SOC=%60`, `C=60 kWh`, `hız=70 km/sa`, `sıcaklık=20 °C`, `eğim=%0` kullanılır. Bu girdiler için kod yaklaşık `11,47 kWh/100 km` tüketim ve `30 kWh` kullanılabilir enerji hesaplar; ekranda yaklaşık **262 km** görünür. Bu, yalnızca modelin örnek çıktısıdır; gerçek bir aracın ölçülmüş menzili değildir.

Ekranda ayrıca her koşulda `18 kWh/100 km` kabul eden basit bir sabit tüketim hesabı gösterilir. Bu bir referans **varsayımıdır**, gerçek sonuç veya başarı ölçümü değildir. Normal örnekte aynı enerji için yaklaşık `167 km` verir; iki sonucun farklı olması bulanık modelin koşullara göre tüketimi değiştirdiğini gösterir. Hangisinin gerçeğe yakın olduğu araç verisi olmadan söylenemez.

## 5. Uygulama ve gözlenen davranış

Uygulama `index.html` ile açılır. Kullanıcı değerleri değiştirip “Menzili hesapla” düğmesine basabilir veya hazır senaryolardan birini seçebilir. Arayüz tahmini menzili, tahmini tüketimi, kullanılabilir enerjiyi, sabit tüketim karşılaştırmasını ve en güçlü üç kuralı gösterir.

Model kodunda aynı SOC ve kapasite için yapılan kontrol örnekleri şöyledir:

| Koşul | Model tüketimi | Yaklaşık menzil |
|---|---:|---:|
| Normal: 70 km/sa, 20 °C, düz | 11,47 kWh/100 km | 262 km |
| Soğuk: 70 km/sa, −10 °C, düz | 17,79 kWh/100 km | 169 km |
| Otoyol: 120 km/sa, 20 °C, düz | 17,79 kWh/100 km | 169 km |
| Çıkış: 70 km/sa, 20 °C, +%6 | 17,79 kWh/100 km | 169 km |

Bu tablo bir deney verisi değil, yazılımın ürettiği **örnek senaryo sonuçlarıdır**. Kodda sınır ve ara değerlerden oluşan 625 kombinasyon kontrol edilmiştir; hepsinde sonlu ve sıfırdan küçük olmayan çıktı alınmıştır. SOC %10 olduğunda menzil 0 km olur.

## 6. Varsayımlar ve sınırlamalar

- Girilen hız, sıcaklık ve eğimin kalan sürüşte yaklaşık olarak devam edeceği varsayılır. Özellikle gerçek bir rotanın tamamı tek bir eğimle temsil edilemez.
- Isıtma/klima, trafik, yolcu yükü, rüzgâr, batarya sağlığı ve sürüş tarzı ayrı girdi değildir. Soğuk hava kuralı, ısıtma etkisini ancak kaba biçimde temsil eder.
- Batarya kapasitesi **kullanılabilir kapasite** olarak girilmelidir. Araçtan araca değişir.
- Üyelik aralıkları ve tüketim düzeyleri gerçek EV sürüş verisiyle kalibre edilmemiştir. Bu nedenle çıktı ders projesi kapsamında **yaklaşık, açıklanabilir bir senaryodur**; gerçek yolculuk/şarj planı için güvenilir ölçüm sayılmaz.
- Sonraki küçük geliştirme adımı, belirli bir araç için birkaç sürüşte gidilen km ve harcanan kWh kaydedip tüketim kümelerini bu ölçümlere göre düzeltmek olacaktır. Bu proje için uzun bir veri toplama veya makale çalışması zorunlu değildir.

## 7. Sonuç

Proje, bulanık mantığın belirsiz sürüş koşullarını anlaşılır kurallarla işleyip sayısal tüketim tahminine çevirmesini gösterir. Bu tüketim, SOC ve batarya kapasitesiyle birleştirilerek kilometre cinsinden menzil üretilir. Hazır senaryolar ve çalışan kural listesi, sonucun neden değiştiğini görünür kılar. Uygulama çalışır durumdadır; sayısal doğruluk iddiası için ayrıca gerçek araç ölçümleri gerekir.
