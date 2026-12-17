import { db, auth, signInWithEmailAndPassword } from "./firebase.js";

const DEFAULT_ADMIN_USERNAME = "admin";
const DEFAULT_ADMIN_PASSWORD = "BrainSpark2026";
let ADMIN_USERNAME = localStorage.getItem("bsa_admin_username") || DEFAULT_ADMIN_USERNAME;
let ADMIN_PASSWORD = localStorage.getItem("bsa_admin_password") || DEFAULT_ADMIN_PASSWORD;

const INVITATION_CODE = "BSA2026";

const classSubjects = {
  "Nursery": [
    "English",
    "Urdu",
    "Mathematics",
    "General Knowledge",
    "Drawing",
    "Rhymes"
  ],

  "KG": [
    "English",
    "Urdu",
    "Mathematics",
    "General Knowledge",
    "Drawing",
    "Islamiat"
  ],

  "Class 1": [
    "English",
    "Urdu",
    "Mathematics",
    "General Knowledge",
    "Islamiat",
    "Computer"
  ],

  "Class 2": [
    "English",
    "Urdu",
    "Mathematics",
    "General Knowledge",
    "Islamiat",
    "Computer"
  ],

  "Class 3": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Islamiat",
    "Computer"
  ],

  "Class 4": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Social Studies",
    "Islamiat",
    "Computer"
  ],

  "Class 5": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Social Studies",
    "Islamiat",
    "Computer"
  ],

  "Class 6": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Social Studies",
    "Islamiat",
    "Computer"
  ],

  "Class 7": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Social Studies",
    "Islamiat",
    "Computer"
  ],

  "Class 8": [
    "English",
    "Urdu",
    "Mathematics",
    "General Science",
    "Social Studies",
    "Islamiat",
    "Computer"
  ],

  "Class 9": [
    "English",
    "Urdu",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Islamiat",
    "Pakistan Studies"
  ],

  "Class 10": [
    "English",
    "Urdu",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Islamiat",
    "Pakistan Studies"
  ],

  "Class 11": [
    "English",
    "Urdu",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Islamiat"
  ],

  "Class 12": [
    "English",
    "Urdu",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Pakistan Studies"
  ]
};

const classNames = Object.keys(classSubjects);

function getData(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) {
      return fallback;
    }
    const data = JSON.parse(saved);
    return data ?? fallback;
  } catch (error) {
    console.error("Data reading error:", key, error);
    return fallback;
  }
}
function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    alert("Data save nahi ho saka. Storage full ho sakti hai.");
    console.error(error);
    return false;
  }
}
let students = getData("bsa_students");
let notes = getData("bsa_notes");
let tests = getData("bsa_tests");
let results = getData("bsa_results");
let attendance = getData("bsa_attendance");
let fees = getData("bsa_fees", {});
let currentStudent = null;
const authPanel = document.getElementById("authPanel");
const authContent = document.getElementById("authContent");
const dashboard = document.getElementById("dashboard");
const dashboardContent = document.getElementById("dashboardContent");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[char];
  });
}
function showPanel(panel) {
  if (authPanel) authPanel.classList.add("hidden");
  if (dashboard) dashboard.classList.add("hidden");
  if (!panel) return;
  panel.classList.remove("hidden");
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
function closePanels() {
  if (authPanel) authPanel.classList.add("hidden");
  if (dashboard) dashboard.classList.add("hidden");
}
function today() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}
function logout() {
  currentStudent = null;
  sessionStorage.removeItem("bsa_login_role");
  sessionStorage.removeItem("bsa_student_id");
  window.location.href = "index.html";
}
function renderPublicClasses() {
  const box = document.getElementById("publicClasses");
  if (!box) return;
  box.innerHTML = classNames.map(className => `
    <div class="class-card">
      <h3>${escapeHTML(className)}</h3>
      <ul>
        ${classSubjects[className].map(subject => `
          <li>${escapeHTML(subject)}</li>
        `).join("")}
      </ul>
    </div>
  `).join("");
}
function togglePassword(inputId, button) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === "password") {
    input.type = "text";
    button.textContent = "🙈";
  } else {
    input.type = "password";
    button.textContent = "👁️";
  }
}
function showLogin(type = "student") {
  const accountType = type === "admin" ? "admin" : "student";
  const title = accountType === "admin" ? "Admin Login" : "Student Login";
  const registerLink = accountType === "student" ? `
      <p>
        New student?
        <a onclick="showRegister()">Register here</a>
      </p>
  ` : "";
  authContent.innerHTML = `
    <div class="form-box" data-login-type="${accountType}">
      <h2>${title}</h2>
      <label>Username</label>
      <input id="loginUser" type="text" placeholder="Enter username">
      <label>Password</label>
      <div class="password-box">
        <input id="loginPass" type="password" placeholder="Enter password">
        <button type="button" onclick="togglePassword('loginPass', this)">👁️</button>
      </div>
      <button type="button" onclick="login()">Login</button>
      ${registerLink}
    </div>
  `;
  showPanel(authPanel);
}
function showStudentLogin() {
  showLogin("student");
}
function showAdminLogin() {
  showLogin("admin");
}
function showRegister() {
  authContent.innerHTML = `
    <div class="form-box">
      <h2>Student Registration</h2>
      <label>Full Name</label>
      <input id="regName"type="text"placeholder="Your full name">
      <label>Username</label>
      <input id="regUser"type="text"placeholder="Choose username">
      <label>Password</label>
      <div class="password-box">
        <input id="regPass"type="password"placeholder="Choose password">
        <button type="button"onclick="togglePassword('regPass', this)">👁️</button>
      </div>
      <label>Select Your Class</label>
      <select id="regLevel">
        ${classNames.map(name => `
          <option value="${escapeHTML(name)}">
            ${escapeHTML(name)}
          </option>
        `).join("")}
      </select>
      <label>Invitation Code</label>
      <input id="regCode"type="text" placeholder="Get code from academy">
      <button type="button" onclick="registerStudent()">Submit Registration</button>
      <p>Already registered?<a onclick="showStudentLogin()">Login</a></p>
    </div>
  `;
  showPanel(authPanel);
}
function registerStudent() {
  const name = document.getElementById("regName").value.trim();
  const username = document.getElementById("regUser").value.trim();
  const password = document.getElementById("regPass").value;
  const level = document.getElementById("regLevel").value;
  const code = document.getElementById("regCode").value.trim();
  if (!name || !username || !password || !code) {
    alert("Please fill in all fields.");
    return;
  }
  if (password.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }
  if (code !== INVITATION_CODE) {
    alert("Invalid invitation code. Contact the academy.");
    return;
  }
  const exists = students.some(student =>
    student.username.toLowerCase() === username.toLowerCase()
  );
  if (exists) {
    alert("This username is already taken.");
    return;
  }
  students.push({
    id: Date.now(),
    name,
    username,
    password,
    level,
    approved: false
  });
  if (!saveData("bsa_students", students)) {
    students.pop();
    return;
  }
  alert("Registration submitted. Admin approval is required.");
  showStudentLogin();
}
async function login() {
  const loginForm = authContent.querySelector("[data-login-type]");
  const type = loginForm?.dataset.loginType;
  const username = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPass").value;
  if (!username || !password) {
    alert("Enter username and password.");
    return;
  }
  if (type === "admin") {
  try { await signInWithEmailAndPassword(auth, username, password);

   
    currentStudent = null;
    sessionStorage.setItem("bsa_login_role", "admin");
    sessionStorage.removeItem("bsa_student_id");
    window.location.href = "admin.html";

  } catch (error) {
    alert("Admin login failed. Check your email and password.");
    console.error(error);
  }

  return;
}
  const student = students.find(s =>
    s.username.toLowerCase() === username.toLowerCase() &&
    s.password === password
  );
  if (!student) {
    alert("Incorrect username or password.");
    return;
  }
  if (!student.approved) {
    alert("Your account is waiting for Admin approval.");
    return;
  }
  if (student.active === false) {
    alert("Your account has been deactivated. Contact Admin.");
    return;
  }
  currentStudent = student;
  sessionStorage.setItem("bsa_login_role", "student");
  sessionStorage.setItem("bsa_student_id", String(student.id));
  window.location.href = "student.html";
}
function showAdminDashboard() {
  const pending = students.filter(s => !s.approved);
  const approved = students.filter(s => s.approved);
  dashboardContent.innerHTML = `
    <h2>Admin Dashboard</h2>
    <div class="notice">Private Admin Panel — Manage your academy here.</div>
    <!-- DASHBOARD SUMMARY -->
    <div class="dashboard-grid">
      <div class="dash-card">
        <h3>${students.length}</h3>
        Total Students
      </div>
      <div class="dash-card">
        <h3>${pending.length}</h3>
        Pending Requests
      </div>
      <div class="dash-card">
        <h3>${approved.length}</h3>
        Approved Students
      </div>
    </div>
    <!-- INVITATION CODE -->
    <h3>Invitation Code</h3>
    <div class="notice">
      Current invitation code:
      <b>${INVITATION_CODE}</b>
    </div>
    <!-- ADMIN ACCOUNT SETTINGS -->
    <h3>Admin Account Settings</h3>
    <div class="record">
      <label>New Admin Username</label>
      <input id="adminNewUsername"value="${escapeHTML(ADMIN_USERNAME)}"placeholder="Admin username">
      <label>Current Admin Password</label>
      <input id="adminCurrentPassword"type="password"placeholder="Current password">
      <label>New Admin Password</label>
      <input id="adminNewPassword"type="password"placeholder="New password">

      <label>Confirm New Password</label>
      <input id="adminConfirmPassword"type="password"placeholder="Confirm new password">
      <button class="action-btn" onclick="saveAdminSettings()">
        Save Admin Settings
      </button>
    </div>
    <!-- BACKUP AND RESTORE -->
    <h3>Backup & Restore</h3>
    <div class="record">
      <p>Save or restore all academy data.</p>
      <button class="action-btn" onclick="downloadBackup()">
        Download Backup
      </button>
      <button class="success-btn"onclick="document.getElementById('backupFile').click()">Restore Backup</button>

      <input type="file"id="backupFile"accept=".json,application/json"style="display:none"onchange="restoreBackup(event)">
    </div>
    <!-- STUDENT REQUESTS -->
    <h3>Student Requests</h3>
    <div id="pendingList"></div>
    <!-- STUDENT ACCOUNTS -->
    <h3>Student Accounts</h3>
    <p>View usernames and reset student passwords.</p>
    <div id="studentAccounts"></div>
    <!-- FEES MANAGEMENT -->
    <h3>Student Fees Management</h3>
    <div class="record">
      <p>Set each student's monthly fee and record full or partial payments.</p>
      <label>Select Fee Month</label>
      <input type="month" id="feeMonth" value="${today().slice(0, 7)}" onchange="renderFees()">
      <div id="feesSummary"></div>
      <div id="feesList"></div>
    </div>
    <!-- ATTENDANCE MANAGEMENT -->
    <h3>Attendance Management</h3>
    <label>Select Date:</label>
    <input type="date"id="attendanceDate"value="${today()}"onchange="renderAttendance()">
    <div id="attendanceList"></div>
    <button class="action-btn" onclick="saveAttendance()">Save Attendance</button>
    <!-- ADD STUDY MATERIAL -->
    <h3>Add Study Material</h3>

    <input id="noteTitle"placeholder="Lecture or note title">

    <label>Select Class</label>

    <select id="noteClass" onchange="updateNoteSubjects()">
      ${classNames.map(name => `
        <option value="${escapeHTML(name)}">
          ${escapeHTML(name)}
        </option>
      `).join("")}
    </select>
    <label>Select Subject</label>
    <select id="noteSubject"></select>
    <input id="noteLink"placeholder="Optional file or video link">
    <button class="action-btn" onclick="addNote()">Add Material</button>
    <div id="adminNotes"></div>
    <!-- CREATE MCQ TEST -->
    <h3>Create MCQ Test</h3>
    <input id="testTitle" placeholder="Test title">
    <label>Test Class</label>
    <select id="testClass">
      ${classNames.map(name => `
        <option value="${escapeHTML(name)}">
          ${escapeHTML(name)}
        </option>
      `).join("")}
    </select>
    <input id="question" placeholder="Question">
    <input id="option1" placeholder="Option 1">
    <input id="option2" placeholder="Option 2">
    <input id="option3" placeholder="Option 3">
    <input id="option4" placeholder="Option 4">
    <select id="correct">
      <option value="0">Correct: Option 1</option>
      <option value="1">Correct: Option 2</option>
      <option value="2">Correct: Option 3</option>
      <option value="3">Correct: Option 4</option>
    </select>
    <button class="action-btn" onclick="addTest()">Add MCQ Question</button>
    <div id="adminTests"></div>
    <!-- STUDENT RESULTS -->
    <h3>Student Results</h3>
    <div id="adminResults"></div>
    <button class="danger-btn" onclick="logout()">Logout</button>
  `;
  showPanel(dashboard);
  updateNoteSubjects();
  renderPending();
  renderStudentAccounts();
  renderAttendance();
  renderFees();
  renderAdminNotes();
  renderAdminTests();
  renderAdminResults();
}
function renderPending() {
  const box = document.getElementById("pendingList");
  if (!box) return;
  const pending = students.filter(s => !s.approved);
  if (!pending.length) {
    box.innerHTML = "<p>No pending requests.</p>";
    return;
  }
  box.innerHTML = pending.map(s => `
    <div class="record">
      <b>${escapeHTML(s.name)}</b>
      — ${escapeHTML(s.level)}
      <p>Username: ${escapeHTML(s.username)}</p>
      <button class="success-btn"onclick="approveStudent(${Number(s.id)})">Approve</button>
      <button class="danger-btn" onclick="rejectStudent(${Number(s.id)})">Reject</button>
    </div>
  `).join("");
}
function approveStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;
  student.approved = true;
  if (!saveData("bsa_students", students)) {
    student.approved = false;
    return;
  }
  showAdminDashboard();
}
function rejectStudent(id) {
  if (!confirm("Delete this registration request?")) return;
  const oldStudents = students;
  students = students.filter(s => s.id !== id);
  if (!saveData("bsa_students", students)) {
    students = oldStudents;
    return;
  }
  showAdminDashboard();
}
function renderStudentAccounts() {
  const box = document.getElementById("studentAccounts");
  if (!box) return;
  if (!students.length) {
    box.innerHTML = "<p>No student accounts available.</p>";
    return;
  }
  box.innerHTML = students.map(s => `
    <div class="record">
      <b>${escapeHTML(s.name)}</b>
      <p>Username: ${escapeHTML(s.username)}</p>
      <p>Class: ${escapeHTML(s.level)}</p>
      <p>Status: ${s.approved ? "Approved" : "Pending"}</p>
      <button class="action-btn"onclick="resetStudentPassword(${Number(s.id)})">Reset Password</button>
      <button class="success-btn" onclick="toggleStudentStatus(${Number(s.id)})">
        ${s.active === false ? "Activate Account" : "Deactivate Account"}
      </button>
      <button class="danger-btn" onclick="deleteStudent(${Number(s.id)})">Delete Student</button>
      <p>Account: ${s.active === false ? "Deactivated" : "Active"}</p>
    </div>
  `).join("");
}
function resetStudentPassword(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;
  const newPassword = prompt(
    "Enter a new password for " +
    student.name +
    " (minimum 6 characters):"
  );
  if (newPassword === null) return;
  if (newPassword.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }
  const oldPassword = student.password;
  student.password = newPassword;
  if (!saveData("bsa_students", students)) {
    student.password = oldPassword;
    return;
  }
  alert("Password reset successfully.");
  renderStudentAccounts();
}
function toggleStudentStatus(id) {
  const student = students.find(s => Number(s.id) === Number(id));
  if (!student) return;
  const oldStatus = student.active;
  student.active = student.active === false;
  if (!saveData("bsa_students", students)) {
    student.active = oldStatus;
    return;
  }
  alert(
    student.active
      ? "Student account activated."
      : "Student account deactivated."
  );
  showAdminDashboard();
}
function deleteStudent(id) {
  const student = students.find(s => Number(s.id) === Number(id));
  if (!student) return;
  if (!confirm("Permanently delete this student and their results and attendance?")) return;
  const oldStudents = students;
  const oldResults = getData("bsa_results", []);
  const oldAttendance = getData("bsa_attendance", {});
  const oldFees = getData("bsa_fees", {});
  const newFees = JSON.parse(JSON.stringify(oldFees));
  delete newFees[String(id)];
  const newStudents = students.filter(s => Number(s.id) !== Number(id));
  const newResults = oldResults.filter(r => Number(r.studentId) !== Number(id));
  const newAttendance = JSON.parse(JSON.stringify(oldAttendance));
  Object.keys(newAttendance).forEach(date => {
    if (newAttendance[date] && typeof newAttendance[date] === "object") {
      delete newAttendance[date][id];
    }
  });
  if (!saveData("bsa_students", newStudents)) return;
  if (!saveData("bsa_results", newResults) || !saveData("bsa_attendance", newAttendance) || !saveData("bsa_fees", newFees)) {
    saveData("bsa_students", oldStudents);
    saveData("bsa_results", oldResults);
    saveData("bsa_attendance", oldAttendance);
    saveData("bsa_fees", oldFees);
    return;
  }
  students = newStudents;
  alert("Student deleted successfully.");
  showAdminDashboard();
}
function saveAdminSettings() {
  const username = document.getElementById("adminNewUsername").value.trim();
  const currentPassword = document.getElementById("adminCurrentPassword").value;
  const newPassword = document.getElementById("adminNewPassword").value;
  const confirmPassword = document.getElementById("adminConfirmPassword").value;
  if (!username) {
    alert("Admin username cannot be empty.");
    return;
  }
  if (currentPassword !== ADMIN_PASSWORD) {
    alert("Current admin password is incorrect.");
    return;
  }
  if (newPassword && newPassword.length < 6) {
    alert("New password must be at least 6 characters.");
    return;
  }
  if (newPassword !== confirmPassword) {
    alert("New passwords do not match.");
    return;
  }
  try {
    localStorage.setItem("bsa_admin_username", username);
    if (newPassword) {
      localStorage.setItem("bsa_admin_password", newPassword);
    }
    ADMIN_USERNAME = username;
    if (newPassword) {
      ADMIN_PASSWORD = newPassword;
    }
    alert("Admin settings saved successfully.");
    showAdminDashboard();
  } catch (error) {
    alert("Could not save admin settings.");
  }
}
function getStudentFeeData(studentId, month) {
  const studentFees = fees[String(studentId)] || {};
  const monthData = studentFees[month] || {};
  const monthlyFee = Math.max(0, Number(monthData.monthlyFee) || 0);
  const payments = Array.isArray(monthData.payments) ? monthData.payments : [];
  const paid = payments.reduce((sum, payment) => sum + Math.max(0, Number(payment.amount) || 0), 0);
  const remaining = Math.max(0, monthlyFee - paid);
  const status = monthlyFee === 0 ? "Not Set" : remaining === 0 ? "Paid" : paid > 0 ? "Partial" : "Unpaid";
  return { monthlyFee, payments, paid, remaining, status };
}
function renderFees() {
  const list = document.getElementById("feesList");
  const summary = document.getElementById("feesSummary");
  const monthInput = document.getElementById("feeMonth");
  if (!list || !summary || !monthInput) return;
  const month = monthInput.value || today().slice(0, 7);
  const approved = students.filter(student => student.approved);
  let totalFee = 0;
  let totalPaid = 0;
  let totalRemaining = 0;
  approved.forEach(student => {
    const data = getStudentFeeData(student.id, month);
    totalFee += data.monthlyFee;
    totalPaid += data.paid;
    totalRemaining += data.remaining;
  });
  summary.innerHTML = `<div class="dashboard-grid">
    <div class="dash-card"><h3>Rs. ${totalFee.toLocaleString()}</h3><p>Total Fees</p></div>
    <div class="dash-card"><h3>Rs. ${totalPaid.toLocaleString()}</h3><p>Fees Received</p></div>
    <div class="dash-card"><h3>Rs. ${totalRemaining.toLocaleString()}</h3><p>Remaining Fees</p></div>
  </div>`;
  if (!approved.length) {
    list.innerHTML = "<p>No approved students available.</p>";
    return;
  }
  list.innerHTML = approved.map(student => {
    const data = getStudentFeeData(student.id, month);
    const paymentRows = data.payments.map(payment => `<p>Rs. ${Number(payment.amount).toLocaleString()} — ${escapeHTML(payment.date || "")} ${payment.note ? " — " + escapeHTML(payment.note) : ""}</p>`).join("");
    const statusClass = data.status.toLowerCase().replace(" ", "-");
    return `<div class="record">
      <h4>${escapeHTML(student.name)} — ${escapeHTML(student.level)}</h4>
      <p><b>Status:</b> <span class="student-status ${statusClass}">${data.status}</span></p>
      <p>Monthly Fee: Rs. ${data.monthlyFee.toLocaleString()} | Paid: Rs. ${data.paid.toLocaleString()} | Remaining: Rs. ${data.remaining.toLocaleString()}</p>
      <label>Monthly Fee (Rs.)</label>
      <input type="number" min="0" step="1" id="feeAmount-${Number(student.id)}" value="${data.monthlyFee}" placeholder="Enter monthly fee">
      <button class="action-btn" onclick="saveMonthlyFee(${Number(student.id)})">Save Monthly Fee</button>
      <label>Payment Amount (Rs.)</label>
      <input type="number" min="1" step="1" id="paymentAmount-${Number(student.id)}" placeholder="Enter received amount">
      <label>Payment Date</label>
      <input type="date" id="paymentDate-${Number(student.id)}" value="${today()}">
      <input type="text" id="paymentNote-${Number(student.id)}" placeholder="Optional note / receipt number">
      <button class="success-btn" onclick="recordFeePayment(${Number(student.id)})">Record Payment</button>
      ${paymentRows ? `<details><summary>Payment History</summary>${paymentRows}</details>` : "<p>No payments recorded for this month.</p>"}
    </div>`;
  }).join("");
}
function saveMonthlyFee(studentId) {
  const month = document.getElementById("feeMonth")?.value || today().slice(0, 7);
  const input = document.getElementById(`feeAmount-${studentId}`);
  const amount = Number(input?.value);
  if (!input || !Number.isFinite(amount) || amount < 0) {
    alert("Enter a valid monthly fee.");
    return;
  }
  fees[String(studentId)] = fees[String(studentId)] || {};
  fees[String(studentId)][month] = fees[String(studentId)][month] || { payments: [] };
  fees[String(studentId)][month].monthlyFee = amount;
  if (!saveData("bsa_fees", fees)) return;
  renderFees();
  alert("Monthly fee saved.");
}
function recordFeePayment(studentId) {
  const month = document.getElementById("feeMonth")?.value || today().slice(0, 7);
  const amountInput = document.getElementById(`paymentAmount-${studentId}`);
  const dateInput = document.getElementById(`paymentDate-${studentId}`);
  const noteInput = document.getElementById(`paymentNote-${studentId}`);
  const amount = Number(amountInput?.value);
  if (!amountInput || !Number.isFinite(amount) || amount <= 0 || !dateInput?.value) {
    alert("Enter a valid payment amount and date.");
    return;
  }
  const studentFee = getStudentFeeData(studentId, month);
  if (studentFee.monthlyFee <= 0) {
    alert("Please save this student's monthly fee first.");
    return;
  }
  if (amount > studentFee.remaining) {
    if (!confirm("This payment is greater than the remaining fee. Record it anyway?")) return;
  }
  fees[String(studentId)] = fees[String(studentId)] || {};
  fees[String(studentId)][month] = fees[String(studentId)][month] || { monthlyFee: studentFee.monthlyFee, payments: [] };
  fees[String(studentId)][month].payments = fees[String(studentId)][month].payments || [];
  fees[String(studentId)][month].payments.push({ id: Date.now(), amount, date: dateInput.value, note: noteInput?.value.trim() || "" });
  if (!saveData("bsa_fees", fees)) return;
  renderFees();
  alert("Student payment recorded successfully.");
}
function getStudentFeeStatus(studentId) {
  const data = getStudentFeeData(studentId, today().slice(0, 7));
  return data;
}
function renderAttendance() {
  const box = document.getElementById("attendanceList");
  const dateInput = document.getElementById("attendanceDate");
  if (!box || !dateInput) return;
  const date = dateInput.value;
  const approved = students.filter(s => s.approved);
  if (!approved.length) {
    box.innerHTML = "<p>No approved students yet.</p>";
    return;
  }
  box.innerHTML = approved.map(s => {
    const status = attendance[date]?.[s.id] || "";
    return `
      <div class="record">
        <b>${escapeHTML(s.name)}</b>
        <p>${escapeHTML(s.level)}</p>
        <label><input type="radio"name="att-${Number(s.id)}"value="Present"${status === "Present" ? "checked" : ""}>Present</label>
        <label><input type="radio"name="att-${Number(s.id)}"value="Absent"${status === "Absent" ? "checked" : ""}>Absent</label>
      </div>
    `;
  }).join("");
}
function saveAttendance() {
  const dateInput = document.getElementById("attendanceDate");
  if (!dateInput || !dateInput.value) {
    alert("Please select a date.");
    return;
  }
  const date = dateInput.value;
  const oldAttendance = JSON.stringify(attendance);
  attendance[date] = attendance[date] || {};
  students.filter(s => s.approved).forEach(s => {
    const selected = document.querySelector(
      `input[name="att-${s.id}"]:checked`
    );
    if (selected) {
      attendance[date][s.id] = selected.value;
    }
  });
  if (!saveData("bsa_attendance", attendance)) {
    attendance = JSON.parse(oldAttendance);
    return;
  }

  alert("Attendance saved!");
}
function updateNoteSubjects() {
  const classInput = document.getElementById("noteClass");
  const subjectInput = document.getElementById("noteSubject");
  if (!classInput || !subjectInput) return;
  const selectedClass = classInput.value;
  const subjects = classSubjects[selectedClass] || [];
  subjectInput.innerHTML = subjects.map(subject => `
    <option value="${escapeHTML(subject)}">${escapeHTML(subject)}</option>
  `).join("");
}
function addNote() {
  const title = document.getElementById("noteTitle").value.trim();
  const link = document.getElementById("noteLink").value.trim();
  const className = document.getElementById("noteClass").value;
  const subject = document.getElementById("noteSubject").value;
  if (!title) {
    alert("Enter a material title.");
    return;
  }
  if (link && !/^https?:\/\//i.test(link)) {
    alert("Please enter a valid http or https link.");
    return;
  }
  const note = {
    id: Date.now(),
    title,
    link,
    className,
    subject,
    date: new Date().toLocaleDateString()
  };
  const notes = getData("bsa_notes", []);
  notes.push(note);
  if (!saveData("bsa_notes", notes)) {
    alert("Could not save study material.");
    return;
  }
  alert("Study material added successfully!");
  showAdminDashboard();
}
function renderAdminNotes() {
  const notes = getData("bsa_notes", []);
  const container = document.getElementById("adminNotes");
  if (!container) return;
  if (notes.length === 0) {
    container.innerHTML = "<p>No study material added yet.</p>";
    return;
  }
  container.innerHTML = notes.map(note => `
    <div class="record">
      <h4>${escapeHTML(note.title)}</h4>
      <p>Class: ${escapeHTML(note.className || "All Classes")}</p>
      <p>Subject: ${escapeHTML(note.subject || "General")}</p>
      ${note.link ? `<p><a href="${escapeHTML(note.link)}" target="_blank" rel="noopener">Open Material</a></p>` : ""}
      <button class="danger-btn" onclick="deleteNote(${Number(note.id)})">Delete</button>
    </div>
  `).join("");
}
function deleteNote(id) {
  if (!confirm("Are you sure you want to delete this material?")) {
    return;
  }
  const notes = getData("bsa_notes", []);
  const updatedNotes = notes.filter(note => Number(note.id) !== Number(id));
  if (!saveData("bsa_notes", updatedNotes)) {
    alert("Could not delete material.");
    return;
  }
  showAdminDashboard();
}
function addTest() {
  const title = document.getElementById("testTitle").value.trim();
  const className = document.getElementById("testClass").value;
  if (!title || !className) {
    alert("Enter test title and select class.");
    return;
  }
  const tests = getData("bsa_tests", []);
  let test = tests.find(t =>
    t.title.toLowerCase() === title.toLowerCase() &&
    t.className === className
  );
  if (!test) {
    test = {
      id: Date.now(),
      title,
      className,
      questions: []
    };
    tests.push(test);
  }
  const question = document.getElementById("question").value.trim();
  const option1 = document.getElementById("option1").value.trim();
  const option2 = document.getElementById("option2").value.trim();
  const option3 = document.getElementById("option3").value.trim();
  const option4 = document.getElementById("option4").value.trim();
  const correct = document.getElementById("correct").value;
  if (!question || !option1 || !option2 || !option3 || !option4) {
    alert("Please complete all question fields.");
    return;
  }
  if (!["0", "1", "2", "3"].includes(correct)) {
    alert("Select the correct answer.");
    return;
  }
  test.questions.push({
    question,
    options: [option1, option2, option3, option4],
    correctAnswer: Number(correct)
  });
  if (!saveData("bsa_tests", tests)) {
    test.questions.pop();
    if (test.questions.length === 0) {
      const index = tests.findIndex(t => t.id === test.id);
      if (index !== -1) tests.splice(index, 1);
    }
    alert("Could not save test.");
    return;
  }
  alert("Question added successfully!");
  showAdminDashboard();
}
function renderAdminTests() {
  const tests = getData("bsa_tests", []);
  const container = document.getElementById("adminTests");
  if (!container) return;
  if (tests.length === 0) {
    container.innerHTML = "<p>No tests created yet.</p>";
    return;
  }
  container.innerHTML = tests.map(test => `
    <div class="record">
      <h4>${escapeHTML(test.title)}</h4>
      <p>Class: ${escapeHTML(test.className || "All Classes")}</p>
      <p>Questions: ${test.questions.length}</p>
      <button class="danger-btn" onclick="deleteTest(${Number(test.id)})">Delete Test</button>
    </div>
  `).join("");
}
function deleteTest(id) {
  if (!confirm("Delete this test?")) return;
  const tests = getData("bsa_tests", []);
  const updatedTests = tests.filter(test => Number(test.id) !== Number(id));
  if (!saveData("bsa_tests", updatedTests)) {
    alert("Could not delete test.");
    return;
  }
  showAdminDashboard();
}
function renderStudentNotes() {
  const container = document.getElementById("studentNotesList");
  if (!container || !currentStudent) return;
  const notes = getData("bsa_notes", []);
  const ownNotes = notes.filter(note =>
    !note.className || note.className === currentStudent.level
  );
  if (ownNotes.length === 0) {
    container.innerHTML = "<p>No study material available for your class.</p>";
    return;
  }
  container.innerHTML = ownNotes.map(note => `
    <div class="record">
      <h4>${escapeHTML(note.title)}</h4>
      <p>Subject: ${escapeHTML(note.subject || "General")}</p>
      ${note.link ? `<a href="${escapeHTML(note.link)}" target="_blank" rel="noopener">Open Study Material</a>` : ""}
    </div>
  `).join("");
}
function renderStudentTests() {
  const container = document.getElementById("studentTestsList");
  if (!container || !currentStudent) return;
  const tests = getData("bsa_tests", []);
  const ownTests = tests.filter(test =>
    !test.className || test.className === currentStudent.level
  );
  if (ownTests.length === 0) {
    container.innerHTML = "<p>No tests available for your class.</p>";
    return;
  }
  container.innerHTML = ownTests.map(test => `
    <div class="record">
      <h4>${escapeHTML(test.title)}</h4>
      <p>Questions: ${test.questions.length}</p>
      <button class="success-btn" onclick="startTest(${Number(test.id)})">Start Test</button>
    </div>
  `).join("");
}
function startTest(testId) {
  if (!currentStudent) {
    alert("Please login first.");
    return;
  }
  const tests = getData("bsa_tests", []);
  const test = tests.find(t => Number(t.id) === Number(testId));
  if (!test || !test.questions || test.questions.length === 0) {
    alert("Test not available.");
    return;
  }
  let answers = new Array(test.questions.length).fill(null);
  let currentQuestion = 0;
  const container = document.getElementById("dashboardContent");
  function showQuestion() {
    const q = test.questions[currentQuestion];
    container.innerHTML = `
      <div class="form-box">
        <h2>${escapeHTML(test.title)}</h2>
        <p>Question ${currentQuestion + 1} of ${test.questions.length}</p>
        <h3>${escapeHTML(q.question)}</h3>

        ${q.options.map((option, index) => `
          <label style="display:block; margin:12px 0;">
            <input type="radio" name="answer" value="${index}"
              ${answers[currentQuestion] === index ? "checked" : ""}>
            ${escapeHTML(option)}
          </label>
        `).join("")}
        <button class="action-btn" onclick="saveTestAnswer()">Next</button>
        <button class="danger-btn" onclick="cancelTest()">Cancel Test</button>
      </div>
    `;
  }
  window.saveTestAnswer = function() {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) {
      alert("Please select an answer.");
      return;
    }
    answers[currentQuestion] = Number(selected.value);
    if (currentQuestion < test.questions.length - 1) {
      currentQuestion++;
      showQuestion();
    } else {
      finishTest();
    }
  };
  window.cancelTest = function() {
    if (confirm("Are you sure you want to cancel this test?")) {
      renderStudentDashboard();
    }
  };
  function finishTest() {
    let score = 0;
    test.questions.forEach((question, index) => {
      if (answers[index] === Number(question.correctAnswer)) {
        score++;
      }
    });
    const results = getData("bsa_results", []);
    results.push({
      id: Date.now(),
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      testTitle: test.title,
      className: currentStudent.level,
      score,
      total: test.questions.length,
      date: new Date().toLocaleString()
    });
    if (!saveData("bsa_results", results)) {
      alert("Could not save your result.");
      renderStudentDashboard();
      return;
    }
    container.innerHTML = `
      <div class="form-box">
        <h2>Test Completed!</h2>
        <h3>Your Score: ${score} / ${test.questions.length}</h3>
        <p>Percentage: ${Math.round(score / test.questions.length * 100)}%</p>
        <button class="action-btn" onclick="renderStudentDashboard()">Back to Dashboard</button>
      </div>
    `;
  }
  showQuestion();
}
function renderStudentResults() {
  const container = document.getElementById("studentResultsList");
  if (!container || !currentStudent) return;
  const results = getData("bsa_results", []);
  const ownResults = results.filter(result =>
    String(result.studentId) === String(currentStudent.id)
  );
  if (ownResults.length === 0) {
    container.innerHTML = "<p>You have not attempted any tests yet.</p>";
    return;
  }
  container.innerHTML = ownResults.map(result => `
    <div class="record">
      <h4>${escapeHTML(result.testTitle)}</h4>
      <p>Score: ${Number(result.score)} / ${Number(result.total)}</p>
      <p>Date: ${escapeHTML(result.date || "")}</p>
    </div>
  `).join("");
}
function renderAdminResults() {
  const container = document.getElementById("adminResults");
  if (!container) return;
  const results = getData("bsa_results", []);
  if (results.length === 0) {
    container.innerHTML = "<p>No student results yet.</p>";
    return;
  }
  container.innerHTML = results.map(result => `
    <div class="record">
      <h4>${escapeHTML(result.studentName || "Student")}</h4>
      <p>Test: ${escapeHTML(result.testTitle)}</p>
      <p>Score: ${Number(result.score)} / ${Number(result.total)}</p>
      <p>Date: ${escapeHTML(result.date || "")}</p>
    </div>
  `).join("");
}
function downloadBackup() {
  const backup = {
    students: getData("bsa_students", []),
    notes: getData("bsa_notes", []),
    tests: getData("bsa_tests", []),
    results: getData("bsa_results", []),
    attendance: getData("bsa_attendance", {}),
    fees: getData("bsa_fees", {}),
    backupDate: new Date().toISOString()
  };
  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Brain-Spark-Academy-Backup.json";
  a.click();
  URL.revokeObjectURL(url);
}
function restoreBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const backup = JSON.parse(e.target.result);
      if (
        !Array.isArray(backup.students) ||
        !Array.isArray(backup.notes) ||
        !Array.isArray(backup.tests) ||
        !Array.isArray(backup.results) ||
        (!Array.isArray(backup.attendance) &&
          (!backup.attendance || typeof backup.attendance !== "object"))
      ) {
        alert("Invalid backup file.");
        return;
      }
      if (!confirm("Restore backup? Current data will be replaced.")) {
        return;
      }
      const keys = {
        bsa_students: backup.students,
        bsa_notes: backup.notes,
        bsa_tests: backup.tests,
        bsa_results: backup.results,
        bsa_attendance: backup.attendance,
        bsa_fees: backup.fees && typeof backup.fees === "object" ? backup.fees : {}
      };
      const oldData = {};
      try {
        Object.keys(keys).forEach(key => {
          oldData[key] = localStorage.getItem(key);
          localStorage.setItem(key, JSON.stringify(keys[key]));
        });
      } catch (error) {
        Object.keys(oldData).forEach(key => {
          if (oldData[key] === null) {
            localStorage.removeItem(key);
          } else {
            localStorage.setItem(key, oldData[key]);
          }
        });
        alert("Restore failed. Previous data has been kept.");
        return;
      }
      alert("Backup restored successfully!");
      location.reload();
    } catch (error) {
      alert("Could not read backup file.");
    }
  };
  reader.readAsText(file);
}
function toggleMenu() {
  const nav = document.querySelector("nav");
  if (nav) {
    nav.classList.toggle("show");
  }
}
renderPublicClasses();
function startDashboardPage() {
  const page = window.location.pathname.split("/").pop().toLowerCase();
  const role = sessionStorage.getItem("bsa_login_role");
  if (page === "admin.html") {
    if (role !== "admin") {
      window.location.replace("index.html");
      return;
    }
    currentStudent = null;
    showAdminDashboard();
    return;
  }
  if (page === "student.html") {
    if (role !== "student") {
      window.location.replace("index.html");
      return;
    }
    const studentId = sessionStorage.getItem("bsa_student_id");
    currentStudent = students.find(student => String(student.id) === String(studentId));
    if (!currentStudent || !currentStudent.approved || currentStudent.active === false) {
      sessionStorage.removeItem("bsa_login_role");
      sessionStorage.removeItem("bsa_student_id");
      window.location.replace("index.html");
      return;
    }
    showStudentDashboard();
  }
}
startDashboardPage();
console.log("Brain Spark Academy loaded successfully!");
function showStudentDashboard() {
  if (!currentStudent) return;
  dashboardContent.innerHTML = `
    <h2>Welcome, ${escapeHTML(currentStudent.name)}</h2>
    <p>Class: ${escapeHTML(currentStudent.level)}</p>
    <div class="record">
      <h3>My Progress</h3>
      <div id="studentProgress"></div>
    </div>
    <div class="record">
      <h3>My Fees</h3>
      <div id="studentFeeStatus"></div>
    </div>
    <div class="record">
      <h3>Study Material</h3>
      <div id="studentNotesList"></div>
    </div>
    <div class="record">
      <h3>Available Tests</h3>
      <div id="studentTestsList"></div>
      <div id="testArea"></div>
    </div>
    <div class="record">
      <h3>My Results</h3>
      <div id="studentResultsList"></div>
    </div>
    <button class="danger-btn" onclick="logout()">Logout</button>
  `;
  showPanel(dashboard);
  renderStudentProgress();
  renderStudentFeeStatus();
  renderStudentNotes();
  renderStudentTests();
  renderStudentResults();
}
function renderStudentFeeStatus() {
  const container = document.getElementById("studentFeeStatus");
  if (!container || !currentStudent) return;
  const month = today().slice(0, 7);
  const data = getStudentFeeData(currentStudent.id, month);
  const paymentRows = data.payments.map(payment => `<p>Paid Rs. ${Number(payment.amount).toLocaleString()} on ${escapeHTML(payment.date || "")}</p>`).join("");
  container.innerHTML = `<p>Month: ${escapeHTML(month)}</p>
    <p>Monthly Fee: Rs. ${data.monthlyFee.toLocaleString()}</p>
    <p>Paid: Rs. ${data.paid.toLocaleString()}</p>
    <p>Remaining: Rs. ${data.remaining.toLocaleString()}</p>
    <span class="student-status ${data.status.toLowerCase().replace(" ", "-")}">${data.status}</span>
    ${paymentRows}`;
}
function renderStudentProgress() {
  const container = document.getElementById("studentProgress");
  if (!container || !currentStudent) return;
  const results = getData("bsa_results", []);
  const ownResults = results.filter(result =>
    String(result.studentId) === String(currentStudent.id)
  );
  let obtainedMarks = 0;
  let totalMarks = 0;
  ownResults.forEach(result => {
    obtainedMarks += Number(result.score) || 0;
    totalMarks += Number(result.total) || 0;
  });
  const averagePercentage = totalMarks > 0
    ? Math.round((obtainedMarks / totalMarks) * 100)
    : 0;
  const attendance = getData("bsa_attendance", {});
  let presentDays = 0;
  let absentDays = 0;
  Object.keys(attendance).forEach(date => {
    const status = attendance[date]?.[currentStudent.id];
    if (status === "Present") presentDays++;
    if (status === "Absent") absentDays++;
  });
  const totalAttendance = presentDays + absentDays;
  const attendancePercentage = totalAttendance > 0
    ? Math.round((presentDays / totalAttendance) * 100)
    : 0;
  container.innerHTML = `
    <div class="dashboard-grid">
      <div class="dash-card">
        <h3>${ownResults.length}</h3>
        <p>Completed Tests</p>
      </div>
      <div class="dash-card">
        <h3>${averagePercentage}%</h3>
        <p>Average Marks</p>
      </div>
      <div class="dash-card">
        <h3>${attendancePercentage}%</h3>
        <p>Attendance</p>
      </div>
      <div class="dash-card">
        <h3>${presentDays}</h3>
        <p>Present Days</p>
      </div>
    </div>
    <div class="record">
      <h4>Academic Performance</h4>
      <p>Average Marks: ${averagePercentage}%</p>
      <progress value="${averagePercentage}" max="100"></progress>
      <p>Attendance: ${attendancePercentage}%</p>
      <progress value="${attendancePercentage}" max="100"></progress>
      <p>Absent Days: ${absentDays}</p>
    </div>
  `;
}
function renderRecentTestResults() {
  const container = document.getElementById("recentTestResults");
  if (!container || !currentStudent) return;
  const results = getData("bsa_results", []);
  const ownResults = results.filter(result =>
    String(result.studentId) === String(currentStudent.id)
  );
  const recentResults = ownResults.slice(-3).reverse();
  if (recentResults.length === 0) {
    container.innerHTML = "<p>No recent test results available.</p>";
    return;
  }
  container.innerHTML = recentResults.map(result => `
    <div class="record">
      <h4>${escapeHTML(result.testTitle)}</h4>
      <p>Score: ${Number(result.score)} / ${Number(result.total)}</p>
      <p>Date: ${escapeHTML(result.date || "")}</p>
    </div>
  `).join("");
}
// Make all app functions available to HTML buttons
Object.assign(window, {
  getData,
  saveData,
  escapeHTML,
  showPanel,
  closePanels,
  today,
  logout,
  renderPublicClasses,
  togglePassword,
  showLogin,
  showStudentLogin,
  showAdminLogin,
  showRegister,
  registerStudent,
  login,
  showAdminDashboard,
  renderPending,
  approveStudent,
  rejectStudent,
  renderStudentAccounts,
  resetStudentPassword,
  toggleStudentStatus,
  deleteStudent,
  saveAdminSettings,
  getStudentFeeData,
  renderFees,
  saveMonthlyFee,
  recordFeePayment,
  getStudentFeeStatus,
  renderAttendance,
  saveAttendance,
  updateNoteSubjects,
  addNote,
  renderAdminNotes,
  deleteNote,
  addTest,
  renderAdminTests,
  deleteTest,
  renderStudentNotes,
  renderStudentTests,
  startTest,
  renderStudentResults,
  renderAdminResults,
  downloadBackup,
  restoreBackup,
  toggleMenu,
  startDashboardPage,
  showStudentDashboard,
  renderStudentFeeStatus,
  renderStudentProgress,
  renderRecentTestResults
});
