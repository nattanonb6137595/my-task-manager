const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");

const taskList = document.getElementById("taskList");

const statusMessage = document.getElementById("statusMessage");


// เรียก API เพื่อแสดงรายการงาน
async function loadTasks() {

    try {

        statusMessage.textContent = "Loading...";

        const response = await fetch(
            `${API_BASE_URL}/api/tasks`
        );

        if (!response.ok) {
            throw new Error("Cannot load tasks");
        }

        const tasks = await response.json();

        renderTasks(tasks);

        statusMessage.textContent =
            `${tasks.length} tasks`;

    } catch (error) {

        statusMessage.textContent =
            "Unable to connect to server";

        console.error(error);

    }
}


// แสดงรายการงานบนหน้าเว็บ
function renderTasks(tasks) {

    taskList.innerHTML = "";

    tasks.forEach(task => {

        const li = document.createElement("li");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            updateTask(task.id, checkbox.checked);
        });


        const title = document.createElement("span");

        title.textContent = task.title;

        title.className = "task-title";

        if (task.completed) {
            title.classList.add("completed");
        }


        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });


        li.appendChild(checkbox);

        li.appendChild(title);

        li.appendChild(deleteButton);

        taskList.appendChild(li);

    });

}


// เพิ่มงาน
taskForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/tasks`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    title: title
                })
            }
        );

        if (!response.ok) {
            throw new Error("Cannot create task");
        }

        taskInput.value = "";

        await loadTasks();

    } catch (error) {

        alert("Unable to add task");

        console.error(error);

    }

});


// เปลี่ยนสถานะงาน
async function updateTask(id, completed) {

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/tasks/${id}`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    completed: completed
                })
            }
        );

        if (!response.ok) {
            throw new Error("Cannot update task");
        }

        await loadTasks();

    } catch (error) {

        alert("Unable to update task");

        console.error(error);

        await loadTasks();

    }

}


// ลบงาน
async function deleteTask(id) {

    if (!confirm("Delete this task?")) return;

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/tasks/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Cannot delete task");
        }

        await loadTasks();

    } catch (error) {

        alert("Unable to delete task");

        console.error(error);

    }

}


// โหลดข้อมูลเมื่อเปิดเว็บไซต์
loadTasks();