
// ===================================
// TASKFLOW - PERSONAL TASK PLANNER
// ===================================

function initTaskFlow() {

    // ===================================
    // ELEMENT HTML
    // ===================================

    const taskInput = document.getElementById("taskInput");
    const startDateInput = document.getElementById("startDate");
    const endDateInput = document.getElementById("endDate");
    const addButton = document.getElementById("addButton");

    const taskList = document.getElementById("taskList");
    const taskStatusFilter = document.getElementById("taskStatusFilter");
    const paginationContainer = document.createElement("div");
paginationContainer.className = "task-pagination";

if (taskList) {
    taskList.insertAdjacentElement("afterend", paginationContainer);
}
    const calendarGrid = document.getElementById("calendarGrid");
    const monthLabel = document.getElementById("monthLabel");
    const selectedDateLabel = document.getElementById("selectedDateLabel");
    const dayTaskCount = document.getElementById("dayTaskCount");

    const selectAllCheckbox = document.getElementById("selectAllTasks");
    const deleteSelectedButton = document.getElementById("deleteSelectedButton");
    const deleteAllButton = document.getElementById("deleteAllButton");
    const selectedCountLabel = document.getElementById("selectedCount");

    const totalTasksLabel = document.getElementById("totalTasks");
    const completedTasksLabel = document.getElementById("completedTasks");
    const remainingTasksLabel = document.getElementById("remainingTasks");
    const progressPercentLabel = document.getElementById("progressPercent");
    const progressFill = document.getElementById("progressFill");

    const prevMonthButton = document.getElementById("prevMonth");
    const nextMonthButton = document.getElementById("nextMonth");
    const todayLabel = document.getElementById("todayLabel");


    // ===================================
    // TANGGAL
    // ===================================

    const today = new Date();

    function toISODate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function parseDate(value) {
        const [year, month, day] = value.split("-").map(Number);
        return new Date(year, month - 1, day);
    }

    function formatDate(value) {
        return parseDate(value).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    const todayString = toISODate(today);

    let selectedDate = todayString;

    let currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    if (startDateInput) startDateInput.value = todayString;
    if (endDateInput) endDateInput.value = todayString;


    // ===================================
    // LOCAL STORAGE
    // ===================================

    let tasks = [];

    try {
        const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];
        tasks = Array.isArray(savedTasks) ? savedTasks : [];
    } catch (error) {
        console.error("Data task tidak bisa dibaca:", error);
        tasks = [];
    }

    // Mempertahankan data lama
    tasks = tasks.map((task, index) => ({
        ...task,
        id: task.id || `old-${index}-${Date.now()}`,
        date: task.date || todayString,
        completed: Boolean(task.completed)
    }));

    let selectedTaskIds = new Set();
    let currentTaskPage = 1;
    const tasksPerPage = 5;

    function saveTasks() {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }


    // ===================================
    // STATISTICS
    // ===================================

    function renderStats() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const remaining = total - completed;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        if (totalTasksLabel) {
            totalTasksLabel.textContent = total;
        }

        if (completedTasksLabel) {
            completedTasksLabel.textContent = completed;
        }

        if (remainingTasksLabel) {
            remainingTasksLabel.textContent = remaining;
        }

        if (progressPercentLabel) {
            progressPercentLabel.textContent = percentage + "%";
        }

        if (progressFill) {
            progressFill.style.width = percentage + "%";
        }
    }


    // ===================================
    // CALENDAR
    // ===================================

    function renderCalendar() {

        if (!calendarGrid) return;

        calendarGrid.innerHTML = "";

        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        if (monthLabel) {
            monthLabel.textContent = currentMonth.toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric"
            });
        }

        const firstDay = new Date(year, month, 1);

        const startDay = (firstDay.getDay() + 6) % 7;

        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // KOTAK KOSONG SEBELUM TANGGAL 1

        for (let i = 0; i < startDay; i++) {

            const empty = document.createElement("div");

            empty.className = "calendar-empty";

            calendarGrid.appendChild(empty);
        }

        // TANGGAL KALENDER

        for (let day = 1; day <= daysInMonth; day++) {

            const date = toISODate(
                new Date(year, month, day)
            );

            const dayTasks = tasks.filter(
                task => task.date === date
            );

            const button = document.createElement("button");

            button.type = "button";
            button.className = "calendar-day";
            button.dataset.date = date;

            const number = document.createElement("span");

            number.textContent = day;

            button.appendChild(number);

            if (date === selectedDate) {
                button.classList.add("selected");
            }

            if (date === todayString) {
                button.classList.add("today");
            }

            if (dayTasks.length > 0) {

                button.classList.add("has-task");

                const dot = document.createElement("span");

                dot.className = "task-dot";

                button.appendChild(dot);
            }

            calendarGrid.appendChild(button);
        }
    }


    // ===================================
    // PILIH TANGGAL
    // ===================================

    if (calendarGrid) {

        calendarGrid.addEventListener("click", function(event) {

            const button = event.target.closest("[data-date]");

            if (!button) return;

            selectedDate = button.dataset.date;

            // Pilihan task tidak dihapus saat pindah tanggal
            renderAll();
        });
    }


    // ===================================
    // PINDAH BULAN
    // ===================================

    function changeMonth(amount) {

    currentMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1
    );

    selectedDate = toISODate(currentMonth);

    renderAll();
}

if (prevMonthButton) {
    prevMonthButton.addEventListener("click", () => {
        changeMonth(-1);
    });
}

if (nextMonthButton) {
    nextMonthButton.addEventListener("click", () => {
        changeMonth(1);
    });
}

// FILTER STATUS
if (taskStatusFilter) {
    taskStatusFilter.addEventListener("change", function() {
        currentTaskPage = 1;
        renderTasks();
    });
}

    // ===================================
    // DISPLAY TASK
    // ===================================


function renderTasks() {

    if (!taskList) return;

    taskList.innerHTML = "";

    // AMBIL SEMUA TASK
    const allTasks = [...tasks].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    // FILTER STATUS
    const filterValue = taskStatusFilter
        ? taskStatusFilter.value
        : "all";

    const filteredTasks = allTasks.filter(task => {

        if (filterValue === "pending") {
            return !task.completed;
        }

        if (filterValue === "completed") {
            return task.completed;
        }

        return true;
    });

    // PAGINATION DATA
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);

    if (currentTaskPage > totalPages) {
        currentTaskPage = Math.max(1, totalPages);
    }

    const startIndex = (currentTaskPage - 1) * tasksPerPage;

    const paginatedTasks = filteredTasks.slice(
        startIndex,
        startIndex + tasksPerPage
    );

    if (selectedDateLabel) {
        selectedDateLabel.textContent =
            "Semua jadwal · Seluruh tanggal";
    }

    if (dayTaskCount) {
        dayTaskCount.textContent = `${filteredTasks.length} Tasks`;
    }

    // TAMPILKAN TASK
    if (filteredTasks.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-state";
        empty.textContent = "Belum ada task yang dijadwalkan.";

        taskList.appendChild(empty);

    } else {

        paginatedTasks.forEach(task => {

            const li = document.createElement("li");

            // CHECKBOX
            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.className = "task-checkbox";
            checkbox.checked = selectedTaskIds.has(task.id);

            checkbox.addEventListener("change", () => {

                if (checkbox.checked) {
                    selectedTaskIds.add(task.id);
                } else {
                    selectedTaskIds.delete(task.id);
                }

                updateBulkControls();
            });

            // INFORMASI TASK
            const info = document.createElement("div");

            info.className = "task-info";

            const name = document.createElement("span");

            name.textContent = task.text;

            const dateLabel = document.createElement("small");

            dateLabel.className = "task-date";
            dateLabel.textContent = formatDate(task.date);

            info.appendChild(name);
            info.appendChild(dateLabel);

            // TOMBOL ACTION
            const actions = document.createElement("div");

            actions.className = "task-actions";

            const completeButton = document.createElement("button");

            completeButton.textContent = task.completed ? "Undo" : "Done";
            completeButton.className = "done-button";

            completeButton.addEventListener("click", () => {
                completeTask(task.id);
            });

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actions.appendChild(completeButton);
            actions.appendChild(deleteButton);

            li.appendChild(checkbox);
            li.appendChild(info);
            li.appendChild(actions);

            if (task.completed) {
                li.classList.add("completed");
            }

            taskList.appendChild(li);

        }); // PENUTUP FOREACH

    } // PENUTUP ELSE

    // PAGINATION BUTTON
    paginationContainer.innerHTML = "";

    if (totalPages > 1) {

        const previousButton = document.createElement("button");

        previousButton.textContent = "← Previous";
        previousButton.disabled = currentTaskPage === 1;

        previousButton.addEventListener("click", () => {
            currentTaskPage--;
            renderTasks();
        });

        paginationContainer.appendChild(previousButton);

        const pageInfo = document.createElement("span");

        pageInfo.textContent = `Page ${currentTaskPage} of ${totalPages}`;

        paginationContainer.appendChild(pageInfo);

        const nextButton = document.createElement("button");

        nextButton.textContent = "Next →";
        nextButton.disabled = currentTaskPage === totalPages;

        nextButton.addEventListener("click", () => {
            currentTaskPage++;
            renderTasks();
        });

        paginationContainer.appendChild(nextButton);
    }

    updateBulkControls();

}

    // ===================================
    // UPDATE SELECT ALL
    // ===================================

    function updateBulkControls() {

        const total = tasks.length;

        const selectedCount = tasks.filter(
            task => selectedTaskIds.has(task.id)
        ).length;

        if (selectedCountLabel) {
            selectedCountLabel.textContent =
                `${selectedCount} selected`;
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.checked =
                total > 0 && selectedCount === total;
        }

        if (deleteSelectedButton) {
            deleteSelectedButton.disabled =
                selectedCount === 0;
        }
    }


    // ===================================
    // SELECT ALL
    // ===================================

    if (selectAllCheckbox) {

        selectAllCheckbox.addEventListener("change", function() {

            if (selectAllCheckbox.checked) {

                tasks.forEach(task => {
                    selectedTaskIds.add(task.id);
                });

            } else {

                selectedTaskIds.clear();
            }

            renderTasks();
        });
    }


    // ===================================
    // DELETE SELECTED
    // ===================================

    if (deleteSelectedButton) {

        deleteSelectedButton.addEventListener("click", function() {

            if (selectedTaskIds.size === 0) return;

            const confirmed = confirm(
                `Yakin ingin menghapus ${selectedTaskIds.size} task yang dipilih?`
            );

            if (!confirmed) return;

            tasks = tasks.filter(
                task => !selectedTaskIds.has(task.id)
            );

            selectedTaskIds.clear();

            saveTasks();
            renderAll();
        });
    }


    // ===================================
    // DELETE ALL
    // ===================================

    if (deleteAllButton) {

        deleteAllButton.addEventListener("click", function() {

            if (tasks.length === 0) {
                alert("Belum ada task untuk dihapus.");
                return;
            }

            const confirmed = confirm(
                "Yakin ingin menghapus SEMUA task?"
            );

            if (!confirmed) return;

            tasks = [];
            selectedTaskIds.clear();

            saveTasks();
            renderAll();
        });
    }


    // ===================================
    // ADD TASK
    // ===================================

    function addTask() {

        if (!taskInput || !startDateInput || !endDateInput) return;

        const text = taskInput.value.trim();

        const startValue = startDateInput.value;
        const endValue = endDateInput.value;

        if (!text) {
            alert("Masukkan nama task terlebih dahulu!");
            return;
        }

        if (!startValue || !endValue) {
            alert("Pilih tanggal mulai dan berakhir!");
            return;
        }

        if (startValue > endValue) {
            alert("Tanggal akhir tidak boleh sebelum tanggal mulai!");
            return;
        }

        const start = parseDate(startValue);
        const end = parseDate(endValue);

        const difference = Math.round(
            (end - start) / 86400000
        );

        if (difference > 365) {
            alert("Maksimal jadwal adalah 366 hari.");
            return;
        }

        let created = 0;

        // Membuat task untuk setiap hari
        const current = new Date(start);

        while (current <= end) {

            const date = toISODate(current);

            tasks.push({
                id: `task-${Date.now()}-${created}-${Math.random()}`,
                text: text,
                completed: false,
                date: date
            });

            created++;

            current.setDate(current.getDate() + 1);
        }

        saveTasks();

        selectedDate = startValue;

        currentMonth = new Date(
            start.getFullYear(),
            start.getMonth(),
            1
        );

        taskInput.value = "";

        startDateInput.value = selectedDate;
        endDateInput.value = selectedDate;

        renderAll();

        alert(`Berhasil! ${created} task harian berhasil dibuat.`);
    }

    if (addButton) {
        addButton.addEventListener("click", addTask);
    }

    if (taskInput) {

        taskInput.addEventListener("keydown", function(event) {

            if (event.key === "Enter") {
                addTask();
            }
        });
    }


    // ===================================
    // COMPLETE TASK
    // ===================================

    function completeTask(id) {

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        task.completed = !task.completed;

        saveTasks();

        renderAll();
    }


    // ===================================
    // DELETE SINGLE TASK
    // ===================================

    function deleteTask(id) {

        const confirmed = confirm(
            "Yakin ingin menghapus task ini?"
        );

        if (!confirmed) return;

        tasks = tasks.filter(
            task => task.id !== id
        );

        selectedTaskIds.delete(id);

        saveTasks();

        renderAll();
    }


    // ===================================
    // RENDER ALL
    // ===================================

    function renderAll() {

        renderStats();

        renderCalendar();

        renderTasks();
    }


    // ===================================
    // HEADER DATE
    // ===================================

    if (todayLabel) {
        todayLabel.textContent = formatDate(todayString);
    }


    // ===================================
    // SIMPAN DAN JALANKAN APLIKASI
    // ===================================

    saveTasks();

    renderAll();

}


// Pastikan HTML sudah siap sebelum JavaScript berjalan
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTaskFlow);
} else {
    initTaskFlow();
}
