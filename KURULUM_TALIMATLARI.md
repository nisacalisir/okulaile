# 🚀 Okul Aile Birliği Uygulaması - Kurulum Talimatları

## 1️⃣ Node.js Kurulumu (Backend için gerekli)

### Windows için:
1. **https://nodejs.org/** adresine git
2. **LTS (Long Term Support)** sürümünü indir (örneğin: v20.x.x)
3. İndirilen `.msi` dosyasını çalıştır ve kurulum sihirbazını takip et
4. Kurulum tamamlandıktan sonra **PowerShell'i kapatıp yeniden aç**
5. Kontrol et:
   ```powershell
   node -v    # v20.x.x gibi bir sürüm numarası görmeli
   npm -v     # 10.x.x gibi bir sürüm numarası görmeli
   ```

---

## 2️⃣ Backend'i Çalıştırma

### Adımlar:
```powershell
# Proje klasörüne git
cd "C:\Users\isamu\OneDrive\Desktop\okulailebirliği\backend"

# Bağımlılıkları yükle (sadece ilk seferde)
npm install

# Sunucuyu başlat
npm start
```

### Başarılı olursa göreceksin:
```
API server running on http://localhost:4000
Database initialized
```

### Test et:
Tarayıcıda şu adresi aç: **http://localhost:4000/health**

Eğer `{ "status": "ok" }` görüyorsan backend çalışıyor! ✅

---

## 3️⃣ Frontend'i Test Etme

### Şu an için (Node.js olmadan):
1. `frontend` klasörüne git
2. `index.html` dosyasını **çift tıkla**
3. Tarayıcıda açılacak ve arayüzü görebilirsin

### İleride (Node.js kurduktan sonra):
```powershell
cd frontend
npm install
npm run dev
```
Bu komutlar frontend'i geliştirme modunda çalıştırır (hot reload ile).

---

## 4️⃣ API Test Etme

### Tarayıcıdan:
- **GET istekleri** için direkt tarayıcıda açabilirsin:
  - http://localhost:4000/api/meals
  - http://localhost:4000/api/announcements

### Postman / Insomnia ile:
- **POST istekleri** için:
  - URL: `http://localhost:4000/api/meals`
  - Method: `POST`
  - Headers: `Content-Type: application/json`
  - Body (JSON):
    ```json
    {
      "date": "2025-12-24",
      "menu": "Mercimek çorbası, Fırında tavuk, Pilav, Salata, Meyve"
    }
    ```

---

## 5️⃣ Sorun Giderme

### "node is not recognized" hatası:
- Node.js kurulu değil veya PATH'e eklenmemiş
- Çözüm: Node.js'i yeniden kur ve PowerShell'i kapatıp aç

### "npm install" hataları:
- İnternet bağlantını kontrol et
- Antivirus/firewall npm'i engelliyor olabilir

### Port 4000 zaten kullanılıyor:
- Başka bir uygulama 4000 portunu kullanıyor
- `backend/server.js` dosyasında port numarasını değiştirebilirsin

---

## 📝 Notlar

- **Veritabanı**: SQLite kullanılıyor, `backend/school.db` dosyası otomatik oluşur
- **CORS**: Frontend ve backend farklı portlarda çalışacak, CORS ayarları yapıldı
- **İlk veri**: Veritabanı boş başlar, API üzerinden veri ekleyebilirsin



