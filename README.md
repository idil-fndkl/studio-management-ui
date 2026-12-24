<div align="center">

# 🧘 Rota Studio

**Pilates ve yoga stüdyoları için yönetim paneli (React arayüzü)**

<img alt="React 19" src="https://img.shields.io/badge/React-19-F97316?style=for-the-badge&logo=react&logoColor=white">
<img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-F43F5E?style=for-the-badge&logo=vite&logoColor=white">
<img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12+-401319?style=for-the-badge&logo=nodedotjs&logoColor=white">

[Backend projesi](https://github.com/idil-fndkl/studio-management-api) · [Çalıştırma](#calistirma) · [Katkılarım](#katkilarim)

<img src="docs/genel-bakis.jpg" alt="Rota Studio genel bakış sayfası" width="900">

</div>

---

## 📌 Proje hakkında

Rota Studio, bir pilates ve yoga stüdyosunun günlük işlerini tek panelden yönetmek için hazırlandı.
Stüdyo sahibi dersleri, üyeleri, salonları, eğitmenleri ve ödemeleri buradan takip eder.

Arayüz veriyi Supabase'den doğrudan almaz. Bütün okuma ve yazma işlemleri
[studio-management-api](https://github.com/idil-fndkl/studio-management-api) üzerinden yapılır.

Bu proje **İnternet Programcılığı I** ve **Yazılım Mimarisi** dersleri için ortak dönem projesidir.
**Hazırlayan:** İdil Fındıklı · İzmir Tınaztepe Üniversitesi · Öğr. Gör. Gonca Köprülü

### İçindekiler

- [Özellikler](#ozellikler)
- [Ekran görüntüleri](#ekranlar)
- [Nasıl çalışıyor?](#akis)
- [1. Çalıştırma](#calistirma)
- [2. Dosya düzeni](#dosyalar)
- [3. Başlangıç projesi ve katkılarım](#katkilarim)
- [4. Kullanıcı deneyimi](#deneyim)

<a id="ozellikler"></a>

## ✨ Özellikler

| Sayfa | Neler yapılır? |
|---|---|
| 🏠 **Genel Bakış** | Salon, üye ve eğitmen sayıları, bugünkü dersler, kısayollar |
| 📅 **Ders Programı** | Oturum ekleme, düzenleme, silme ve katılımcıları yönetme |
| 🗓️ **Haftalık Takvim** | Haftanın derslerini gün gün görme, haftalar arasında geçiş, salona göre süzme *(ek özellik)* |
| 👥 **Üyeler** | Üye ekleme, düzenleme, silme ve arama |
| 📝 **Ders Kayıtları** | Üyenin kayıtlı olduğu ders türlerini ve oturumlarını yönetme |
| 💳 **Aidatlar** | Aylık aidat tutarı, ödendi / bekliyor durumu, aidat geçmişi |
| 📊 **Raporlar** | Haftalık ve aylık tahsilat, bekleyen aidatlar, Excel'e (CSV) aktarma |
| ⚙️ **Salonlar, Eğitmenler, Ders Türleri** | Ekleme, düzenleme ve silme |

<a id="ekranlar"></a>

## 🖼️ Ekran görüntüleri

**Haftalık takvim:** Derslerin gün gün listesi. Projeye eklediğim ek özellik.

<img src="docs/haftalik-takvim.jpg" alt="Haftalık takvim sayfası" width="900">

**Raporlar:** Tahsilat ile bekleyen para ayrı gösterilir.

<img src="docs/raporlar.jpg" alt="Raporlar sayfası" width="900">

| Form doğrulama | Silme engeli (409) |
|:---:|:---:|
| <img src="docs/form-dogrulama.png" alt="Boş ad girilince çıkan form hatası" width="400"> | <img src="docs/silme-engeli.jpg" alt="Oturumu olan salon silinmek istenince çıkan uyarı" width="400"> |
| Boş ad kaydedilmez, nedeni yazılır. | Oturumu olan salon silinmez. |

**Telefonda:** Menü üç çizginin içine girer, kartlar alt alta dizilir.

<p>
  <img src="docs/telefon-genel-bakis.jpg" alt="Telefonda genel bakış" width="260">
  &nbsp;&nbsp;
  <img src="docs/telefon-takvim.jpg" alt="Telefonda haftalık takvim" width="260">
</p>

<a id="akis"></a>

## 🔄 Nasıl çalışıyor?

```mermaid
flowchart LR
    A["Sayfa<br/>src/pages"] --> B["Servis<br/>src/services"]
    B --> C["api.js<br/>ortak istek"]
    C -- "HTTP + JSON" --> D["Backend<br/>localhost:5050"]
    D --> E[("Supabase<br/>PostgreSQL")]
```

1. Kullanıcı sayfada bir düğmeye basar.
2. Sayfa, ilgili servis fonksiyonunu çağırır.
3. `api.js` isteği backend'e gönderir ve cevabı alır.
4. Cevap sayfaya döner, ekran güncellenir.

<a id="calistirma"></a>

## 1. Çalıştırma

1. Önce API'yi başlatın ([API README](https://github.com/idil-fndkl/studio-management-api#readme)). Swagger: http://localhost:5050/swagger/index.html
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

<a id="dosyalar"></a>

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

<a id="katkilarim"></a>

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
| `assets/photos/` | Yıldızlı gece arka planı (projeye özel üretildi) ve seçtiğim üç spor fotoğrafı; genel bakış panosunda ve sayfa başlıklarında (sayfaya göre farklı fotoğraf) kullanılır |
| `Sidebar.jsx`, `AppFooter.jsx`, `index.html`, `HomePage.jsx` | Marka adı ve logo "Rota Studio", karşılama alanındaki çizim yeni renklerle |

### Eklediklerim
- `components/ConfirmDialog.jsx`: geri alınamaz işlemler için ortak onay penceresi. API hatası (ör. 409) pencerede görünür.
- `pages/ReportsPage.jsx`: haftalık ve aylık tahsilat, bekleyen aidatlar, aylık tablo, **Excel'e (CSV) aktarma**
- `pages/CalendarPage.jsx`: **haftalık oturum takvimi** (ek özellik)
- `services/report.service.js`, `utils/csv.js`, `utils/validation.js`
- Yeni servis fonksiyonları ve testleri (`tests/services.test.js`)

<a id="deneyim"></a>

## 4. Kullanıcı deneyimi
- Her listede **yükleniyor / boş / hata** durumları ayrı gösterilir (`Resource` bileşeni).
- Formlar boş ad, kısa ad, negatif tutar, seçilmemiş salon gibi geçersiz girişleri **gönderilmeden** engeller.
  Her hatalı alan kırmızıyla işaretlenir ve nedeni altında yazar (ör. "Salon adı boş bırakılamaz.").
  API de aynı kuralları ayrıca uygular; API'nin döndürdüğü mesaj da formda gösterilir.
- Silme işlemleri onay ister. API silmeye izin vermezse (409) nedeni onay penceresinde görünür
  (ör. "Salon 1 salonuna bağlı 2 oturum var…").
- Başarılı işlemden sonra liste API'den yeniden alınır. Sayfa yenilense de silinen kayıt geri gelmez.
- Bilgisayarda menü üstte yatay durur, sığmazsa ikinci satıra iner. Telefonda menü açılır kapanır, tablolar kendi içinde kayar, takvim günleri alt alta dizilir.

---

<div align="center">

**Rota Studio** · [Arayüz](https://github.com/idil-fndkl/studio-management-ui) · [Backend](https://github.com/idil-fndkl/studio-management-api)

</div>
