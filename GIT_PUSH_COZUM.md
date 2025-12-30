# Git Push Hatası Çözümü

Eğer `error: failed to push some refs to 'origin'` hatası alıyorsan, aşağıdaki çözümlerden birini dene:

## Çözüm 1: Remote'daki değişiklikleri önce çek (Önerilen)

```cmd
git pull origin main --allow-unrelated-histories
```

Eğer merge conflict olursa, çöz ve sonra:
```cmd
git add .
git commit -m "Merge remote changes"
git push -u origin main
```

## Çözüm 2: Force Push (Dikkatli kullan!)

Eğer remote'daki dosyaları silmek istiyorsan (tüm geçmişi siler):
```cmd
git push -u origin main --force
```

## Çözüm 3: Remote'u silip yeniden ekle

```cmd
git remote remove origin
git remote add origin https://github.com/bedirhansakalar/Okul-aile-birli-i-.git
git push -u origin main
```

**Not:** Force push yapmadan önce remote'daki dosyaların önemli olmadığından emin ol!

