# HabitFlow — Ürün Gereksinim Dokümanı (PRD)

**Proje Adı:** HabitFlow  
**Doküman Versiyonu:** v1.0  
**Tarih:** Mart 2026  
**Platform:** Web Uygulaması  
**Dil:** Türkçe  
**Hedef Kitle:** Günlük alışkanlıklarını takip etmek ve geliştirmek isteyen bireyler

---

## 1. Proje Özeti

HabitFlow, kullanıcıların günlük alışkanlıklarını oluşturmasına, takip etmesine ve analiz etmesine olanak tanıyan bir web uygulamasıdır. Renkli ve motivasyonel bir tasarım diliyle kullanıcıları her gün geri dönmeye teşvik eder. Gamification öğeleri, streak sistemi ve istatistik grafikleriyle kullanıcı bağlılığını (retention) yüksek tutmayı hedefler.

---

## 2. Hedefler

- Kullanıcıların günlük alışkanlıklarını kolayca oluşturmasını ve takip etmesini sağlamak
- Streak ve rozet sistemiyle uzun vadeli motivasyonu desteklemek
- Görsel istatistiklerle kullanıcılara ilerleme hissi vermek
- Haftalık/aylık e-posta raporlarıyla kullanıcıyı uygulamaya bağlı tutmak

---

## 3. Kullanıcı Sistemi

### 3.1 Kayıt ve Giriş
- E-posta + şifre ile kayıt
- Google ile OAuth girişi (opsiyonel ama önerilen)
- Şifremi unuttum / sıfırla akışı
- E-posta doğrulama (kayıt sonrası)

### 3.2 Profil
- Kullanıcı adı, avatar (emoji veya fotoğraf yükleme)
- Hesap ayarları (e-posta değiştirme, şifre değiştirme)
- Bildirim tercihleri
- Hesap silme

---

## 4. Özellikler

### 4.1 Alışkanlık Oluşturma

Kullanıcı yeni bir alışkanlık eklerken şu alanları doldurur:

| Alan | Açıklama |
|---|---|
| Alışkanlık Adı | Örn: "Su iç", "Kitap oku" |
| Kategori | Spor, Sağlık, Eğitim, Kişisel Gelişim, Diğer |
| Hedef | Günlük hedef (adet, dakika, litre vb.) |
| Renk | Alışkanlığa özel renk seçimi |
| İkon | Emoji veya ikon seçici |
| Tekrar Sıklığı | Her gün / Belirli günler (Pzt, Salı…) |
| Hatırlatıcı Saati | Tarayıcı bildirimi için saat seçimi |

### 4.2 Günlük Alışkanlık Takibi

- Ana sayfa: O güne ait tüm alışkanlıkların listesi
- Her alışkanlık için "Tamamlandı" butonu (tek tıkla işaretleme)
- Sayısal hedeflerde artırma/azaltma kontrolü (örn: 1.5/2 litre)
- Tamamlanan alışkanlıklar görsel olarak ayrışır (renk, animasyon)
- Günün tamamlanma yüzdesi — üstte progress bar ile gösterilir
- Geçmiş günleri görüntüleme ve geçmişe yönelik işaretleme (en fazla 2 gün geriye)

### 4.3 Streak Sistemi

- Her alışkanlık için bağımsız streak sayacı
- Streak, üst üste tamamlanan gün sayısını gösterir
- Streak korunma kuralı: Günde bir kez "freeze" hakkı (kullanıcıya ayda 2 adet verilir)
- En uzun streak rekoru profilde gösterilir
- Streak kırıldığında motivasyonel bir mesaj ve yeniden başlama teşviki gösterilir

### 4.4 Kategori Sistemi

Alışkanlıklar şu kategorilere göre gruplanabilir:

- 🏃 Spor
- 🥗 Sağlık & Beslenme
- 📚 Eğitim
- 🧠 Kişisel Gelişim
- 💼 İş & Üretkenlik
- 🎨 Yaratıcılık
- 🌿 Diğer

Ana sayfada kategoriye göre filtreleme yapılabilir.

### 4.5 Hedef Belirleme

- Her alışkanlık için ölçülebilir günlük hedef tanımlanabilir
- Hedef türleri: Adet (tekrar), Süre (dakika/saat), Miktar (litre, sayfa vb.)
- İlerleme çubuğu ile o günkü hedefe ne kadar ulaşıldığı gösterilir
- Haftalık hedef özeti: "Bu hafta 5/7 gün tamamladın"

### 4.6 İstatistikler ve Grafikler

**Haftalık Görünüm:**
- Isı haritası (heatmap): Son 7 günün tamamlanma durumu
- Kategori bazında başarı oranları (yuvarlak/bar grafik)

**Aylık Görünüm:**
- Takvim tabanlı görünüm (GitHub contribution graph tarzı)
- En iyi gün, en uzun streak, toplam tamamlama sayısı

**Genel İstatistikler:**
- Tüm zamanların en uzun streaki
- Toplam tamamlanan alışkanlık sayısı
- En tutarlı alışkanlık (tamamlanma oranı en yüksek)
- Kategori dağılım grafiği (pasta grafik)

### 4.7 Rozet / Ödül Sistemi (Gamification)

Kullanıcılar belirli başarıları tamamladığında rozet kazanır. Rozetler profil sayfasında görüntülenir.

| Rozet | Koşul |
|---|---|
| 🔥 İlk Alev | İlk alışkanlığını 7 gün üst üste tamamla |
| 💧 Su Savaşçısı | Su içme alışkanlığını 30 gün tamamla |
| 📚 Okuma Gurusu | Okuma alışkanlığını 21 gün tamamla |
| 🏆 Mükemmel Hafta | Bir haftayı %100 tamamla |
| 🌟 Aylık Şampiyon | Bir ayı %90 ve üzeri tamamla |
| ⚡ Hız Treni | 50 günlük streak |
| 🎯 Hedef Avcısı | 10 farklı alışkanlık oluştur |
| 🌈 Çok Yönlü | 5 farklı kategoride alışkanlık tamamla |

- Rozet kazanıldığında uygulama içi kutlama animasyonu (konfeti efekti)
- Bildirim: "Yeni rozet kazandın!" push notification

### 4.8 Hatırlatma / Bildirimler

- Tarayıcı tabanlı push notification (Web Push API)
- Her alışkanlık için ayrı hatırlatma saati
- Günlük özet bildirimi: "Bugün 3 alışkanlığın seni bekliyor"
- Streak tehlike bildirimi: "Streakini kaybetmemek için bugün tamamla!"
- Bildirimler kullanıcı tercihlerinden açılıp kapatılabilir

### 4.9 Haftalık / Aylık Rapor E-postası

- Her Pazartesi sabahı haftalık özet e-postası gönderilir
- Her ayın 1'inde aylık rapor e-postası gönderilir

**E-posta içeriği:**
- Geçen haftanın/ayın tamamlanma oranı
- En iyi ve en kötü alışkanlıklar
- Streak durumu
- Motivasyonel mesaj ve öneri
- "Uygulamaya Git" CTA butonu

- Kullanıcı e-posta raporlarını ayarlardan devre dışı bırakabilir

---

## 5. Sayfalar ve Akışlar

### 5.1 Sayfa Listesi

| Sayfa | Açıklama |
|---|---|
| `/` | Landing page (giriş yapmamış kullanıcılar için) |
| `/kayit` | Kayıt formu |
| `/giris` | Giriş formu |
| `/sifremi-unuttum` | Şifre sıfırlama |
| `/dashboard` | Ana sayfa — günlük alışkanlık listesi |
| `/istatistikler` | Grafikler ve genel istatistikler |
| `/rozetler` | Kazanılan ve kilitli rozetler |
| `/profil` | Profil ve ayarlar |
| `/aliskanlik/yeni` | Yeni alışkanlık oluşturma formu |
| `/aliskanlik/:id` | Alışkanlık detay sayfası |

### 5.2 Kritik Kullanıcı Akışları

**Yeni Kullanıcı Akışı:**
Kayıt → E-posta doğrulama → Onboarding (ilk alışkanlığı oluşturma rehberi) → Dashboard

**Günlük Kullanım Akışı:**
Giriş → Dashboard → Alışkanlıkları işaretle → İstatistiklere bak → Çıkış

**Rozet Kazanma Akışı:**
Koşul tamamlanır → Uygulama içi animasyon → Bildirim → Rozetler sayfasında görünür

---

## 6. Tasarım Rehberi

### 6.1 Genel Ton
- Renkli, enerjik ve motive edici
- Dostane dil: "sen" hitabı, kısa ve net metinler
- Kutlama ve teşvik odaklı mikro-copy (örn: "Harika! Bugün de başardın 🎉")

### 6.2 Renk Paleti (Öneri)
- **Primary:** Canlı mor — `#7C3AED`
- **Secondary:** Parlak turuncu — `#F59E0B`
- **Success:** Yeşil — `#10B981`
- **Danger:** Kırmızı — `#EF4444`
- **Background:** Açık gri — `#F9FAFB`
- **Kart arkaplanı:** Beyaz `#FFFFFF`

### 6.3 Tipografi
- Başlıklar: Kalın, büyük font (örn: Inter Bold)
- Gövde: Okunabilir, orta ağırlık (Inter Regular)

### 6.4 Bileşenler
- Alışkanlık kartları: Yuvarlak köşeli, renkli sol border veya ikon
- Progress bar: Animasyonlu dolma efekti
- Butonlar: Dolgu (filled) primary, hayalet (ghost) secondary
- Başarı animasyonları: Konfeti, emoji patlaması

---

## 7. Teknik Gereksinimler

### 7.1 Frontend
- React.js (önerilen) veya Next.js
- Tailwind CSS ile stilleme
- Recharts veya Chart.js ile grafik bileşenleri
- React Query veya SWR ile veri yönetimi

### 7.2 Backend & Veritabanı
- Node.js + Express veya Next.js API Routes
- PostgreSQL (kullanıcı, alışkanlık, log verileri)
- JWT tabanlı kimlik doğrulama
- Web Push API entegrasyonu (bildirimler için)

### 7.3 E-posta Servisi
- SendGrid veya Resend ile e-posta gönderimi
- Haftalık/aylık rapor için cron job (zamanlanmış görev)

### 7.4 Hosting (Önerilen)
- Frontend + Backend: Vercel veya Render
- Veritabanı: Supabase veya Railway (PostgreSQL)

---

## 8. Veri Modeli (Özet)

### Kullanıcı (users)
```
id, email, password_hash, username, avatar_url, created_at
```

### Alışkanlık (habits)
```
id, user_id, name, category, icon, color, goal_type, goal_value, frequency, reminder_time, created_at
```

### Günlük Log (habit_logs)
```
id, habit_id, user_id, date, completed, progress_value, created_at
```

### Rozetler (badges)
```
id, name, description, condition_type, condition_value, icon
```

### Kullanıcı Rozetleri (user_badges)
```
id, user_id, badge_id, earned_at
```

---

## 9. Öncelik Sıralaması (MVP → V2)

### MVP (İlk Sürüm)
1. Kullanıcı kayıt / giriş sistemi
2. Alışkanlık oluşturma ve düzenleme
3. Günlük takip (tamamlandı/tamamlanmadı)
4. Streak sayacı
5. Basit haftalık istatistik görünümü
6. Kategori sistemi

### V2 (İkinci Sürüm)
7. Rozet / ödül sistemi
8. Detaylı grafikler ve aylık rapor
9. Tarayıcı push bildirimleri
10. Haftalık/aylık e-posta raporu
11. Hedef bazlı sayısal takip (litre, dakika vb.)
12. Onboarding akışı

---

## 10. Başarı Kriterleri

| Metrik | Hedef |
|---|---|
| Günlük aktif kullanıcı oranı | Kayıtlı kullanıcıların %40'ı |
| 7. gün retention | %30 ve üzeri |
| Ortalama alışkanlık tamamlanma oranı | %65 ve üzeri |
| Ortalama streak uzunluğu | 5 gün ve üzeri |

---

*Bu doküman Antigravity geliştirme ekibine iletilmek üzere hazırlanmıştır. Tüm özellikler ve öncelikler proje sahibiyle mutabık kalınarak belirlenmiştir.*
