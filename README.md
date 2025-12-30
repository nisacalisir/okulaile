# 🏫 Okul Aile Birliği Portalı

Okul ile veliler arasındaki iletişimi güçlendirmek ve Okul Aile Birliği süreçlerini dijitalleştirmek için geliştirilmiş modern bir web uygulaması.

## ✨ Özellikler

### 📢 Duyuru Sistemi
- Genel ve sınıf bazlı duyurular
- Okundu bilgisi takibi
- Bildirim gönderimi

### 📝 Anket Sistemi
- Çoktan seçmeli ve evet-hayır anketler
- Tarihli anketler (başlangıç/bitiş)
- Katılım oranı ve sonuç raporları

### 📅 Toplantı Takvimi
- Toplantı oluşturma ve yönetimi
- Katılım durumu takibi (Katılıyorum/Katılmıyorum/Belki)
- Hatırlatma bildirimleri

### 📌 Devamsızlık Sistemi
- Günlük devamsızlık girişi (öğretmen)
- Özürlü/özürsüz devamsızlık ayrımı
- Veli için devamsızlık takibi
- Yönetim için detaylı raporlar ve istatistikler

### 🍽️ Yemek Bilgileri
- Günlük/haftalık menü görüntüleme
- Menü yönetimi (yönetim)

### 🔔 Bildirimler
- Devamsızlık bildirimleri (otomatik)
- Anket ve toplantı bildirimleri
- Okunmamış bildirim sayısı

## 🚀 Kurulum

Detaylı kurulum talimatları için [KURULUM_TALIMATLARI.md](./KURULUM_TALIMATLARI.md) dosyasına bakın.

### Hızlı Başlangıç

1. **Backend'i başlat:**
   ```bash
   cd backend
   npm install
   npm start
   ```

2. **Örnek verileri ekle (isteğe bağlı):**
   ```bash
   node seed.js
   ```

3. **Frontend'i aç:**
   - `frontend/index.html` dosyasını tarayıcıda aç

## 👥 Kullanıcı Rolleri

### 👨‍👩‍👧 Veli
- Duyuruları görür ve okundu işaretler
- Anketlere katılır
- Toplantı tarihlerini görür ve katılım durumu belirtir
- Çocuğunun devamsızlık bilgilerini takip eder
- Yemek bilgilerini görüntüler
- Bildirimleri görüntüler

### 👩‍🏫 Öğretmen
- Sınıf duyurusu yapar
- Devamsızlık girişi yapar (sınıf listesi ile)
- Toplantı önerir

### 🏫 Yönetim / Okul Aile Birliği
- Tüm verileri görüntüler
- Anket, toplantı ve yemek sistemini yönetir
- Devamsızlık raporlarını alır
- İstatistikleri görüntüler

## 🧪 Test Hesapları

Uygulamada hazır test hesapları bulunmaktadır:

- **Veli**: `ahmet@example.com`
- **Öğretmen**: `ayse@example.com`
- **Yönetim**: `mudur@example.com`

Şifre: Herhangi bir değer (demo amaçlı)

## 🛠️ Teknolojiler

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Veritabanı**: SQLite
- **API**: RESTful API

## 📁 Proje Yapısı

```
okulailebirliği/
├── backend/
│   ├── db.js          # Veritabanı şeması ve bağlantı
│   ├── server.js       # Express API sunucusu
│   ├── seed.js        # Örnek veri ekleme scripti
│   └── package.json   # Backend bağımlılıkları
├── frontend/
│   ├── index.html     # Ana HTML dosyası
│   ├── app.js         # Frontend JavaScript
│   └── styles.css     # Stil dosyası
├── .gitignore
├── README.md
└── KURULUM_TALIMATLARI.md
```

## 📝 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 👨‍💻 Geliştirici

Okul Aile Birliği Portalı - 2025


