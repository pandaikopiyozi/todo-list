/**
 * ==============================================================================
 * SCRIPT.JS - To-Do List Application
 * Dibuat menggunakan Vanilla JavaScript murni tanpa framework eksternal
 * 
 * Fitur:
 * 1. Tambah tugas baru (Validation + Enter key)
 * 2. Tandai tugas selesai / aktif (Toggle checkbox)
 * 3. Hapus tugas tunggal (Animasi smooth)
 * 4. Edit tugas langsung di tempat (Inline edit)
 * 5. Filter tugas: All, Active, Completed
 * 6. Hitung jumlah tugas tersisa (Unfinished tasks counter)
 * 7. Hapus semua tugas yang telah selesai (Clear completed)
 * 8. Penyimpanan otomatis di LocalStorage
 * 9. Tampilan tanggal hari ini secara dinamis
 * 10. Kutipan motivasi produktivitas
 * 11. Efek animasi bintang berkelip (Twinkling & Sparkling Stars)
 * ==============================================================================
 */

// Menjalankan kode setelah seluruh dokumen DOM selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. ELEMEN DOM (Document Object Model)
  // ==========================================
  const todoForm = document.getElementById("todoForm");
  const taskInput = document.getElementById("taskInput");
  const inputError = document.getElementById("inputError");
  const taskList = document.getElementById("taskList");
  const emptyState = document.getElementById("emptyState");
  const emptyTitle = document.getElementById("emptyTitle");
  const emptySubtitle = document.getElementById("emptySubtitle");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const remainingTasksCount = document.getElementById("remainingTasksCount");
  const clearCompletedBtn = document.getElementById("clearCompletedBtn");
  const currentDateEl = document.getElementById("currentDate");
  const motivationalQuoteEl = document.getElementById("motivationalQuote");
  const progressBar = document.getElementById("progressBar");
  const progressPercent = document.getElementById("progressPercent");
  const starsContainer = document.getElementById("starsContainer");

  // Elemen badge counter pada tab filter
  const countAll = document.getElementById("countAll");
  const countActive = document.getElementById("countActive");
  const countCompleted = document.getElementById("countCompleted");

  // ==========================================
  // 2. STATE APLIKASI
  // ==========================================
  // Kunci penyimpanan data di browser LocalStorage
  const STORAGE_KEY = "daily_tasks_data_v1";

  // Memuat data awal dari LocalStorage atau array default jika baru pertama kali dibuka
  let tasks = loadTasksFromStorage();

  // Status filter aktif ('all' | 'active' | 'completed')
  let currentFilter = "all";

  // Menyimpan ID tugas yang sedang diedit (-1 jika tidak ada yang diedit)
  let editingTaskId = null;

  // Daftar kutipan motivasi harian
  const motivationalQuotes = [
    "“Langkah kecil hari ini adalah awal kesuksesan besar besok.”",
    "“Fokus pada satu hal hingga selesai, baru lanjutkan ke hal berikutnya.”",
    "“Produktivitas bukan tentang sibuk, tapi tentang hasil yang bermakna.”",
    "“Kerjakan apa yang penting sekarang, jangan menunda pekerjaan.”",
    "“Setiap centang tugas yang selesai adalah kemenangan kecil!”",
    "“Konsistensi harian adalah kunci utama menuju mimpi besarmu.”",
    "“Mulai dari yang mudah, selesaikan dengan luar biasa.”"
  ];

  // ==========================================
  // 3. FUNGSI INISIALISASI (INIT)
  // ==========================================
  function initApp() {
    initStarsAnimation();
    renderCurrentDate();
    renderMotivationalQuote();
    renderTasks();
    setupEventListeners();
  }

  // ==========================================
  // 4. ANIMASI BINTANG BERKELIP (STAR GENERATOR)
  // ==========================================
  /**
   * Membuat bintang-bintang berkelip dan bertebaran di latar belakang
   */
  function initStarsAnimation() {
    if (!starsContainer) return;

    // Bersihkan kontainer jika ada elemen sebelumnya
    starsContainer.innerHTML = "";

    // 1. Generate 55 titik bintang bercahaya
    const starCount = 55;
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("div");
      star.className = "star";

      const size = Math.random() * 3 + 1.5; // Ukuran 1.5px - 4.5px
      const posX = Math.random() * 100;    // Posisi horizontal %
      const posY = Math.random() * 100;    // Posisi vertikal %
      const duration = Math.random() * 3 + 2; // Durasi kelip 2s - 5s
      const delay = Math.random() * 5;     // Jeda awal animasi

      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${posX}%`;
      star.style.top = `${posY}%`;
      star.style.animationDuration = `${duration}s`;
      star.style.animationDelay = `${delay}s`;

      // Variasi warna bintang: putih, lavender, atau keemasan
      const colorType = Math.random();
      if (colorType > 0.7) {
        star.style.backgroundColor = "#e9d5ff"; // Lavender
        star.style.boxShadow = "0 0 10px #c084fc, 0 0 16px #a855f7";
      } else if (colorType > 0.5) {
        star.style.backgroundColor = "#fef08a"; // Emas lembut
        star.style.boxShadow = "0 0 8px #fde047, 0 0 14px #eab308";
      }

      starsContainer.appendChild(star);
    }

    // 2. Generate 14 Bintang Berkilau 4 Sudut (✨ Sparkle Stars)
    const sparkleCount = 14;
    for (let i = 0; i < sparkleCount; i++) {
      const sparkle = document.createElement("div");
      sparkle.className = "sparkle-star";

      const size = Math.random() * 10 + 14; // Ukuran 14px - 24px
      const posX = Math.random() * 95;
      const posY = Math.random() * 95;
      const duration = Math.random() * 4 + 3; // 3s - 7s
      const delay = Math.random() * 4;

      sparkle.style.width = `${size}px`;
      sparkle.style.height = `${size}px`;
      sparkle.style.left = `${posX}%`;
      sparkle.style.top = `${posY}%`;
      sparkle.style.animationDuration = `${duration}s`;
      sparkle.style.animationDelay = `${delay}s`;

      // SVG Bintang 4-Titik (Four-Pointed Star)
      sparkle.innerHTML = `
        <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor">
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z"/>
        </svg>
      `;

      starsContainer.appendChild(sparkle);
    }

    // 3. Generate 2 Bintang Jatuh (Shooting Stars)
    for (let i = 0; i < 2; i++) {
      const shootingStar = document.createElement("div");
      shootingStar.className = "shooting-star";
      shootingStar.style.top = `${Math.random() * 40}%`;
      shootingStar.style.right = `${Math.random() * 40}%`;
      shootingStar.style.animationDelay = `${i * 4 + 1}s`;
      starsContainer.appendChild(shootingStar);
    }
  }

  // ==========================================
  // 5. LOCALSTORAGE MANAGEMENT
  // ==========================================
  /**
   * Mengambil data daftar tugas dari LocalStorage
   * @returns {Array} Array objek tugas
   */
  function loadTasksFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Gagal membaca LocalStorage:", e);
    }

    // Data default untuk pertama kali pengguna membuka aplikasi
    return [
      {
        id: 1,
        text: "Membuat rencana belajar hari ini",
        completed: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        text: "Mengerjakan tugas web design dengan rapi",
        completed: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        text: "Olahraga ringan 15 menit dan minum air putih",
        completed: false,
        createdAt: new Date().toISOString()
      }
    ];
  }

  /**
   * Menyimpan data tugas ke LocalStorage browser
   */
  function saveTasksToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Gagal menyimpan ke LocalStorage:", e);
    }
  }

  // ==========================================
  // 6. RENDER TANGGAL & MOTIVASI
  // ==========================================
  /**
   * Menampilkan tanggal hari ini dalam format Bahasa Indonesia yang rapi
   */
  function renderCurrentDate() {
    const today = new Date();
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    };

    try {
      const formattedDate = today.toLocaleDateString("id-ID", options);
      currentDateEl.textContent = formattedDate;
    } catch (e) {
      currentDateEl.textContent = today.toDateString();
    }
  }

  /**
   * Menampilkan kutipan motivasi secara acak
   */
  function renderMotivationalQuote() {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    motivationalQuoteEl.textContent = motivationalQuotes[randomIndex];
  }

  // ==========================================
  // 7. LOGIKA DATA TUGAS (CRUD)
  // ==========================================
  /**
   * Menambahkan tugas baru
   * @param {string} text - Nama/isi tugas
   */
  function addTask(text) {
    const trimmedText = text.trim();

    // Validasi input: tidak boleh kosong
    if (!trimmedText) {
      showInputError("Tugas tidak boleh kosong!");
      return;
    }

    // Buat objek tugas baru
    const newTask = {
      id: Date.now(), // Unique ID berdasarkan timestamp
      text: trimmedText,
      completed: false,
      createdAt: new Date().toISOString()
    };

    // Tambahkan di awal daftar (tugas terbaru di atas)
    tasks.unshift(newTask);

    // Simpan ke storage dan perbarui tampilan
    saveTasksToStorage();
    renderTasks();

    // Reset input form
    taskInput.value = "";
    clearInputError();
  }

  /**
   * Mengubah status selesai / belum selesai dari sebuah tugas
   * @param {number} taskId 
   */
  function toggleTaskStatus(taskId) {
    tasks = tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    saveTasksToStorage();
    renderTasks();
  }

  /**
   * Menghapus sebuah tugas berdasarkan ID dengan animasi
   * @param {number} taskId 
   * @param {HTMLElement} taskItemEl 
   */
  function deleteTask(taskId, taskItemEl) {
    if (taskItemEl) {
      taskItemEl.classList.add("removing");
      setTimeout(() => {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasksToStorage();
        renderTasks();
      }, 250);
    } else {
      tasks = tasks.filter(task => task.id !== taskId);
      saveTasksToStorage();
      renderTasks();
    }
  }

  /**
   * Mengaktifkan mode edit inline pada item tugas
   * @param {number} taskId 
   */
  function startEditing(taskId) {
    editingTaskId = taskId;
    renderTasks();
  }

  /**
   * Menyimpan perubahan teks tugas yang diedit
   * @param {number} taskId 
   * @param {string} newText 
   */
  function saveEditing(taskId, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
      alert("Nama tugas tidak boleh kosong saat diedit!");
      return;
    }

    tasks = tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, text: trimmed };
      }
      return task;
    });

    editingTaskId = null;
    saveTasksToStorage();
    renderTasks();
  }

  /**
   * Membatalkan mode edit inline
   */
  function cancelEditing() {
    editingTaskId = null;
    renderTasks();
  }

  /**
   * Menghapus semua tugas yang telah berstatus selesai (Completed)
   */
  function clearCompletedTasks() {
    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
      alert("Tidak ada tugas yang berstatus selesai untuk dihapus.");
      return;
    }

    const confirmClear = confirm(`Apakah kamu yakin ingin menghapus ${completedCount} tugas yang sudah selesai?`);
    if (confirmClear) {
      tasks = tasks.filter(task => !task.completed);
      saveTasksToStorage();
      renderTasks();
    }
  }

  // ==========================================
  // 8. RENDER DAFTAR TUGAS & STATISTIK
  // ==========================================
  /**
   * Menghitung statistik dan merender seluruh item tugas ke DOM
   */
  function renderTasks() {
    // 1. Hitung jumlah untuk statistik dan badge
    const totalCount = tasks.length;
    const activeTasks = tasks.filter(task => !task.completed);
    const completedTasks = tasks.filter(task => task.completed);
    const activeCount = activeTasks.length;
    const completedCount = completedTasks.length;

    // Perbarui teks footer "X tugas tersisa"
    remainingTasksCount.textContent = activeCount;

    // Perbarui angka badge pada tab filter
    countAll.textContent = totalCount;
    countActive.textContent = activeCount;
    countCompleted.textContent = completedCount;

    // Perbarui Progress Bar
    const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
    progressBar.style.width = `${percent}%`;
    progressPercent.textContent = `${percent}%`;

    // 2. Filter item sesuai tab yang aktif saat ini
    let filteredTasks = tasks;
    if (currentFilter === "active") {
      filteredTasks = activeTasks;
    } else if (currentFilter === "completed") {
      filteredTasks = completedTasks;
    }

    // 3. Tangani Empty State jika tidak ada item
    if (filteredTasks.length === 0) {
      taskList.innerHTML = "";
      emptyState.style.display = "flex";

      if (currentFilter === "active") {
        emptyTitle.textContent = "Tidak ada tugas aktif";
        emptySubtitle.textContent = "Bagus sekali! Semua tugas telah selesai dikerjakan.";
      } else if (currentFilter === "completed") {
        emptyTitle.textContent = "Belum ada tugas selesai";
        emptySubtitle.textContent = "Centang tugas di daftar untuk menandainya sebagai selesai.";
      } else {
        emptyTitle.textContent = "Belum ada tugas";
        emptySubtitle.textContent = "Ketik tugas di atas dan tekan Add Task untuk memulai hari produktifmu!";
      }
      return;
    }

    // Sembunyikan empty state jika ada tugas
    emptyState.style.display = "none";

    // 4. Render elemen list
    taskList.innerHTML = "";

    filteredTasks.forEach(task => {
      const li = document.createElement("li");
      li.className = `task-item ${task.completed ? "completed" : ""}`;
      li.dataset.id = task.id;

      // Jika tugas ini sedang dalam mode edit
      if (editingTaskId === task.id) {
        li.innerHTML = `
          <div class="edit-form">
            <input 
              type="text" 
              class="edit-input" 
              value="${escapeHtml(task.text)}" 
              maxlength="120"
            />
            <button type="button" class="btn btn-primary edit-save-btn">Simpan</button>
            <button type="button" class="btn edit-cancel-btn">Batal</button>
          </div>
        `;

        const editInput = li.querySelector(".edit-input");
        const saveBtn = li.querySelector(".edit-save-btn");
        const cancelBtn = li.querySelector(".edit-cancel-btn");

        setTimeout(() => editInput.focus(), 0);

        saveBtn.addEventListener("click", () => {
          saveEditing(task.id, editInput.value);
        });

        cancelBtn.addEventListener("click", () => {
          cancelEditing();
        });

        editInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            saveEditing(task.id, editInput.value);
          } else if (e.key === "Escape") {
            cancelEditing();
          }
        });

      } else {
        // Tampilan normal kartu tugas
        li.innerHTML = `
          <div class="task-left">
            <label class="checkbox-container" title="${task.completed ? 'Tandai belum selesai' : 'Tandai selesai'}">
              <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? "checked" : ""} 
              />
              <span class="custom-checkbox">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
            </label>
            <span class="task-title" title="Klik untuk mengubah status">${escapeHtml(task.text)}</span>
          </div>

          <div class="task-actions">
            <button class="action-btn edit-btn" title="Edit tugas" aria-label="Edit tugas">
              <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="action-btn delete-btn" title="Hapus tugas" aria-label="Hapus tugas">
              <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        `;

        // Event listener: Centang checkbox
        const checkbox = li.querySelector(".task-checkbox");
        checkbox.addEventListener("change", () => {
          toggleTaskStatus(task.id);
        });

        // Event listener: Klik pada teks tugas juga memicu toggle status
        const titleSpan = li.querySelector(".task-title");
        titleSpan.addEventListener("click", () => {
          toggleTaskStatus(task.id);
        });

        // Event listener: Tombol Edit
        const editBtn = li.querySelector(".edit-btn");
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          startEditing(task.id);
        });

        // Event listener: Tombol Hapus
        const deleteBtn = li.querySelector(".delete-btn");
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteTask(task.id, li);
        });
      }

      taskList.appendChild(li);
    });
  }

  // ==========================================
  // 9. EVENT LISTENERS
  // ==========================================
  function setupEventListeners() {
    // Submit form tambah tugas
    todoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addTask(taskInput.value);
    });

    // Menghilangkan pesan error saat pengguna mulai mengetik kembali
    taskInput.addEventListener("input", () => {
      if (taskInput.value.trim().length > 0) {
        clearInputError();
      }
    });

    // Tombol Clear Completed
    clearCompletedBtn.addEventListener("click", () => {
      clearCompletedTasks();
    });

    // Tab filter All, Active, Completed
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });

        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");

        currentFilter = btn.dataset.filter;
        renderTasks();
      });
    });

    // Generate ulang bintang jika ukuran layar diubah secara drastis
    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        initStarsAnimation();
      }, 300);
    });
  }

  // ==========================================
  // 10. HELPER FUNCTIONS
  // ==========================================
  /**
   * Menampilkan pesan error validasi input
   * @param {string} msg 
   */
  function showInputError(msg) {
    inputError.textContent = msg;
    taskInput.focus();
  }

  /**
   * Menghapus pesan error input
   */
  function clearInputError() {
    inputError.textContent = "";
  }

  /**
   * Mencegah potensi serangan XSS (Cross-Site Scripting) dengan membersihkan karakter HTML berbahaya
   * @param {string} str 
   * @returns {string} String yang aman
   */
  function escapeHtml(str) {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ==========================================
  // 11. JALANKAN APLIKASI
  // ==========================================
  initApp();
});
