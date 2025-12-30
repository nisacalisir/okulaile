const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "data.db");
const db = new sqlite3.Database(dbPath);

// Tablolar: kullanıcı, öğrenci, devamsızlık, yemek, duyuru, anket, toplantı
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,              -- parent / teacher / admin
      fullName TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      passwordHash TEXT                -- basitlik için burada, gerçekte güçlü hash gerekir
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      className TEXT NOT NULL,
      parentId INTEGER NOT NULL,
      FOREIGN KEY (parentId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER NOT NULL,
      date TEXT NOT NULL,              -- ISO: YYYY-MM-DD
      status TEXT NOT NULL,            -- var / yok
      type TEXT,                       -- özürlü / özürsüz
      createdBy INTEGER,               -- öğretmen / admin
      FOREIGN KEY (studentId) REFERENCES students(id),
      FOREIGN KEY (createdBy) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      menu TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT,
      scope TEXT NOT NULL,             -- general / class
      className TEXT,                  -- sadece sınıf duyurusunda
      createdAt TEXT NOT NULL,
      createdBy INTEGER,
      FOREIGN KEY (createdBy) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS announcement_reads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      announcementId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      readAt TEXT NOT NULL,
      FOREIGN KEY (announcementId) REFERENCES announcements(id),
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS surveys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,              -- choice / yesno
      options TEXT,                    -- JSON string (çoktan seçmeli)
      startDate TEXT,
      endDate TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS survey_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surveyId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      answer TEXT NOT NULL,
      answeredAt TEXT NOT NULL,
      FOREIGN KEY (surveyId) REFERENCES surveys(id),
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      place TEXT,
      createdBy INTEGER,
      FOREIGN KEY (createdBy) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS meeting_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meetingId INTEGER NOT NULL,
      userId INTEGER NOT NULL,
      status TEXT NOT NULL,            -- going / not_going / maybe
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (meetingId) REFERENCES meetings(id),
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Yemek yeme kayıtları
  db.run(`
    CREATE TABLE IF NOT EXISTS meal_attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      studentId INTEGER NOT NULL,
      mealId INTEGER NOT NULL,
      date TEXT NOT NULL,
      ate BOOLEAN NOT NULL DEFAULT 1,   -- 1: yedi, 0: yemedi
      createdBy INTEGER,
      FOREIGN KEY (studentId) REFERENCES students(id),
      FOREIGN KEY (mealId) REFERENCES meals(id),
      FOREIGN KEY (createdBy) REFERENCES users(id)
    )
  `);

  // Öğretmen-sınıf ilişkisi
  db.run(`
    CREATE TABLE IF NOT EXISTS teacher_classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      teacherId INTEGER NOT NULL,
      className TEXT NOT NULL,
      FOREIGN KEY (teacherId) REFERENCES users(id)
    )
  `);

  // Bildirimler
  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      type TEXT NOT NULL,              -- attendance / survey / meeting / meal
      title TEXT NOT NULL,
      message TEXT,
      read BOOLEAN DEFAULT 0,
      createdAt TEXT NOT NULL,
      relatedId INTEGER,               -- ilgili kayıt ID (attendance, survey vb.)
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);
});

module.exports = db;



