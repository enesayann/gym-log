# Gym Log — iPhone Çevrimdışı Antrenman Takip (PWA)

İnternet çekmeyen salonda bile saniyeler içinde açılıp **hareket → ağırlık (kg) + set + tekrar → Kaydet** akışıyla çalışan kişisel PWA uygulaması.

## Yüklü Hareketler
- **Omuz:** Seated Dumbbell Shoulder Press, Shoulder Press Machine, Lateral Raises, Pec Deck Arka Omuz
- **Göğüs:** Chest Press Machine, Pec Deck, Incline Smith Machine
- **Sırt:** Seated Row Machine, Lat Pulldown, Dumbbell Row
- **Biceps:** Cable Curl, Dumbbell Curl, Hammer Curl, Barbell Curl, Incline Dumbbell Curl
- **Triceps:** Dumbbell Kickback, Dumbbell Triceps Extension (One Arm), Cable Pushdown

*(**Hareketler** sekmesinden ileride `Bacak` veya yeni hareketler ekleyebilirsin.)*

## iPhone'a %100 Çevrimdışı Kurulum (0 TL)
iPhone Safari'nin çevrimdışı önbelleği (Service Worker) yalnızca **HTTPS** adreste çalışır:

1. **Ücretsiz barındır (en hızlı iki yol):**
   - **Seçenek A — Netlify Drop:** [app.netlify.com/drop](https://app.netlify.com/drop) sayfasına `gym-log-pwa` klasörünü sürükle bırak → sana anında `https://...netlify.app` linki verir.
   - **Seçenek B — GitHub Pages:** Bu klasördeki dosyaları bir GitHub reposuna yükle → `Settings → Pages → main / root` aç → `https://<kullanıcı-adın>.github.io/<repo-adın>/` linkin hazır olur.
2. **iPhone'a ekle:**
   - Verilen `https://...` linkini iPhone'da **Safari** ile aç.
   - Üst sağdaki rozetin **`Çevrimdışı Hazır ✓`** olduğunu gör.
   - Alt ortadaki **Paylaş** → **Ana Ekrana Ekle** → **Ekle**.
3. **Artık internetsiz kullan:**
   - Uçak modunu açsan bile ana ekrandaki **Gym Log** simgesinden anında açılır. Tüm kayıtlar telefonun hafızasında (`localStorage`) kalır.
   - Arada bir **Hareketler → JSON Yedek** ile yedek alman iyi olur.
