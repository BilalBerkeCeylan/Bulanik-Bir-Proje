# EV menzil projesi için veri seti taraması

Bu liste, proje konusuna yakın veri kaynaklarını başlangıç taraması olarak toplar. “Uygun” ifadesi veri dosyasının her alanının teyit edildiği anlamına gelmez; indirip sütunları incelemek gerekir. Birbirinden farklı araçların ve ölçüm türlerinin verileri doğrudan tek tabloda birleştirilmemelidir.

| # | Veri seti | İçerik / işe yarayan alanlar | Bu proje için not |
|---|---|---|---|
| 1 | [Electric Vehicle Trip Energy Consumption Data (ETS-Data)](https://ets-data.sciopen.com/ETSD.2023.9190020) | Roewe E50 gerçek sürüş kayıtlarından 10.000 işlenmiş yolculuk; enerji tüketimi. | Yolculuk bazında tüketim hedefi için en doğrudan aday. İlan sayfası tüm sütunları göstermediğinden CSV başlığı ve hedef tanımı indirilince doğrulanmalı. |
| 2 | [Renault Zoe: Electric car parameters over 29 months (Zenodo)](https://zenodo.org/records/7033914) | 29 aylık hız, SOC, kullanılabilir enerji, güç tüketimi ve odometre; dakika/saniye örnekleme. | Ham sinyallerden tüketim ve menzil hedefi türetmek için güçlü aday. İndirilecek ZIP büyük (121,4 MB); zaman örnekleri sürüş bazında ayrılmalı. |
| 3 | [HELECAR-D (Zenodo 7217707)](https://doi.org/10.5281/zenodo.7217707) | Renault Twizy sürüşleri; SOC, hız, GPS/yükseklik, sıcaklık, trafik ve hız limiti. 17 sürüş dosyası bildiriliyor. | Girdilerimize yakın; örnek sayısı sınırlı ve enerji doğrudan olmayabilir. Odometer/SOC değişiminden hedef türetme imkânı dosyada kontrol edilmeli. |
| 4 | [Vehicle Energy Dataset (VED)](https://github.com/gsoh/VED) | Gerçek sürüş, hız, GPS, sıcaklık, batarya akım/gerilimi, SOC ve yardımcı güç. | EV/PHEV dahil geniş filo; yalnızca 3 saf EV (2013 Nissan Leaf) bildiriliyor. Sadece saf EV kayıtları ayrılmalı. |
| 5 | [Extended VED (eVED)](https://github.com/zhangsl2013/eVED) | VED kayıtlarına düzeltilmiş GPS ve harita/yol yükseltisi gibi zenginleştirmeler. | VED’in bağımsız ikinci örneklemi değildir; aynı kayıtların genişletilmiş sürümüdür. Ek eğim/yol özellikleri için adaydır. |
| 6 | [KU Leuven BEV energy dynamics](https://rdr.kuleuven.be/dataset.xhtml?persistentId=doi:10.48804/8KPDTW) | 1 saniyelik batarya, enerji ve yardımcı cihaz ölçümleri; sürüş/şarj/park. | Gerçek enerji akışı için değerli. Genel katalog açıklaması hız, SOC ve eğimin hepsini garanti etmiyor; veri sözlüğü incelenmeli. |
| 7 | [Stanford: Real-world EV data, driving and charging (Mendeley)](https://data.mendeley.com/datasets/7vdkzpnjgj/1) | Bir yıllık sürüş/şarj; batarya akımı, gerilimi, SOC ve sıcaklık. | Enerji ve SOC için faydalı; katalogda hız/mesafe alanı görünmediği için doğrudan menzil eğitim hedefi olmayabilir. CC BY-NC 3.0. |
| 8 | [TUMFTM: EV UDS dataset](https://github.com/tumftm/electric-vehicle-uds-dataset) | 7 ID.3/Cupra Born, 72.000 km’den fazla saha operasyonu; SOC, batarya sıcaklığı, hız, mesafe, ortam sıcaklığı. | Araç çeşitliliği iyi; veri histogram/özet biçiminde olabilir. Örnekleme çözünürlüğü ve açık erişim koşulları depodan kontrol edilmeli. |
| 9 | [ESOGU-ML5EV L5 şehir içi elektrikli araç veri seti](https://pmc.ncbi.nlm.nih.gov/articles/PMC12340509/) | Ölçülmüş hız/SOC ve yük/sürüş koşulları; bazı dönemlerde eğim ve sıcaklık da mevcut. | Range/SOC araştırmalarına uygun; araç sınıfı binek otomobilden farklı. Mevsimsel değişken mevcudiyeti aynı değil. |
| 10 | [Beijing BEV actual driving cycle (Mendeley)](https://data.mendeley.com/datasets/mm9rvfvmrb) | 2018–2019 gerçek yollarda ölçülmüş BEV sürüş çevrimi; SOC ve sürüş döngüsü; menzil tahmini çalışmasıyla ilişkili. | Sürüş çevrimine dayalı menzil denemesi için aday. Dosya yapısı/alanlar ve sürüş sayısı indirilerek teyit edilmeli. |

## Önerilen seçim ve eğitim planı

Önce **ETS-Data** ile **Renault Zoe Zenodo** dosyalarından birini indirip sütunlarını doğrulayın. ETS’in 10.000 yolculuğu gerçekten tüketim-hedef çiftleri içeriyorsa, yolculuk düzeyinde ilk denetimli model için daha uygun olabilir. Renault Zoe ise ayrıntılı zaman serisi sağlar, fakat yolculuk bölütleme ve hedef türetme gerektirir. Bunların ikisi aynı modelde gelişigüzel birleştirilmemeli; tek araç/veri kaynağı üzerinde grup bazlı eğitim ve test yapılmalı.

Yüksek doğruluk için önce hedef netleştirilir: (a) gelecek yolculuğun kWh/100 km tüketimi mi, (b) belirli SOC ve rota koşullarındaki kalan km mi? Veride doğrudan kalan menzil etiketi yoksa ölçülen tüketim ve kullanılabilir enerji ile **türetilmiş hedef** oluşturulur; bu, doğrudan ölçülen kalan menzil değildir.

Veri indirildikten sonra aynı yolculuğun satırları eğitim ve teste dağılmamalı. Önce yolculuk/araç bazında ayırma, sonra eğitim kısmında özellik işleme ve model karşılaştırması yapılmalı. Örnek adaylar: basit sabit tüketim, Random Forest, Extra Trees ve Gradient Boosting. Doğrulama kümesinde seçim yapılır, test kümesine yalnızca son değerlendirmede bakılır. “En yüksek doğruluk” için test verisine göre ayar yapılmaz. MAE (km veya kWh/100 km) temel metrik olsun; MAPE küçük referanslarda sorun çıkarabileceğinden tek başına kullanılmasın.

## Şu anki çalışma alanının durumu

Bu tarama sırasında proje klasöründe indirilebilir EV veri dosyası bulunmuyordu. Çalışma ortamında Python komutu Windows uygulama takma adına yöneliyor; Node.js mevcut. İnternet isteğiyle veri indirme denemesi başarısız oldu. Bu nedenle şu anda bir veri seti üzerinde model eğitilmiş veya test doğruluğu ölçülmüş değildir. Uygulamadaki Mamdani kural modeli hâlâ örnek kurallara dayanır; gerçek veriyle eğitilmiş yapay zekâ olarak tanıtılmamalıdır.
