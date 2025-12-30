const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Basit loglama
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ---- Duyurular ----
app.get("/api/announcements", (req, res) => {
  const { className } = req.query;
  const params = [];
  let where = "";

  if (className) {
    where = "WHERE scope = 'general' OR (scope = 'class' AND className = ?)";
    params.push(className);
  }

  db.all(
    `SELECT * FROM announcements ${where} ORDER BY datetime(createdAt) DESC`,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/announcements", (req, res) => {
  const { title, body, scope, className, createdBy } = req.body;
  const createdAt = new Date().toISOString();

  db.run(
    `
      INSERT INTO announcements (title, body, scope, className, createdAt, createdBy)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [title, body || "", scope, className || null, createdAt, createdBy || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.post("/api/announcements/:id/read", (req, res) => {
  const { userId } = req.body;
  const { id } = req.params;
  const readAt = new Date().toISOString();

  // userId yoksa geçici olarak 1 kullan (ileride auth eklenince düzeltilecek)
  const finalUserId = userId || 1;

  db.run(
    `
      INSERT OR IGNORE INTO announcement_reads (announcementId, userId, readAt)
      VALUES (?, ?, ?)
    `,
    [id, finalUserId, readAt],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, success: true });
    }
  );
});

// ---- Devamsızlık ----
app.get("/api/attendance", (req, res) => {
  const { studentId, className, from, to } = req.query;
  const where = [];
  const params = [];

  if (studentId) {
    where.push("a.studentId = ?");
    params.push(studentId);
  }
  if (className) {
    where.push("s.className = ?");
    params.push(className);
  }
  if (from) {
    where.push("date(a.date) >= date(?)");
    params.push(from);
  }
  if (to) {
    where.push("date(a.date) <= date(?)");
    params.push(to);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  db.all(
    `
      SELECT a.id, a.studentId, s.fullName AS studentName, s.className,
             a.date, 
             CASE WHEN a.status = 'present' THEN 'present' 
                  WHEN a.status = 'absent' THEN 'absent'
                  WHEN a.status = 'var' THEN 'present'
                  WHEN a.status = 'yok' THEN 'absent'
                  ELSE a.status END AS status,
             a.type
      FROM attendance a
      LEFT JOIN students s ON s.id = a.studentId
      ${whereSql}
      ORDER BY date(a.date) DESC
    `,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows || []);
    }
  );
});

app.post("/api/attendance", (req, res) => {
  const { studentId, date, status, type, createdBy } = req.body;

  db.run(
    `
      INSERT INTO attendance (studentId, date, status, type, createdBy)
      VALUES (?, ?, ?, ?, ?)
    `,
    [studentId, date, status, type || null, createdBy || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// ---- Yemek ----
app.get("/api/meals", (req, res) => {
  const { date } = req.query;
  const params = [];
  let where = "";

  if (date) {
    where = "WHERE date = ?";
    params.push(date);
  }

  db.all(
    `SELECT * FROM meals ${where} ORDER BY date(date) DESC`,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/meals", (req, res) => {
  const { date, menu } = req.body;
  db.run(
    `
      INSERT INTO meals (date, menu)
      VALUES (?, ?)
    `,
    [date, menu],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// ---- Anketler (basit) ----
app.get("/api/surveys", (_req, res) => {
  db.all(`SELECT * FROM surveys ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/surveys", (req, res) => {
  const { title, description, type, options, startDate, endDate } = req.body;
  db.run(
    `
      INSERT INTO surveys (title, description, type, options, startDate, endDate)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      title,
      description || "",
      type,
      options ? JSON.stringify(options) : null,
      startDate || null,
      endDate || null,
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// ---- Toplantılar (basit) ----
app.get("/api/meetings", (_req, res) => {
  db.all(
    `SELECT * FROM meetings ORDER BY date(date) DESC, time DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/meetings", (req, res) => {
  const { title, description, date, time, place, createdBy } = req.body;
  db.run(
    `
      INSERT INTO meetings (title, description, date, time, place, createdBy)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [title, description || "", date, time, place || "", createdBy || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

// ---- Kullanıcı ve öğrenci (çok basit, demo amaçlı) ----
app.post("/api/users", (req, res) => {
  const { role, fullName, email, phone, passwordHash } = req.body;
  db.run(
    `
      INSERT INTO users (role, fullName, email, phone, passwordHash)
      VALUES (?, ?, ?, ?, ?)
    `,
    [role, fullName, email || null, phone || null, passwordHash || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.post("/api/students", (req, res) => {
  const { fullName, className, parentId } = req.body;
  db.run(
    `
      INSERT INTO students (fullName, className, parentId)
      VALUES (?, ?, ?)
    `,
    [fullName, className, parentId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.get("/api/students", (req, res) => {
  const { parentId, className } = req.query;
  const where = [];
  const params = [];

  if (parentId) {
    where.push("parentId = ?");
    params.push(parentId);
  }
  if (className) {
    where.push("className = ?");
    params.push(className);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  db.all(`SELECT * FROM students ${whereSql}`, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ---- Anket cevaplama ve sonuçlar ----
app.post("/api/surveys/:id/answer", (req, res) => {
  const { id } = req.params;
  const { userId, answer } = req.body;
  const answeredAt = new Date().toISOString();

  db.run(
    `INSERT OR REPLACE INTO survey_answers (surveyId, userId, answer, answeredAt)
     VALUES (?, ?, ?, ?)`,
    [id, userId, answer, answeredAt],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, success: true });
    }
  );
});

app.get("/api/surveys/:id/results", (req, res) => {
  const { id } = req.params;
  
  db.get(`SELECT * FROM surveys WHERE id = ?`, [id], (err, survey) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!survey) return res.status(404).json({ error: "Anket bulunamadı" });

    db.all(
      `SELECT answer, COUNT(*) as count FROM survey_answers WHERE surveyId = ? GROUP BY answer`,
      [id],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.get(`SELECT COUNT(*) as total FROM survey_answers WHERE surveyId = ?`, [id], (err, totalRow) => {
          if (err) return res.status(500).json({ error: err.message });
          
          res.json({
            survey,
            results: results || [],
            totalAnswers: totalRow.total || 0,
          });
        });
      }
    );
  });
});

app.get("/api/surveys/:id/answered", (req, res) => {
  const { id } = req.params;
  const { userId } = req.query;
  
  db.get(
    `SELECT * FROM survey_answers WHERE surveyId = ? AND userId = ?`,
    [id, userId],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ answered: !!row, answer: row?.answer || null });
    }
  );
});

// ---- Toplantı katılım durumu ----
app.post("/api/meetings/:id/attendance", (req, res) => {
  const { id } = req.params;
  const { userId, status } = req.body;
  const updatedAt = new Date().toISOString();

  db.run(
    `INSERT OR REPLACE INTO meeting_attendance (meetingId, userId, status, updatedAt)
     VALUES (?, ?, ?, ?)`,
    [id, userId, status, updatedAt],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, success: true });
    }
  );
});

app.get("/api/meetings/:id/attendance", (req, res) => {
  const { id } = req.params;
  
  db.all(
    `SELECT ma.*, u.fullName 
     FROM meeting_attendance ma
     JOIN users u ON u.id = ma.userId
     WHERE ma.meetingId = ?`,
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// ---- Öğretmen sınıf listesi ----
app.get("/api/classes/:className/students", (req, res) => {
  const { className } = req.params;
  
  db.all(
    `SELECT * FROM students WHERE className = ? ORDER BY fullName`,
    [className],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows || []);
    }
  );
});

// ---- Toplu devamsızlık girişi (öğretmen için) ----
app.post("/api/attendance/bulk", (req, res) => {
  const { date, className, records, createdBy } = req.body; // records: [{studentId, status, type}]
  
  const stmt = db.prepare(`
    INSERT INTO attendance (studentId, date, status, type, createdBy)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const errors = [];
  let successCount = 0;
  const attendanceIds = [];
  
  let completed = 0;
  const total = records.length;
  
  records.forEach((record, index) => {
    stmt.run(
      [record.studentId, date, record.status, record.type || null, createdBy],
      function (err) {
        if (err) {
          errors.push({ index, error: err.message });
        } else {
          successCount++;
          attendanceIds.push({ id: this.lastID, studentId: record.studentId, status: record.status });
        }
        
        completed++;
        if (completed === total) {
          // Tüm kayıtlar tamamlandıktan sonra bildirimleri oluştur
          attendanceIds.forEach((att) => {
            if (att.status === "absent") {
              db.get(`SELECT parentId FROM students WHERE id = ?`, [att.studentId], (err, student) => {
                if (!err && student && student.parentId) {
                  const dateStr = new Date(date).toLocaleDateString("tr-TR");
                  db.run(
                    `INSERT INTO notifications (userId, type, title, message, createdAt, relatedId)
                     VALUES (?, 'attendance', 'Devamsızlık Bildirimi', 
                     ?, datetime('now'), ?)`,
                    [student.parentId, `${dateStr} tarihinde çocuğunuz devamsızlık yapmıştır.`, att.id]
                  );
                }
              });
            }
          });
          
          stmt.finalize((finalErr) => {
            if (finalErr) return res.status(500).json({ error: finalErr.message });
            res.status(201).json({ successCount, errors });
          });
        }
      }
    );
  });
  
  if (total === 0) {
    res.status(400).json({ error: "Kayıt bulunamadı" });
  }
});

// ---- Yemek yeme kayıtları ----
app.post("/api/meals/:id/attendance", (req, res) => {
  const { id } = req.params;
  const { studentId, ate, createdBy } = req.body;
  const meal = db.get(`SELECT date FROM meals WHERE id = ?`, [id]);
  
  db.run(
    `INSERT OR REPLACE INTO meal_attendance (studentId, mealId, date, ate, createdBy)
     VALUES (?, ?, (SELECT date FROM meals WHERE id = ?), ?, ?)`,
    [studentId, id, id, ate ? 1 : 0, createdBy],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, success: true });
    }
  );
});

app.get("/api/meals/:id/attendance", (req, res) => {
  const { id } = req.params;
  
  db.all(
    `SELECT ma.*, s.fullName, s.className 
     FROM meal_attendance ma
     JOIN students s ON s.id = ma.studentId
     WHERE ma.mealId = ?`,
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// ---- Devamsızlık raporları ----
app.get("/api/reports/attendance", (req, res) => {
  const { className, from, to, studentId } = req.query;
  const where = [];
  const params = [];
  
  if (studentId) {
    where.push("a.studentId = ?");
    params.push(studentId);
  }
  if (className) {
    where.push("s.className = ?");
    params.push(className);
  }
  if (from) {
    where.push("date(a.date) >= date(?)");
    params.push(from);
  }
  if (to) {
    where.push("date(a.date) <= date(?)");
    params.push(to);
  }
  
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  
  // Toplam devamsızlık sayısı
  db.all(
    `SELECT 
      s.id as studentId,
      s.fullName,
      s.className,
      COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as totalAbsent,
      COUNT(CASE WHEN a.status = 'absent' AND a.type = 'excused' THEN 1 END) as excusedAbsent,
      COUNT(CASE WHEN a.status = 'absent' AND a.type = 'unexcused' THEN 1 END) as unexcusedAbsent
     FROM students s
     LEFT JOIN attendance a ON a.studentId = s.id ${whereSql ? "AND " + whereSql.replace("WHERE ", "") : ""}
     ${whereSql && !studentId && !className ? "WHERE 1=1" : ""}
     ${studentId || className ? whereSql : ""}
     GROUP BY s.id, s.fullName, s.className
     ORDER BY totalAbsent DESC`,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// ---- Bildirimler ----
app.get("/api/notifications", (req, res) => {
  const { userId } = req.query;
  
  if (!userId) return res.status(400).json({ error: "userId gerekli" });
  
  db.all(
    `SELECT * FROM notifications 
     WHERE userId = ? 
     ORDER BY datetime(createdAt) DESC 
     LIMIT 50`,
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/notifications/:id/read", (req, res) => {
  const { id } = req.params;
  
  db.run(
    `UPDATE notifications SET read = 1 WHERE id = ?`,
    [id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// ---- Login (basit) ----
app.post("/api/auth/login", (req, res) => {
  const { email, password, role } = req.body;
  
  // Basit demo - gerçekte şifre hash kontrolü yapılmalı
  db.get(
    `SELECT id, role, fullName, email FROM users WHERE email = ?`,
    [email],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(401).json({ error: "Kullanıcı bulunamadı" });

      // Rol kontrolü - seçilen rol ile eşleşmiyorsa uyarı döndür
      if (role && user.role !== role) {
        return res
          .status(401)
          .json({ error: "Bu e-posta için farklı bir rol seçtiniz." });
      }
      
      // Demo için şifre kontrolü yok - gerçekte bcrypt kullanılmalı
      res.json({ user, token: "demo-token" });
    }
  );
});

app.get("/api/auth/me", (req, res) => {
  const { userId } = req.query;
  
  if (!userId) return res.status(401).json({ error: "Oturum bulunamadı" });
  
  db.get(
    `SELECT id, role, fullName, email, phone FROM users WHERE id = ?`,
    [userId],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı" });
      
      // Öğrenci bilgilerini de getir (veli ise)
      if (user.role === "parent") {
        db.all(
          `SELECT * FROM students WHERE parentId = ?`,
          [user.id],
          (err, students) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ ...user, students: students || [] });
          }
        );
      } else {
        res.json(user);
      }
    }
  );
});

// Sağlık kontrolü
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
  console.log("Database initialized");
});



