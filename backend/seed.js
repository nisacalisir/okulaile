const db = require("./db");

// Örnek veri ekleme
db.serialize(() => {
  // Örnek kullanıcılar
  db.run(`
    INSERT OR IGNORE INTO users (id, role, fullName, email) 
    VALUES 
    (1, 'parent', 'Ahmet Yılmaz', 'ahmet@example.com'),
    (2, 'teacher', 'Ayşe Öğretmen', 'ayse@example.com'),
    (3, 'admin', 'Okul Müdürü', 'mudur@example.com')
  `);

  // Örnek öğrenci
  db.run(`
    INSERT OR IGNORE INTO students (id, fullName, className, parentId) 
    VALUES (1, 'Mehmet Yılmaz', '3-A', 1)
  `);

  // Örnek duyuru
  db.run(`
    INSERT OR IGNORE INTO announcements (id, title, body, scope, className, createdAt, createdBy) 
    VALUES 
    (1, 'Okul Aile Birliği Toplantısı', 'Sayın veliler, 25 Aralık 2025 tarihinde okul aile birliği toplantısı yapılacaktır.', 'general', NULL, datetime('now'), 3),
    (2, '3-A Sınıfı Gezi Bilgilendirmesi', '3-A sınıfı öğrencileri için müze gezisi düzenlenecektir.', 'class', '3-A', datetime('now'), 2)
  `);

  // Örnek yemek menüsü
  db.run(`
    INSERT OR IGNORE INTO meals (id, date, menu) 
    VALUES 
    (1, date('now'), 'Mercimek çorbası, Fırında tavuk, Pilav, Salata, Meyve'),
    (2, date('now', '+1 day'), 'Tarhana çorbası, Köfte, Makarna, Yoğurt, Tatlı')
  `);

  // Örnek devamsızlık
  db.run(`
    INSERT OR IGNORE INTO attendance (id, studentId, date, status, type, createdBy) 
    VALUES 
    (1, 1, date('now', '-2 days'), 'absent', 'unexcused', 2),
    (2, 1, date('now', '-1 days'), 'present', NULL, 2)
  `);

  console.log("✅ Örnek veriler eklendi!");
  console.log("Kullanıcılar: Veli (1), Öğretmen (2), Admin (3)");
  console.log("Öğrenci: Mehmet Yılmaz (ID: 1, Sınıf: 3-A)");
});


