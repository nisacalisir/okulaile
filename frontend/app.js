// ============================================
// OKUL AİLE BİRLİĞİ PORTALI - FRONTEND
// ============================================

const API_BASE = "http://localhost:4000/api";
let currentUser = null;
let currentView = "dashboard";

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  // Login form
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);

    // Test login buttons (web için hızlı giriş)
    document.querySelectorAll(".btn-test").forEach((btn) => {
      btn.addEventListener("click", () => {
        const email = btn.getAttribute("data-email");
        document.getElementById("login-email").value = email;
        document.getElementById("login-password").value = "test1234";
      });
    });
  }

  // Logout
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  // Navigation
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const view = item.getAttribute("data-view");
      navigateTo(view);
    });
  });

  // Check if already logged in
  const savedUser = localStorage.getItem("user");
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      showApp();
    } catch (e) {
      localStorage.removeItem("user");
    }
  }
});

// ============================================
// AUTHENTICATION
// ============================================

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
   const selectedRole = document.getElementById("login-role").value;

  try {
    // Önce backend'in çalışıp çalışmadığını kontrol et
    const healthCheck = await fetch("http://localhost:4000/health").catch(() => null);
    if (!healthCheck || !healthCheck.ok) {
      alert("⚠️ Backend çalışmıyor!\n\nLütfen backend'i başlatın:\n1. CMD açın\n2. cd backend\n3. npm start\n\nBackend çalıştıktan sonra tekrar deneyin.");
      return;
    }

    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role: selectedRole }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      try {
        const errorData = JSON.parse(errorText);
        alert(errorData.error || "Giriş başarısız");
      } catch {
        alert("Backend hatası: " + errorText.substring(0, 100));
      }
      return;
    }

    const data = await response.json();
    if (data.user) {
      // Rolü giriş ekranında seçilen role göre güncelle
      currentUser = { ...data.user, role: selectedRole };
      localStorage.setItem("user", JSON.stringify(currentUser));
      showApp();
    } else {
      alert("Kullanıcı bilgisi alınamadı");
    }
  } catch (error) {
    if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
      alert("⚠️ Backend'e bağlanılamıyor!\n\nBackend'in çalıştığından emin olun:\n1. CMD'de 'cd backend' yazın\n2. 'npm start' yazın\n3. 'API server running on http://localhost:4000' mesajını görün\n4. Sonra tekrar deneyin.");
    } else {
      alert("Bağlantı hatası: " + error.message);
    }
  }
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem("user");
  document.getElementById("login-screen").style.display = "flex";
  document.getElementById("app").style.display = "none";
}

function showApp() {
  document.getElementById("login-screen").style.display = "none";
  document.getElementById("app").style.display = "flex";
  updateUserInfo();
  navigateTo("dashboard");
  loadNotifications();
}

function updateUserInfo() {
  if (!currentUser) return;
  document.getElementById("user-name").textContent = currentUser.fullName;
  document.getElementById("user-role").textContent =
    currentUser.role === "parent"
      ? "Veli"
      : currentUser.role === "teacher"
      ? "Öğretmen"
      : "Yönetim";

  // Reports nav sadece admin için
  if (currentUser.role === "admin") {
    document.getElementById("reports-nav").style.display = "flex";
  }
}

// ============================================
// NAVIGATION
// ============================================

function navigateTo(view) {
  currentView = view;
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active");
    if (item.getAttribute("data-view") === view) {
      item.classList.add("active");
    }
  });

  document.getElementById("page-title").textContent = getPageTitle(view);
  renderView(view);
}

function getPageTitle(view) {
  const titles = {
    dashboard: "Dashboard",
    announcements: "Duyurular",
    surveys: "Anketler",
    meetings: "Toplantılar",
    attendance: "Devamsızlık",
    meals: "Yemek Bilgileri",
    notifications: "Bildirimler",
    reports: "Raporlar",
  };
  return titles[view] || "Dashboard";
}

// ============================================
// API HELPERS
// ============================================

async function fetchAPI(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// ============================================
// DASHBOARD
// ============================================

async function renderDashboard() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const [announcements, surveys, meetings, notifications] = await Promise.all([
      fetchAPI("/announcements").catch(() => []),
      fetchAPI("/surveys").catch(() => []),
      fetchAPI("/meetings").catch(() => []),
      fetchAPI(`/notifications?userId=${currentUser.id}`).catch(() => []),
    ]);

    const unreadNotifications = notifications.filter((n) => !n.read).length;
    const recentAnnouncements = announcements.slice(0, 3);
    const activeSurveys = surveys.filter((s) => {
      const now = new Date();
      const start = s.startDate ? new Date(s.startDate) : null;
      const end = s.endDate ? new Date(s.endDate) : null;
      return (!start || now >= start) && (!end || now <= end);
    });

    container.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">${announcements.length}</div>
          <div class="stat-label">Toplam Duyuru</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${activeSurveys.length}</div>
          <div class="stat-label">Aktif Anket</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${meetings.length}</div>
          <div class="stat-label">Toplantı</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${unreadNotifications}</div>
          <div class="stat-label">Okunmamış Bildirim</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <div class="card-title">Son Duyurular</div>
          </div>
          <div class="card-body">
            ${
              recentAnnouncements.length === 0
                ? '<p class="empty-state">Henüz duyuru yok</p>'
                : recentAnnouncements
                    .map(
                      (a) => `
              <div style="padding: 1rem; border-bottom: 1px solid var(--border);">
                <div style="font-weight: 600; margin-bottom: 0.5rem;">${a.title}</div>
                <div style="font-size: 0.85rem; color: var(--text-light);">
                  ${new Date(a.createdAt).toLocaleDateString("tr-TR")} • 
                  ${a.scope === "general" ? "Genel" : a.className}
                </div>
              </div>
            `
                    )
                    .join("")
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Aktif Anketler</div>
          </div>
          <div class="card-body">
            ${
              activeSurveys.length === 0
                ? '<p class="empty-state">Aktif anket yok</p>'
                : activeSurveys
                    .slice(0, 3)
                    .map(
                      (s) => `
              <div style="padding: 1rem; border-bottom: 1px solid var(--border);">
                <div style="font-weight: 600; margin-bottom: 0.5rem;">${s.title}</div>
                <div style="font-size: 0.85rem; color: var(--text-light);">
                  ${s.endDate ? `Bitiş: ${new Date(s.endDate).toLocaleDateString("tr-TR")}` : "Süresiz"}
                </div>
              </div>
            `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

// ============================================
// ANNOUNCEMENTS
// ============================================

async function renderAnnouncements() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const announcements = await fetchAPI("/announcements");
    const readIds = await fetchAPI(
      `/announcements?userId=${currentUser.id}`
    ).catch(() => []);

    container.innerHTML = "";

    // Create announcement form (teacher/admin)
    if (currentUser.role === "teacher" || currentUser.role === "admin") {
      const createCard = document.createElement("div");
      createCard.className = "card";
      createCard.innerHTML = `
        <div class="card-header">
          <div class="card-title">Yeni Duyuru Oluştur</div>
        </div>
        <div class="card-body">
          <form id="announcement-form" class="form-group" style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label>Başlık</label>
              <input type="text" id="ann-title" required />
            </div>
            <div class="form-group">
              <label>İçerik</label>
              <textarea id="ann-body" rows="4" required></textarea>
            </div>
            <div class="form-group">
              <label>Kapsam</label>
              <select id="ann-scope">
                <option value="general">Genel (Tüm Veliler)</option>
                <option value="class">Sınıf Bazlı</option>
              </select>
            </div>
            <div class="form-group" id="ann-class-group" style="display: none;">
              <label>Sınıf</label>
              <input type="text" id="ann-class" placeholder="Örn: 3-A" />
            </div>
            <button type="submit" class="btn btn-primary">Yayınla</button>
          </form>
        </div>
      `;
      container.appendChild(createCard);

      document.getElementById("ann-scope").addEventListener("change", (e) => {
        document.getElementById("ann-class-group").style.display =
          e.target.value === "class" ? "block" : "none";
      });

      document
        .getElementById("announcement-form")
        .addEventListener("submit", async (e) => {
          e.preventDefault();
          try {
            await fetchAPI("/announcements", {
              method: "POST",
              body: JSON.stringify({
                title: document.getElementById("ann-title").value,
                body: document.getElementById("ann-body").value,
                scope: document.getElementById("ann-scope").value,
                className:
                  document.getElementById("ann-scope").value === "class"
                    ? document.getElementById("ann-class").value
                    : null,
                createdBy: currentUser.id,
              }),
            });
            alert("Duyuru oluşturuldu!");
            renderAnnouncements();
          } catch (error) {
            alert("Hata: " + error.message);
          }
        });
    }

    // List announcements
    if (announcements.length === 0) {
      container.innerHTML +=
        '<div class="card"><div class="card-body empty-state">Henüz duyuru yok</div></div>';
      return;
    }

    announcements.forEach((ann) => {
      const card = document.createElement("div");
      card.className = "card";
      const date = new Date(ann.createdAt).toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      card.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-title">${ann.title}</div>
            <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.25rem;">
              ${date} • ${ann.scope === "general" ? "Genel" : ann.className}
            </div>
          </div>
          <span class="status-badge ${
            ann.scope === "general" ? "status-info" : "status-warning"
          }">${ann.scope === "general" ? "Genel" : ann.className}</span>
        </div>
        <div class="card-body">
          ${ann.body || "İçerik yok"}
        </div>
        ${
          currentUser.role === "parent"
            ? `<div class="card-footer" style="padding-top: 1rem; border-top: 1px solid var(--border);">
                <button onclick="markAnnouncementRead(${ann.id})" class="btn btn-primary">Okudum</button>
              </div>`
            : ""
        }
      `;
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

async function markAnnouncementRead(id) {
  try {
    await fetchAPI(`/announcements/${id}/read`, {
      method: "POST",
      body: JSON.stringify({ userId: currentUser.id }),
    });
    alert("Okundu olarak işaretlendi!");
    renderAnnouncements();
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

// ============================================
// SURVEYS
// ============================================

async function renderSurveys() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const surveys = await fetchAPI("/surveys");

    container.innerHTML = "";

    // Create survey form (admin)
    if (currentUser.role === "admin") {
      const createCard = document.createElement("div");
      createCard.className = "card";
      createCard.innerHTML = `
        <div class="card-header">
          <div class="card-title">Yeni Anket Oluştur</div>
        </div>
        <div class="card-body">
          <form id="survey-form" style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label>Başlık</label>
              <input type="text" id="survey-title" required />
            </div>
            <div class="form-group">
              <label>Açıklama</label>
              <textarea id="survey-description" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Anket Türü</label>
              <select id="survey-type">
                <option value="yesno">Evet/Hayır</option>
                <option value="choice">Çoktan Seçmeli</option>
              </select>
            </div>
            <div class="form-group" id="survey-options-group" style="display: none;">
              <label>Seçenekler (virgülle ayırın)</label>
              <input type="text" id="survey-options" placeholder="Örn: Seçenek 1, Seçenek 2, Seçenek 3" />
            </div>
            <div class="form-group">
              <label>Başlangıç Tarihi (opsiyonel)</label>
              <input type="date" id="survey-start" />
            </div>
            <div class="form-group">
              <label>Bitiş Tarihi (opsiyonel)</label>
              <input type="date" id="survey-end" />
            </div>
            <button type="submit" class="btn btn-primary">Oluştur</button>
          </form>
        </div>
      `;
      container.appendChild(createCard);

      document.getElementById("survey-type").addEventListener("change", (e) => {
        document.getElementById("survey-options-group").style.display =
          e.target.value === "choice" ? "block" : "none";
      });

      document.getElementById("survey-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          const options =
            document.getElementById("survey-type").value === "choice"
              ? document.getElementById("survey-options").value.split(",").map((s) => s.trim())
              : null;
          await fetchAPI("/surveys", {
            method: "POST",
            body: JSON.stringify({
              title: document.getElementById("survey-title").value,
              description: document.getElementById("survey-description").value,
              type: document.getElementById("survey-type").value,
              options: options,
              startDate: document.getElementById("survey-start").value || null,
              endDate: document.getElementById("survey-end").value || null,
            }),
          });
          alert("Anket oluşturuldu!");
          renderSurveys();
        } catch (error) {
          alert("Hata: " + error.message);
        }
      });
    }

    // List surveys
    if (surveys.length === 0) {
      container.innerHTML +=
        '<div class="card"><div class="card-body empty-state">Henüz anket yok</div></div>';
      return;
    }

    for (const survey of surveys) {
      const card = document.createElement("div");
      card.className = "card";

      // Check if user answered
      let answered = false;
      let userAnswer = null;
      try {
        const answerData = await fetchAPI(
          `/surveys/${survey.id}/answered?userId=${currentUser.id}`
        );
        answered = answerData.answered;
        userAnswer = answerData.answer;
      } catch (e) {}

      // Check if active
      const now = new Date();
      const start = survey.startDate ? new Date(survey.startDate) : null;
      const end = survey.endDate ? new Date(survey.endDate) : null;
      const isActive = (!start || now >= start) && (!end || now <= end);

      card.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-title">${survey.title}</div>
            <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.25rem;">
              ${survey.description || ""}
            </div>
          </div>
          <span class="status-badge ${
            isActive ? "status-success" : "status-warning"
          }">${isActive ? "Aktif" : "Pasif"}</span>
        </div>
        <div class="card-body">
          <div style="margin-bottom: 1rem;">
            <strong>Tür:</strong> ${survey.type === "yesno" ? "Evet/Hayır" : "Çoktan Seçmeli"}
          </div>
          ${
            survey.startDate || survey.endDate
              ? `<div style="font-size: 0.9rem; color: var(--text-light);">
                  ${survey.startDate ? `Başlangıç: ${new Date(survey.startDate).toLocaleDateString("tr-TR")}` : ""}
                  ${survey.endDate ? ` • Bitiş: ${new Date(survey.endDate).toLocaleDateString("tr-TR")}` : ""}
                </div>`
              : ""
          }
          ${
            answered
              ? `<div style="margin-top: 1rem; padding: 1rem; background: #f1f5f9; border-radius: 8px;">
                  <strong>Cevabınız:</strong> ${userAnswer}
                </div>`
              : isActive && currentUser.role === "parent"
              ? `<div style="margin-top: 1rem;">
                  <button onclick="showSurveyAnswerForm(${survey.id}, '${survey.type}', ${JSON.stringify(survey.options ? JSON.parse(survey.options) : null).replace(/"/g, "&quot;")})" class="btn btn-primary">Ankete Katıl</button>
                </div>`
              : ""
          }
          ${
            currentUser.role === "admin"
              ? `<div style="margin-top: 1rem;">
                  <button onclick="showSurveyResults(${survey.id})" class="btn btn-secondary">Sonuçları Görüntüle</button>
                </div>`
              : ""
          }
        </div>
      `;
      container.appendChild(card);
    }
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

function showSurveyAnswerForm(surveyId, type, options) {
  const modal = document.createElement("div");
  modal.className = "form-modal";
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-title">Ankete Katıl</div>
        <button class="modal-close" onclick="this.closest('.form-modal').remove()">×</button>
      </div>
      <form id="survey-answer-form" style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group">
          <label>Cevabınız</label>
          ${
            type === "yesno"
              ? `<select id="survey-answer" required>
                  <option value="">Seçiniz</option>
                  <option value="Evet">Evet</option>
                  <option value="Hayır">Hayır</option>
                </select>`
              : `<select id="survey-answer" required>
                  <option value="">Seçiniz</option>
                  ${(options || []).map((opt) => `<option value="${opt}">${opt}</option>`).join("")}
                </select>`
          }
        </div>
        <button type="submit" class="btn btn-primary">Gönder</button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById("survey-answer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await fetchAPI(`/surveys/${surveyId}/answer`, {
        method: "POST",
        body: JSON.stringify({
          userId: currentUser.id,
          answer: document.getElementById("survey-answer").value,
        }),
      });
      alert("Cevabınız kaydedildi!");
      modal.remove();
      renderSurveys();
    } catch (error) {
      alert("Hata: " + error.message);
    }
  });
}

async function showSurveyResults(surveyId) {
  try {
    const results = await fetchAPI(`/surveys/${surveyId}/results`);
    const modal = document.createElement("div");
    modal.className = "form-modal";
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <div class="modal-title">Anket Sonuçları</div>
          <button class="modal-close" onclick="this.closest('.form-modal').remove()">×</button>
        </div>
        <div style="margin-bottom: 1rem;">
          <strong>Toplam Katılım:</strong> ${results.totalAnswers} kişi
        </div>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Cevap</th>
                <th>Sayı</th>
                <th>Yüzde</th>
              </tr>
            </thead>
            <tbody>
              ${results.results
                .map(
                  (r) => `
                <tr>
                  <td>${r.answer}</td>
                  <td>${r.count}</td>
                  <td>${((r.count / results.totalAnswers) * 100).toFixed(1)}%</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

// ============================================
// MEETINGS
// ============================================

async function renderMeetings() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const meetings = await fetchAPI("/meetings");

    container.innerHTML = "";

    // Create meeting form (teacher/admin)
    if (currentUser.role === "teacher" || currentUser.role === "admin") {
      const createCard = document.createElement("div");
      createCard.className = "card";
      createCard.innerHTML = `
        <div class="card-header">
          <div class="card-title">Yeni Toplantı Oluştur</div>
        </div>
        <div class="card-body">
          <form id="meeting-form" style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label>Başlık</label>
              <input type="text" id="meeting-title" required />
            </div>
            <div class="form-group">
              <label>Açıklama</label>
              <textarea id="meeting-description" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Tarih</label>
              <input type="date" id="meeting-date" required />
            </div>
            <div class="form-group">
              <label>Saat</label>
              <input type="time" id="meeting-time" required />
            </div>
            <div class="form-group">
              <label>Yer</label>
              <input type="text" id="meeting-place" />
            </div>
            <button type="submit" class="btn btn-primary">Oluştur</button>
          </form>
        </div>
      `;
      container.appendChild(createCard);

      document.getElementById("meeting-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          await fetchAPI("/meetings", {
            method: "POST",
            body: JSON.stringify({
              title: document.getElementById("meeting-title").value,
              description: document.getElementById("meeting-description").value,
              date: document.getElementById("meeting-date").value,
              time: document.getElementById("meeting-time").value,
              place: document.getElementById("meeting-place").value,
              createdBy: currentUser.id,
            }),
          });
          alert("Toplantı oluşturuldu!");
          renderMeetings();
        } catch (error) {
          alert("Hata: " + error.message);
        }
      });
    }

    // List meetings
    if (meetings.length === 0) {
      container.innerHTML +=
        '<div class="card"><div class="card-body empty-state">Henüz toplantı yok</div></div>';
      return;
    }

    for (const meeting of meetings) {
      const card = document.createElement("div");
      card.className = "card";

      // Get attendance status
      let attendanceStatus = null;
      try {
        const attendance = await fetchAPI(
          `/meetings/${meeting.id}/attendance?userId=${currentUser.id}`
        ).catch(() => []);
        const userAttendance = attendance.find((a) => a.userId === currentUser.id);
        attendanceStatus = userAttendance?.status;
      } catch (e) {}

      const date = new Date(meeting.date).toLocaleDateString("tr-TR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      card.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-title">${meeting.title}</div>
            <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.25rem;">
              ${date} • ${meeting.time} ${meeting.place ? `• ${meeting.place}` : ""}
            </div>
          </div>
        </div>
        <div class="card-body">
          ${meeting.description || ""}
          ${
            currentUser.role === "parent"
              ? `<div style="margin-top: 1rem; padding: 1rem; background: #f1f5f9; border-radius: 8px;">
                  <strong>Katılım Durumunuz:</strong> 
                  <span class="status-badge ${
                    attendanceStatus === "going"
                      ? "status-success"
                      : attendanceStatus === "not_going"
                      ? "status-danger"
                      : attendanceStatus === "maybe"
                      ? "status-warning"
                      : "status-info"
                  }">
                    ${
                      attendanceStatus === "going"
                        ? "Katılıyorum"
                        : attendanceStatus === "not_going"
                        ? "Katılmıyorum"
                        : attendanceStatus === "maybe"
                        ? "Belki"
                        : "Belirtilmedi"
                    }
                  </span>
                  <div style="margin-top: 0.5rem; display: flex; gap: 0.5rem;">
                    <button onclick="setMeetingAttendance(${meeting.id}, 'going')" class="btn btn-primary" style="font-size: 0.85rem; padding: 0.5rem 1rem;">Katılıyorum</button>
                    <button onclick="setMeetingAttendance(${meeting.id}, 'not_going')" class="btn btn-danger" style="font-size: 0.85rem; padding: 0.5rem 1rem;">Katılmıyorum</button>
                    <button onclick="setMeetingAttendance(${meeting.id}, 'maybe')" class="btn btn-secondary" style="font-size: 0.85rem; padding: 0.5rem 1rem;">Belki</button>
                  </div>
                </div>`
              : ""
          }
          ${
            currentUser.role === "admin"
              ? `<div style="margin-top: 1rem;">
                  <button onclick="showMeetingAttendance(${meeting.id})" class="btn btn-secondary">Katılım Listesi</button>
                </div>`
              : ""
          }
        </div>
      `;
      container.appendChild(card);
    }
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

async function setMeetingAttendance(meetingId, status) {
  try {
    await fetchAPI(`/meetings/${meetingId}/attendance`, {
      method: "POST",
      body: JSON.stringify({
        userId: currentUser.id,
        status: status,
      }),
    });
    alert("Katılım durumunuz güncellendi!");
    renderMeetings();
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

async function showMeetingAttendance(meetingId) {
  try {
    const attendance = await fetchAPI(`/meetings/${meetingId}/attendance`);
    const modal = document.createElement("div");
    modal.className = "form-modal";
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <div class="modal-title">Katılım Listesi</div>
          <button class="modal-close" onclick="this.closest('.form-modal').remove()">×</button>
        </div>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>İsim</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              ${attendance
                .map(
                  (a) => `
                <tr>
                  <td>${a.fullName}</td>
                  <td>
                    <span class="status-badge ${
                      a.status === "going"
                        ? "status-success"
                        : a.status === "not_going"
                        ? "status-danger"
                        : "status-warning"
                    }">
                      ${
                        a.status === "going"
                          ? "Katılıyor"
                          : a.status === "not_going"
                          ? "Katılmıyor"
                          : "Belki"
                      }
                    </span>
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

// ============================================
// ATTENDANCE
// ============================================

async function renderAttendance() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    if (currentUser.role === "teacher") {
      // Teacher: Class list with attendance entry
      const classes = ["3-A", "3-B", "4-A", "4-B"]; // Demo - gerçekte API'den gelecek
      container.innerHTML = "";

      const classSelectCard = document.createElement("div");
      classSelectCard.className = "card";
      classSelectCard.innerHTML = `
        <div class="card-header">
          <div class="card-title">Sınıf Seçin</div>
        </div>
        <div class="card-body">
          <div class="form-group">
            <label>Sınıf</label>
            <select id="class-select">
              ${classes.map((c) => `<option value="${c}">${c}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Tarih</label>
            <input type="date" id="attendance-date" value="${new Date().toISOString().split("T")[0]}" />
          </div>
          <button onclick="loadClassForAttendance()" class="btn btn-primary">Sınıfı Yükle</button>
        </div>
      `;
      container.appendChild(classSelectCard);

      const studentsCard = document.createElement("div");
      studentsCard.id = "students-attendance-card";
      studentsCard.className = "card";
      studentsCard.style.display = "none";
      container.appendChild(studentsCard);
    } else if (currentUser.role === "parent") {
      // Parent: View child's attendance
      const students = await fetchAPI(`/students?parentId=${currentUser.id}`).catch(() => []);
      if (students.length === 0) {
        container.innerHTML =
          '<div class="card"><div class="card-body empty-state">Öğrenci bilgisi bulunamadı</div></div>';
        return;
      }

      const student = students[0]; // İlk öğrenci
      const attendance = await fetchAPI(`/attendance?studentId=${student.id}`).catch(() => []);

      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">${student.fullName} - Devamsızlık Takibi</div>
          </div>
          <div class="card-body">
            <div class="table-container">
              <table class="table">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>Durum</th>
                    <th>Tür</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    attendance.length === 0
                      ? '<tr><td colspan="3" style="text-align: center; padding: 2rem;">Kayıt bulunamadı</td></tr>'
                      : attendance
                          .map(
                            (a) => `
                    <tr>
                      <td>${new Date(a.date).toLocaleDateString("tr-TR")}</td>
                      <td>
                        <span class="status-badge ${
                          a.status === "present" ? "status-success" : "status-danger"
                        }">
                          ${a.status === "present" ? "Var" : "Yok"}
                        </span>
                      </td>
                      <td>${a.type === "excused" ? "Özürlü" : a.type === "unexcused" ? "Özürsüz" : "-"}</td>
                    </tr>
                  `
                          )
                          .join("")
                  }
                </tbody>
              </table>
            </div>
            <div style="margin-top: 1rem; padding: 1rem; background: #f1f5f9; border-radius: 8px;">
              <strong>Toplam Devamsızlık:</strong> 
              ${attendance.filter((a) => a.status === "absent").length} gün
              (Özürlü: ${attendance.filter((a) => a.status === "absent" && a.type === "excused").length}, 
              Özürsüz: ${attendance.filter((a) => a.status === "absent" && a.type === "unexcused").length})
            </div>
          </div>
        </div>
      `;
    } else if (currentUser.role === "admin") {
      // Admin: Reports
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">Devamsızlık Raporları</div>
          </div>
          <div class="card-body">
            <div class="form-group" style="display: flex; gap: 1rem; margin-bottom: 1rem;">
              <div class="form-group" style="flex: 1;">
                <label>Sınıf</label>
                <input type="text" id="report-class" placeholder="Örn: 3-A" />
              </div>
              <div class="form-group" style="flex: 1;">
                <label>Başlangıç Tarihi</label>
                <input type="date" id="report-from" />
              </div>
              <div class="form-group" style="flex: 1;">
                <label>Bitiş Tarihi</label>
                <input type="date" id="report-to" />
              </div>
              <div style="display: flex; align-items: flex-end;">
                <button onclick="loadAttendanceReport()" class="btn btn-primary">Rapor Al</button>
              </div>
            </div>
            <div id="report-results"></div>
          </div>
        </div>
      `;
    }
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

async function loadClassForAttendance() {
  const className = document.getElementById("class-select").value;
  const date = document.getElementById("attendance-date").value;

  try {
    const students = await fetchAPI(`/classes/${className}/students`).catch(() => []);
    const card = document.getElementById("students-attendance-card");
    card.style.display = "block";
    card.innerHTML = `
      <div class="card-header">
        <div class="card-title">${className} - ${date} Yoklama</div>
      </div>
      <div class="card-body">
        <form id="bulk-attendance-form">
          <div class="table-container">
            <table class="table">
              <thead>
                <tr>
                  <th>Öğrenci</th>
                  <th>Durum</th>
                  <th>Tür</th>
                </tr>
              </thead>
              <tbody>
                ${students
                  .map(
                    (s) => `
                  <tr>
                    <td>${s.fullName}</td>
                    <td>
                      <select name="status-${s.id}" required>
                        <option value="present">Var</option>
                        <option value="absent">Yok</option>
                      </select>
                    </td>
                    <td>
                      <select name="type-${s.id}">
                        <option value="">-</option>
                        <option value="excused">Özürlü</option>
                        <option value="unexcused">Özürsüz</option>
                      </select>
                    </td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top: 1rem;">Kaydet</button>
        </form>
      </div>
    `;

    document.getElementById("bulk-attendance-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const records = students.map((s) => ({
        studentId: s.id,
        status: formData.get(`status-${s.id}`),
        type: formData.get(`type-${s.id}`) || null,
      }));

      try {
        await fetchAPI("/attendance/bulk", {
          method: "POST",
          body: JSON.stringify({
            date: date,
            className: className,
            records: records,
            createdBy: currentUser.id,
          }),
        });
        alert("Yoklama kaydedildi!");
        loadClassForAttendance();
      } catch (error) {
        alert("Hata: " + error.message);
      }
    });
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

async function loadAttendanceReport() {
  const className = document.getElementById("report-class").value;
  const from = document.getElementById("report-from").value;
  const to = document.getElementById("report-to").value;

  try {
    let url = "/reports/attendance?";
    if (className) url += `className=${className}&`;
    if (from) url += `from=${from}&`;
    if (to) url += `to=${to}&`;

    const report = await fetchAPI(url);
    const resultsDiv = document.getElementById("report-results");
    resultsDiv.innerHTML = `
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Öğrenci</th>
              <th>Sınıf</th>
              <th>Toplam Devamsızlık</th>
              <th>Özürlü</th>
              <th>Özürsüz</th>
            </tr>
          </thead>
          <tbody>
            ${
              report.length === 0
                ? '<tr><td colspan="5" style="text-align: center; padding: 2rem;">Sonuç bulunamadı</td></tr>'
                : report
                    .map(
                      (r) => `
                <tr>
                  <td>${r.fullName}</td>
                  <td>${r.className}</td>
                  <td><strong>${r.totalAbsent || 0}</strong></td>
                  <td>${r.excusedAbsent || 0}</td>
                  <td>${r.unexcusedAbsent || 0}</td>
                </tr>
              `
                    )
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

// ============================================
// MEALS
// ============================================

async function renderMeals() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const today = new Date().toISOString().split("T")[0];
    const meals = await fetchAPI(`/meals?date=${today}`).catch(() => []);

    container.innerHTML = "";

    // Create meal form (admin)
    if (currentUser.role === "admin") {
      const createCard = document.createElement("div");
      createCard.className = "card";
      createCard.innerHTML = `
        <div class="card-header">
          <div class="card-title">Yemek Menüsü Ekle</div>
        </div>
        <div class="card-body">
          <form id="meal-form" style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label>Tarih</label>
              <input type="date" id="meal-date" required value="${today}" />
            </div>
            <div class="form-group">
              <label>Menü</label>
              <textarea id="meal-menu" rows="4" required placeholder="Örn: Mercimek çorbası, Fırında tavuk, Pilav, Salata, Meyve"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Kaydet</button>
          </form>
        </div>
      `;
      container.appendChild(createCard);

      document.getElementById("meal-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
          await fetchAPI("/meals", {
            method: "POST",
            body: JSON.stringify({
              date: document.getElementById("meal-date").value,
              menu: document.getElementById("meal-menu").value,
            }),
          });
          alert("Menü kaydedildi!");
          renderMeals();
        } catch (error) {
          alert("Hata: " + error.message);
        }
      });
    }

    // List meals
    if (meals.length === 0) {
      container.innerHTML +=
        '<div class="card"><div class="card-body empty-state">Bugün için menü kaydı yok</div></div>';
      return;
    }

    meals.forEach((meal) => {
      const card = document.createElement("div");
      card.className = "card";
      const date = new Date(meal.date).toLocaleDateString("tr-TR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      card.innerHTML = `
        <div class="card-header">
          <div class="card-title">${date}</div>
        </div>
        <div class="card-body">
          <div style="font-size: 1.1rem; line-height: 1.8;">${meal.menu}</div>
        </div>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

// ============================================
// NOTIFICATIONS
// ============================================

async function renderNotifications() {
  const container = document.getElementById("content-area");
  container.innerHTML = '<div class="loading">Yükleniyor...</div>';

  try {
    const notifications = await fetchAPI(`/notifications?userId=${currentUser.id}`).catch(() => []);

    if (notifications.length === 0) {
      container.innerHTML =
        '<div class="card"><div class="card-body empty-state">Bildirim yok</div></div>';
      return;
    }

    container.innerHTML = "";

    notifications.forEach((notif) => {
      const card = document.createElement("div");
      card.className = "card";
      if (!notif.read) {
        card.style.borderLeft = "4px solid var(--primary)";
      }
      const date = new Date(notif.createdAt).toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      card.innerHTML = `
        <div class="card-header">
          <div>
            <div class="card-title">${notif.title}</div>
            <div style="font-size: 0.85rem; color: var(--text-light); margin-top: 0.25rem;">
              ${date}
            </div>
          </div>
          ${!notif.read ? '<span class="status-badge status-info">Yeni</span>' : ""}
        </div>
        <div class="card-body">
          ${notif.message || ""}
        </div>
        ${
          !notif.read
            ? `<div style="margin-top: 1rem;">
                <button onclick="markNotificationRead(${notif.id})" class="btn btn-primary">Okundu İşaretle</button>
              </div>`
            : ""
        }
      `;
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = `<div class="card"><div class="card-body">Hata: ${error.message}</div></div>`;
  }
}

async function markNotificationRead(id) {
  try {
    await fetchAPI(`/notifications/${id}/read`, { method: "POST" });
    renderNotifications();
    loadNotifications();
  } catch (error) {
    alert("Hata: " + error.message);
  }
}

async function loadNotifications() {
  try {
    const notifications = await fetchAPI(`/notifications?userId=${currentUser.id}`).catch(() => []);
    const unreadCount = notifications.filter((n) => !n.read).length;

    const badge = document.getElementById("notification-badge");
    const topbarBadge = document.getElementById("topbar-notification-badge");

    if (unreadCount > 0) {
      badge.textContent = unreadCount;
      badge.style.display = "inline-block";
      topbarBadge.textContent = unreadCount;
      topbarBadge.style.display = "inline-block";
    } else {
      badge.style.display = "none";
      topbarBadge.style.display = "none";
    }
  } catch (error) {
    console.error("Notification load error:", error);
  }
}

// ============================================
// REPORTS
// ============================================

async function renderReports() {
  const container = document.getElementById("content-area");
  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Raporlar</div>
      </div>
      <div class="card-body">
        <p>Raporlar modülü burada görüntülenecek.</p>
        <p>Devamsızlık raporları için "Devamsızlık" bölümüne bakın.</p>
      </div>
    </div>
  `;
}

// ============================================
// VIEW RENDERER
// ============================================

function renderView(view) {
  currentView = view;
  switch (view) {
    case "dashboard":
      renderDashboard();
      break;
    case "announcements":
      renderAnnouncements();
      break;
    case "surveys":
      renderSurveys();
      break;
    case "meetings":
      renderMeetings();
      break;
    case "attendance":
      renderAttendance();
      break;
    case "meals":
      renderMeals();
      break;
    case "notifications":
      renderNotifications();
      break;
    case "reports":
      renderReports();
      break;
    default:
      renderDashboard();
  }
}

// Global functions for onclick handlers
window.markAnnouncementRead = markAnnouncementRead;
window.showSurveyAnswerForm = showSurveyAnswerForm;
window.showSurveyResults = showSurveyResults;
window.setMeetingAttendance = setMeetingAttendance;
window.showMeetingAttendance = showMeetingAttendance;
window.loadClassForAttendance = loadClassForAttendance;
window.loadAttendanceReport = loadAttendanceReport;
window.markNotificationRead = markNotificationRead;

// Auto-refresh notifications every 30 seconds
setInterval(() => {
  if (currentUser) {
    loadNotifications();
  }
}, 30000);
