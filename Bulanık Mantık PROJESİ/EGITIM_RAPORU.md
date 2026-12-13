# Gerçek veri ile model eğitimi ve test sonucu

## Veri

Kullanılan kaynak: [Electric Vehicle Trip Energy Consumption Data, ETS-Data (DOI: 10.26599/ETSD.2023.9190020)](https://doi.org/10.26599/ETSD.2023.9190020). Veri seti bir Roewe E50 elektrikli araç filosundan 10.151 yolculuk kaydı içeriyor. Kaynakta yolculuk enerjisi (kWh), mesafe (km), süre (dakika), araç kimliği ve başka alanlar var. Proje klasöründeki `data/raw/ets_ev_trips.csv` indirilen CSV; özgün ZIP de aynı klasördedir.

## Hedef ve özellikler

Örnek başına hedef `100 × yolculuk enerjisi / yolculuk mesafesi` ile kWh/100 km tüketim olarak türetildi. Model özelliği ortalama hızdır; CSV'deki Speed alanında aşırı büyük tutarsız değerler görüldüğü için hız `mesafe / süre × 60` ile hesaplandı. Kayıtlar 1 km'den kısa mesafe, 2 dakikadan kısa veya 300 dakikadan uzun süre, 3–120 km/sa dışındaki hız ve 2–60 kWh/100 km dışındaki tüketim durumlarında elendi. Sonuçta 9.727 kayıt kaldı.

Veri setinde **SOC, dış ortam sıcaklığı ve yol eğimi yoktur**. Bu nedenle bu eğitim denemesi mevcut dört girdili uygulamanın tümünü öğrenemez; yalnızca ortalama hız ile yolculuk tüketimi ilişkisini sınar. Menzil etiketi doğrudan ölçülmüş değil, ölçülen enerji/mesafeden türetilmiştir.

## Eğitim ve test ayrımı

Toplam 50 araç kimliğinin 40'ı (8.101 yolculuk) eğitimde, 10'u (1.626 yolculuk) testte tutuldu. Test araçlarının hiçbir yolculuğu eğitime girmedi. Böylece aynı aracın yolculuklarının iki tarafa karışmasından doğan iyimser test sonucu önlendi. Random Forest 120 ağaç, derinlik üst sınırı 6 ve en az 20 kayıtlı yaprakla kuruldu. Kıyas için eğitim kümesinin sabit ortalaması ve doğrusal model de ölçüldü.

## Ölçülen sonuçlar

| Model | MAE (kWh/100 km) | RMSE (kWh/100 km) | R² |
|---|---:|---:|---:|
| Eğitim ortalaması (sabit baz) | 4,553 | 5,949 | −0,023 |
| Doğrusal regresyon | 4,558 | 5,953 | −0,025 |
| Random Forest | 4,590 | 5,984 | −0,036 |

Random Forest bu ayrılmış araçlarda basit eğitim ortalamasından daha kötü sonuç verdi. Negatif R², test kümesinde hedef değişkenliğini eğitim ortalamasına göre açıklayamadığını gösterir. Bu deneyde “en iyi” model sabit bazdır; fakat MAE 4,55 kWh/100 km olduğu için bu da kesin veya güçlü bir menzil tahmini sayılmaz. Test performansını yükseltmiş gibi bir sonuç raporlanamaz.

## Bunun proje için anlamı

Gerçek veriyle model eğitim ve değerlendirme hattı çalıştırıldı. Veri, hızın tek başına yolculuk tüketimini iyi açıklamadığını gösterdi; ısıtma/klima, yol eğimi, sürüş tarzı ve trafik gibi alanlar bu CSV'de bulunmuyor. Mevcut arayüzdeki Mamdani sistemi bu veriyle kalibre edilmedi ve ekrandaki menzil tahminleri hâlâ örnek kural/üyelik değerlerine dayanıyor. Eğitim denemesindeki MAE, menzil hatası değil, **tüketim hatasıdır**.

## Tekrarlama

Node.js kurulu bir bilgisayarda proje klasöründe `node train_model.js` çalıştırılır. Kod temizleme kurallarını, araç kimliğine göre ayırmayı, sabit/doğrusal/Random Forest kıyasını ve `training_results.json` sonuçlarını üretir. Model seçimi MAE ile test diliminde yapılmıştır; ağaç modeli bazdan iyi olmadığı için eğitilmiş ağaçları üretim arayüzüne bağlamadık.
