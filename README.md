# Studio Management UI

**Rota Studio** yönetim panelinin React arayüzü. Üyeler, ders programı, katılımcılar, aidatlar,
salon/eğitmen/ders türü tanımları, haftalık takvim ve tahsilat raporları.

- **Teknoloji:** React 19 + Vite
- **Backend:** [studio-management-api](../studio-management-api). Arayüz veriyi Supabase'den doğrudan değil,
  yalnızca kendi çalıştırdığınız API üzerinden alır ve değiştirir.

İnternet Programcılığı I ve Yazılım Mimarisi dersleri için ortak proje.

## 1. Çalıştırma

1. Önce API'yi başlatın (bkz. API README). Swagger: http://localhost:5050/swagger/index.html
2. Node.js 22.12 veya üzeri ile bu klasörde:
   ```sh
   npm ci
   npm run dev
   ```
3. Paneli http://localhost:5173 adresinde açın.

API başka bir adresteyse `.env.example` dosyasını `.env.local` adıyla kopyalayıp `VITE_API_URL` değerini değiştirin
ve Vite'ı yeniden başlatın. Diğer komutlar:
- `npm test`: servislerin doğru adres, metot ve gövdeyle istek attığını sınar
- `npm run build`: üretim derlemesi

VS Code'da klasörü açıp terminalden aynı komutları kullanabilirsiniz.

## 2. Dosya düzeni

| Klasör | Görev |
|---|---|
| `src/pages/` | Sayfalar (ekran akışları). API'yi doğrudan çağırmaz. |
| `src/components/` | Tekrar kullanılan parçalar: `Sidebar`, `ScheduleTable`, `EditForm`, `ConfirmDialog`, `Feedback`… |
| `src/layouts/DashboardLayout.jsx` | Ortak yerleşim: menü, üst bar, içerik, alt bilgi |
| `src/services/` | API istekleri. Her konu kendi dosyasında (`member`, `session`, `catalog`, `trainer`, `report`, `dashboard`). |
| `src/api.js` | Ortak istek fonksiyonu, hata yönetimi (400/404/409/503), tarih ve para biçimlendirme |
| `src/hooks/useResource.js` | Yükleniyor / hata / veri durumları ve yeniden yükleme |
| `src/utils/csv.js` | Raporu Excel uyumlu CSV'ye çevirme |
| `src/utils/validation.js` | Form alanlarının gönderim öncesi doğrulama kuralları |

**Sayfalar arası üye kimliği:** Adres çubuğundaki `#dues/6` gibi değerden gelir. `App.jsx`'te
`route.split('/')` ile ayrılır ve `MemberRecordsPage`'e `memberId` olarak verilir. Üyeler listesindeki
"Aidatlar" / "Ders kayıtları" bağlantıları bu adresi oluşturur.

**Bir isteğin yolu (örnek: üye silme):** `MembersPage` → Sil → `ConfirmDialog` → `deleteMember(id)`
(`member.service.js`) → `request()` (`api.js`) → Network'te `DELETE /api/members/deleteMember/14` → 204 →
`members.reload()` ile liste API'den yeniden alınır.

---

## 3. Başlangıç projesi ve katkılarım

Başlangıç reposu: [goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter).
Git geçmişi hocanın commit'leriyle başlar. Sonraki commit'ler bu projede eklenenlerdir (`developer` dalı).

### Hazır gelenler
- Genel Bakış, Ders Programı (listeleme/ekleme/düzenleme), Üyeler (listeleme/ekleme/düzenleme)
- Ders Kayıtları (ders türü seçimi), Aidatlar (aylık tanım, dönem ödemesi)
- Salon / Eğitmen / Ders Türü **listeleri**, eğitmen saatlik ücreti
- Ortak yerleşim, Sidebar, servis dosyaları, `useResource`, form bileşeni, mobil menü

### Değiştirdiklerim
| Dosya | Değişiklik |
|---|---|
| `api.js` | 204 No Content desteği, 409 mesajı, tarih yardımcıları (`addDays`, `weekStart`, `periodLabel`…) |
| `Feedback.jsx` | 409 için "İşlem yapılamadı" başlığı |
| `EditForm.jsx` | Alan bazında doğrulama: hatanın nedeni ilgili alanın altında gösterilir |
| `MembersPage.jsx` | Sil butonu ve onay |
| `CatalogPage.jsx` | Salon/eğitmen/ders türü için Yeni / Düzenle / Sil |
| `SessionsPage.jsx` | Oturum silme, Katılımcılar paneli |
| `MemberRecordsPage.jsx` | Üyenin oturum kayıtları, aidat geçmişi (durum değiştirme, silme) |
| `ScheduleTable.jsx` | İsteğe bağlı Düzenle / Katılımcılar / Sil butonları |
| `Sidebar.jsx`, `App.jsx` | Raporlar ve Haftalık Takvim sayfaları |
| `styles.css` | Onay penceresi, rapor ve takvim stilleri, mobil yatay taşma düzeltmesi |
| `studio-theme.css` → `rota-theme.css` | Hocanın yeşil "Studio Pilates" teması yerine **Rota Studio** enerji teması: üstte yatay koyu menü, turuncu-mercan vurgular, Space Grotesk başlık yazı tipi (projede gömülü, internet gerekmez), koyu "skor tabelası" sayfa başlıkları; telefonda açılır menü |
| `pages/HomePage.jsx`, `components/TodayTimeline.jsx` | Genel bakış, karşılama kutusu + tablo yerine pano düzenine geçti: büyük gün kutusu, sayı kartları, kısayollar ve bugünkü dersler için dikey zaman akışı |
| `assets/photos/` | Yıldızlı gece arka planı (projeye özel üretildi) ve ekibin seçtiği üç spor fotoğrafı; genel bakış panosunda ve sayfa başlıklarında (sayfaya göre farklı fotoğraf) kullanılır |
| `Sidebar.jsx`, `AppFooter.jsx`, `index.html`, `HomePage.jsx` | Marka adı ve logo "Rota Studio", karşılama alanındaki çizim yeni renklerle |

### Eklediklerim
- `components/ConfirmDialog.jsx`: geri alınamaz işlemler için ortak onay penceresi. API hatası (ör. 409) pencerede görünür.
- `pages/ReportsPage.jsx`: haftalık ve aylık tahsilat, bekleyen aidatlar, aylık tablo, **Excel'e (CSV) aktarma**
- `pages/CalendarPage.jsx`: **haftalık oturum takvimi** (ek özellik)
- `services/report.service.js`, `utils/csv.js`, `utils/validation.js`
- Yeni servis fonksiyonları ve testleri (`tests/services.test.js`)

## 4. Kullanıcı deneyimi
- Her listede **yükleniyor / boş / hata** durumları ayrı gösterilir (`Resource` bileşeni).
- Formlar boş ad, kısa ad, negatif tutar, seçilmemiş salon gibi geçersiz girişleri **gönderilmeden** engeller.
  Her hatalı alan kırmızıyla işaretlenir ve nedeni altında yazar (ör. "Salon adı boş bırakılamaz.").
  API de aynı kuralları ayrıca uygular; API'nin döndürdüğü mesaj da formda gösterilir.
- Silme işlemleri onay ister. API silmeye izin vermezse (409) nedeni onay penceresinde görünür
  (ör. "Salon 1 salonuna bağlı 2 oturum var…").
- Başarılı işlemden sonra liste API'den yeniden alınır. Sayfa yenilense de silinen kayıt geri gelmez.
- Bilgisayarda menü üstte yatay durur, sığmazsa ikinci satıra iner. Telefonda menü açılır kapanır, tablolar kendi içinde kayar, takvim günleri alt alta dizilir.
