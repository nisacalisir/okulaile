# Git Commit Komutları

Aşağıdaki komutları **yeni bir CMD veya PowerShell penceresinde** sırayla çalıştır:

```cmd
cd C:\Users\isamu\OneDrive\Desktop\okulailebirliği

git init
git add .
git commit -m "İlk commit: Okul Aile Birliği Portalı - Tüm modüller tamamlandı

- Login sistemi eklendi
- Modern UI/UX tasarımı
- Duyuru sistemi (genel/sınıf bazlı, okundu takibi)
- Anket sistemi (cevaplama, sonuç görüntüleme, katılım oranı)
- Toplantı sistemi (katılım durumu, hatırlatma)
- Devamsızlık sistemi (öğretmen yoklama, veli takip, raporlar)
- Yemek bilgileri (menü yönetimi)
- Bildirim sistemi
- Raporlar ve istatistikler"

git remote add origin https://github.com/bedirhansakalar/Okul-aile-birli-i-.git
git branch -M main
git push -u origin main
```

**Not:** Eğer `git` komutu hala çalışmıyorsa:
1. Tüm terminal pencerelerini kapat
2. Başlat menüsünden **yeni bir CMD** aç
3. Yukarıdaki komutları tekrar dene

Eğer hala çalışmıyorsa, Git kurulumunu kontrol et:
- Git'in kurulu olduğundan emin ol
- Kurulum sırasında "Add to PATH" seçeneğinin işaretli olduğundan emin ol


