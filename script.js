// ==========================================
// 1. SISTEM INTI & TANGGAL
// ==========================================
function openTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

// Set Tanggal & Ucapan
const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
document.getElementById('dateDisplay').innerText = new Date().toLocaleDateString('id-ID', dateOptions);

const hour = new Date().getHours();
let greet = "Selamat Malam";
if (hour >= 5 && hour < 12) greet = "Selamat Pagi";
else if (hour >= 12 && hour < 15) greet = "Selamat Siang";
else if (hour >= 15 && hour < 18) greet = "Selamat Sore";
document.getElementById('greetingText').innerText = `${greet}, Bunda!`;

// Dark Mode
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
if (localStorage.getItem('bunda_theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeIcon.className = 'fa-solid fa-sun';
}
themeToggle.addEventListener('click', () => {
    if (document.documentElement.getAttribute('data-theme') === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('bunda_theme', 'light');
        themeIcon.className = 'fa-solid fa-moon';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('bunda_theme', 'dark');
        themeIcon.className = 'fa-solid fa-sun';
    }
});

// Kutipan Acak
const quotes = [
    "Ibu adalah jantung keluarga. Tetap semangat!",
    "Masakan ibu adalah rindu yang tak pernah usai.",
    "Beres-beres rumah itu olahraga kardio terbaik!",
    "Senyum Bunda hari ini adalah energi untuk keluarga.",
    "Setiap tetes keringat ibu adalah ladang pahala."
];
document.getElementById('dailyQuote').innerText = quotes[new Date().getDay() % quotes.length];

// ==========================================
// 2. BERANDA: TIMER & WATER TRACKER
// ==========================================
// Timer Dasar
let timeLeft = 0, timerInterval, isRunning = false;
function updateTimer() {
    let m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    let s = (timeLeft % 60).toString().padStart(2, '0');
    document.getElementById("time").innerText = `${m}:${s}`;
}
function setCustomTimer() {
    const mins = parseInt(document.getElementById("customMinutes").value);
    if (mins > 0) { timeLeft = mins * 60; updateTimer(); }
}
function toggleTimer() {
    const btn = document.getElementById("startBtn");
    if (isRunning) {
        clearInterval(timerInterval); isRunning = false;
        btn.innerHTML = '<i class="fa-solid fa-play"></i> Lanjut';
        btn.className = "btn btn-warning";
    } else {
        if (timeLeft <= 0) return alert("Set waktu dulu ya!");
        isRunning = true;
        btn.innerHTML = '<i class="fa-solid fa-pause"></i> Jeda';
        btn.className = "btn btn-warning";
        timerInterval = setInterval(() => {
            if (timeLeft > 0) { timeLeft--; updateTimer(); }
            else { resetTimer(); alert("Waktu Habis! 🔔"); }
        }, 1000);
    }
}
function resetTimer() {
    clearInterval(timerInterval); isRunning = false; timeLeft = 0; updateTimer();
    const btn = document.getElementById("startBtn");
    btn.innerHTML = '<i class="fa-solid fa-play"></i> Mulai';
    btn.className = "btn btn-success";
}

// Water Tracker
let waterCount = parseInt(localStorage.getItem('bunda_water')) || 0;
function updateWater() {
    if (waterCount > 8) waterCount = 8;
    document.getElementById('waterCount').innerText = `${waterCount}/8`;
    document.getElementById('waterProgress').style.width = `${(waterCount / 8) * 100}%`;
    localStorage.setItem('bunda_water', waterCount);
}
function addWater() { if (waterCount < 8) { waterCount++; updateWater(); } }
function resetWater() { waterCount = 0; updateWater(); }
updateWater();

// ==========================================
// 3. DAPUR: KONVERTER, BELANJA & KULKAS
// ==========================================
function calculateConversion() {
    const amount = parseFloat(document.getElementById('convAmount').value);
    const type = document.getElementById('convFrom').value;
    if (isNaN(amount)) return;
    // Asumsi: 1 Cup Tepung = 120g, 1 SDM = 15g
    let result = type === 'cup' ? amount * 120 : amount * 15;
    document.getElementById('convResult').value = `${result} Gram / Ml`;
}

const listData = (key) => JSON.parse(localStorage.getItem(key)) || [];
const saveData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Belanja
let groceries = listData('bunda_groceries');
function renderGroc() {
    const ul = document.getElementById("groceryList"); ul.innerHTML = "";
    groceries.forEach((item, i) => {
        ul.innerHTML += `<li><span>${item}</span><button class="del-btn" onclick="delGroc(${i})"><i class="fa-solid fa-xmark"></i></button></li>`;
    });
    saveData('bunda_groceries', groceries);
}
function addItem() {
    const val = document.getElementById("groceryInput").value.trim();
    if (val) { groceries.push(val); document.getElementById("groceryInput").value = ""; renderGroc(); }
}
function delGroc(i) { groceries.splice(i, 1); renderGroc(); }
renderGroc();

// Pantry
let pantry = listData('bunda_pantry');
function renderPantry() {
    const ul = document.getElementById('pantryList'); ul.innerHTML = '';
    pantry.forEach((item, i) => {
        let cls = item.status === 'Segar' ? 'segar' : 'kritis';
        ul.innerHTML += `<li><span>${item.name} <span class="badge ${cls}">${item.status}</span></span><button class="del-btn" onclick="delPantry(${i})"><i class="fa-solid fa-xmark"></i></button></li>`;
    });
    saveData('bunda_pantry', pantry);
}
function addPantry() {
    const n = document.getElementById('pantryInput').value.trim();
    const s = document.getElementById('pantryStatus').value;
    if (n) { pantry.push({ name: n, status: s }); document.getElementById('pantryInput').value = ''; renderPantry(); }
}
function delPantry(i) { pantry.splice(i, 1); renderPantry(); }
renderPantry();

// ==========================================
// 4. KEUANGAN: TABUNGAN & TRANSAKSI
// ==========================================
let saved = parseInt(localStorage.getItem('bunda_saved')) || 0;
function updateSaving() {
    document.getElementById('savedAmount').innerText = `Rp ${saved.toLocaleString('id-ID')}`;
    let pct = (saved / 5000000) * 100;
    if (pct > 100) pct = 100;
    document.getElementById('savingProgress').style.width = `${pct}%`;
    localStorage.setItem('bunda_saved', saved);
}
function addSaving() {
    const val = parseInt(document.getElementById('saveInput').value);
    if (val > 0) { saved += val; document.getElementById('saveInput').value = ''; updateSaving(); }
}
updateSaving();

let txs = listData('bunda_txs');
function renderTx() {
    const tb = document.getElementById("expenseBody"); tb.innerHTML = "";
    let balance = 0;
    txs.forEach((tx, i) => {
        if (tx.type === 'masuk') balance += tx.amount; else balance -= tx.amount;
        let badge = tx.type === 'masuk' ? 'badge masuk' : 'badge keluar';
        let icon = tx.type === 'masuk' ? '+' : '-';
        tb.innerHTML += `<tr>
            <td>${tx.name}</td>
            <td><span class="${badge}">${tx.type.toUpperCase()}</span></td>
            <td style="font-weight:600;">${icon} Rp ${tx.amount.toLocaleString('id-ID')}</td>
            <td><button class="del-btn" onclick="delTx(${i})"><i class="fa-solid fa-trash"></i></button></td>
        </tr>`;
    });
    document.getElementById("balanceAmount").innerText = `Rp ${balance.toLocaleString('id-ID')}`;
    saveData('bunda_txs', txs);
}
function addTransaction() {
    const n = document.getElementById("expName").value.trim();
    const a = parseInt(document.getElementById("expPrice").value);
    const t = document.getElementById("expType").value;
    if (n && a > 0) {
        txs.push({ name: n, amount: a, type: t });
        document.getElementById("expName").value = ""; document.getElementById("expPrice").value = "";
        renderTx();
    }
}
function delTx(i) { txs.splice(i, 1); renderTx(); }
renderTx();

// ==========================================
// 5. KELUARGA: TUGAS & KONTAK
// ==========================================
let tasks = listData('bunda_tasks');
function renderTask() {
    const ul = document.getElementById('taskList'); ul.innerHTML = '';
    tasks.forEach((t, i) => {
        let style = t.done ? 'text-decoration: line-through; color: var(--text-muted);' : '';
        let icon = t.done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
        ul.innerHTML += `<li>
            <span style="cursor:pointer; ${style}" onclick="toggleTask(${i})"><i class="${icon}" style="color:var(--primary); margin-right:10px;"></i>${t.name}</span>
            <button class="del-btn" onclick="delTask(${i})"><i class="fa-solid fa-xmark"></i></button>
        </li>`;
    });
    saveData('bunda_tasks', tasks);
}
function addTask() {
    const n = document.getElementById('taskInput').value.trim();
    if (n) { tasks.push({ name: n, done: false }); document.getElementById('taskInput').value = ''; renderTask(); }
}
function toggleTask(i) { tasks[i].done = !tasks[i].done; renderTask(); }
function delTask(i) { tasks.splice(i, 1); renderTask(); }
renderTask();

let contacts = listData('bunda_contacts');
function renderContact() {
    const ul = document.getElementById('contactList'); ul.innerHTML = '';
    contacts.forEach((c, i) => {
        ul.innerHTML += `<li>
            <span><strong>${c.name}</strong><br><small class="text-muted"><i class="fa-solid fa-phone"></i> ${c.num}</small></span>
            <button class="del-btn" onclick="delContact(${i})"><i class="fa-solid fa-xmark"></i></button>
        </li>`;
    });
    saveData('bunda_contacts', contacts);
}
function addContact() {
    const n = document.getElementById('contactName').value.trim();
    const m = document.getElementById('contactNum').value.trim();
    if (n && m) { contacts.push({ name: n, num: m }); document.getElementById('contactName').value = ''; document.getElementById('contactNum').value = ''; renderContact(); }
}
function delContact(i) { contacts.splice(i, 1); renderContact(); }
renderContact();

// ==========================================
// 6. ZONA ANAK: SCREEN TIME, BINTANG & KUIS
// ==========================================
// Screen Time Timer (Format HH:MM:SS)
let stTime = parseInt(localStorage.getItem('bunda_st')) || 3600; // Default 1 Jam
let stInterval, stRunning = false;

function updateST() {
    let h = Math.floor(stTime / 3600).toString().padStart(2, '0');
    let m = Math.floor((stTime % 3600) / 60).toString().padStart(2, '0');
    let s = (stTime % 60).toString().padStart(2, '0');
    document.getElementById("screenTimeDisplay").innerText = `${h}:${m}:${s}`;
    localStorage.setItem('bunda_st', stTime);
}
function addScreenTime(mins) { stTime += mins * 60; updateST(); }
function toggleScreenTime() {
    const btn = document.getElementById("stStartBtn");
    if (stRunning) {
        clearInterval(stInterval); stRunning = false;
        btn.innerHTML = '<i class="fa-solid fa-play"></i> Lanjut Potong';
    } else {
        if (stTime <= 0) return alert("Waktu anak sudah habis!");
        stRunning = true;
        btn.innerHTML = '<i class="fa-solid fa-pause"></i> Jeda Waktu';
        stInterval = setInterval(() => {
            if (stTime > 0) { stTime--; updateST(); }
            else { clearInterval(stInterval); stRunning = false; updateST(); alert("WAKTU GADGET ANAK HABIS! 🛑"); }
        }, 1000);
    }
}
function resetScreenTime() { clearInterval(stInterval); stRunning = false; stTime = 3600; updateST(); document.getElementById("stStartBtn").innerHTML = '<i class="fa-solid fa-play"></i> Mulai Potong'; }
updateST();

// Papan Bintang
let stars = parseInt(localStorage.getItem('bunda_stars')) || 0;
let keb = listData('bunda_keb');
function renderKeb() {
    document.getElementById('totalStars').innerText = stars;
    const ul = document.getElementById('kebaikanList'); ul.innerHTML = '';
    keb.forEach((k, i) => {
        let action = k.done ? '<i class="fa-solid fa-circle-check" style="color: var(--success); font-size: 1.5rem;"></i>' : `<button class="btn btn-warning" style="padding:5px 10px;" onclick="claim(${i})">Klaim</button>`;
        let style = k.done ? 'text-decoration: line-through; color: var(--text-muted);' : '';
        ul.innerHTML += `<li><span style="${style}">${k.name}</span> <div style="display:flex; gap:10px; align-items:center;">${action} <button class="del-btn" onclick="delKeb(${i})"><i class="fa-solid fa-trash"></i></button></div></li>`;
    });
    localStorage.setItem('bunda_stars', stars);
    saveData('bunda_keb', keb);
}
function addKebaikan() {
    const n = document.getElementById('kebaikanInput').value.trim();
    if (n) { keb.push({ name: n, done: false }); document.getElementById('kebaikanInput').value = ''; renderKeb(); }
}
function claim(i) { keb[i].done = true; stars++; renderKeb(); }
function delKeb(i) { keb.splice(i, 1); renderKeb(); }
renderKeb();

// Kuis Asah Otak
let currentAns = 0;
function genSoal() {
    let a = Math.floor(Math.random() * 20) + 1; let b = Math.floor(Math.random() * 10) + 1;
    currentAns = a + b;
    document.getElementById('mathQuestion').innerText = `${a} + ${b} = ?`;
    document.getElementById('mathAnswer').value = ''; document.getElementById('quizFeedback').innerText = '';
}
function checkMathAnswer() {
    const ans = parseInt(document.getElementById('mathAnswer').value);
    const fb = document.getElementById('quizFeedback');
    if (isNaN(ans)) { fb.innerText = "Ketik jawaban!"; fb.style.color = "var(--warning)"; return; }
    if (ans === currentAns) {
        fb.innerHTML = '<i class="fa-solid fa-star"></i> Benar! +1 Bintang'; fb.style.color = "var(--success)";
        stars++; renderKeb(); setTimeout(genSoal, 1500);
    } else {
        fb.innerHTML = '<i class="fa-solid fa-xmark"></i> Salah, coba lagi!'; fb.style.color = "var(--danger)";
    }
}
genSoal();