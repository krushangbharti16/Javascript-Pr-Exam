let tasks = [];
let editingTaskId = null;

const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const addTaskBtn = document.getElementById('add-task-btn');
const priorityFilter = document.getElementById('priority-filter');
const searchInput = document.getElementById('search-input');
const imageUrlInput = document.getElementById('image-url');

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    displayTasks();
}
function displayTasks() {
    let filteredTasks = tasks.filter(task => {
        const priorityMatch = priorityFilter.value === 'all' || task.priority === priorityFilter.value;
        const searchTerm = searchInput.value.toLowerCase();
        const searchMatch = task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm);

        return priorityMatch && searchMatch;
    });

    taskList.innerHTML = '';

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: var(--text-muted);">No tasks found. Time to relax, or add a new task!</li>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority}`;
        li.setAttribute('data-id', task.id);

        const formattedDate = new Date(task.dueDate).toLocaleDateString('en-GB');
        const imageHtml = task.imageUrl
            ? `<img src="${task.imageUrl}" alt="${task.title} image" class="task-image" onerror="this.style.display='none';">`
            : '';

        li.innerHTML = `
            ${imageHtml}
            <div class="task-details">
                <h4><i class="fas fa-thumbtack"></i> ${task.title}</h4>
                <p>${task.description || 'No description provided.'}</p>
            </div>
            <div class="task-meta">
                <span><i class="fas fa-calendar-check"></i> Due: ${formattedDate}</span>
                <span class="priority priority-${task.priority}">${task.priority}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" onclick="startEditTask('${task.id}')"><i class="fas fa-edit"></i> Edit</button>
                <button class="delete-btn" onclick="deleteTask('${task.id}')"><i class="fas fa-trash-alt"></i> Delete</button>
            </div>
        `;

        taskList.appendChild(li);
    });
}

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const dueDate = document.getElementById('dueDate').value;
    const priority = document.getElementById('priority').value;
    const imageUrl = imageUrlInput.value.trim();

    if (!title || !dueDate) {
        alert('Please fill in the Title and Due Date.');
        return;
    }

    if (editingTaskId) {

        const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
        if (taskIndex > -1) {
            tasks[taskIndex].title = title;
            tasks[taskIndex].description = description;
            tasks[taskIndex].dueDate = dueDate;
            tasks[taskIndex].priority = priority;
            tasks[taskIndex].imageUrl = imageUrl;

            alert('Product updated successfully!');
        }

        editingTaskId = null;
        addTaskBtn.textContent = 'Add Task';
    } else {

        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            dueDate,
            priority,
            imageUrl,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        alert('Product added successfully!');
    }
    taskForm.reset();
    saveTasks();
    displayTasks();
});

function startEditTask(taskId) {
    const taskToEdit = tasks.find(t => t.id === taskId);
    if (!taskToEdit) return;
    document.getElementById('title').value = taskToEdit.title;
    document.getElementById('description').value = taskToEdit.description;
    document.getElementById('dueDate').value = taskToEdit.dueDate;
    document.getElementById('priority').value = taskToEdit.priority;
    imageUrlInput.value = taskToEdit.imageUrl || '';
    editingTaskId = taskId;
    addTaskBtn.textContent = 'Save Changes';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this product?')) {
        tasks = tasks.filter(task => task.id !== taskId);

        if (editingTaskId === taskId) {
            editingTaskId = null;
            addTaskBtn.textContent = 'Add Task';
            taskForm.reset();
        }

        saveTasks();
        displayTasks();

        alert('Product deleted successfully!');
    }
}
priorityFilter.addEventListener('change', displayTasks);
searchInput.addEventListener('input', displayTasks);

document.addEventListener('DOMContentLoaded', loadTasks);