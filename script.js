// Task Management System - Jotham and Sons

class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.initializeEventListeners();
        this.renderTasks();
    }

    // Load tasks from local storage
    loadTasks() {
        const saved = localStorage.getItem('jotham-and-sons-tasks');
        return saved ? JSON.parse(saved) : [];
    }

    // Save tasks to local storage
    saveTasks() {
        localStorage.setItem('jotham-and-sons-tasks', JSON.stringify(this.tasks));
    }

    // Initialize event listeners
    initializeEventListeners() {
        document.getElementById('taskForm').addEventListener('submit', (e) => this.addTask(e));
        document.getElementById('searchInput').addEventListener('input', () => this.renderTasks());
        document.getElementById('statusFilter').addEventListener('change', () => this.renderTasks());
        document.getElementById('priorityFilter').addEventListener('change', () => this.renderTasks());
    }

    // Add new task
    addTask(e) {
        e.preventDefault();

        const description = document.getElementById('taskInput').value.trim();
        const dueDate = document.getElementById('dueDateInput').value;
        const priority = document.getElementById('priorityInput').value;

        if (!description || !dueDate || !priority) {
            alert('Please fill in all fields');
            return;
        }

        const task = {
            id: Date.now(),
            description,
            dueDate,
            priority,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();

        // Reset form
        document.getElementById('taskForm').reset();
    }

    // Delete task
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.renderTasks();
        }
    }

    // Update task status
    updateStatus(id, newStatus) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.status = newStatus;
            this.saveTasks();
            this.renderTasks();
        }
    }

    // Get filtered tasks
    getFilteredTasks() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const statusFilter = document.getElementById('statusFilter').value;
        const priorityFilter = document.getElementById('priorityFilter').value;

        return this.tasks.filter(task => {
            const matchesSearch = task.description.toLowerCase().includes(searchTerm);
            const matchesStatus = !statusFilter || task.status === statusFilter;
            const matchesPriority = !priorityFilter || task.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }

    // Format date
    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    // Check if task is overdue
    isOverdue(dueDate, status) {
        if (status === 'completed') return false;
        return new Date(dueDate) < new Date();
    }

    // Render tasks
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        const tasksList = document.getElementById('tasksList');

        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '<p class="empty-message">No tasks found. Create one to get started!</p>';
            return;
        }

        // Sort tasks by date
        filteredTasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        tasksList.innerHTML = filteredTasks.map(task => this.createTaskElement(task)).join('');

        // Attach event listeners to buttons
        tasksList.querySelectorAll('.status-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.dataset.taskId);
                const newStatus = e.target.dataset.status;
                this.updateStatus(taskId, newStatus);
            });
        });

        tasksList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.dataset.taskId);
                this.deleteTask(taskId);
            });
        });
    }

    // Create task element HTML
    createTaskElement(task) {
        const isOverdue = this.isOverdue(task.dueDate, task.status);
        const overdueClass = isOverdue ? 'overdue' : '';

        const statusOptions = ['pending', 'in-progress', 'completed']
            .filter(status => status !== task.status)
            .map(status => `
                <button class="btn btn-status status-btn" data-task-id="${task.id}" data-status="${status}">
                    Mark as ${status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                </button>
            `)
            .join('');

        return `
            <div class="task-card priority-${task.priority} status-${task.status}">
                <div class="task-header">
                    <div class="task-description">${this.escapeHtml(task.description)}</div>
                </div>
                <div class="task-meta">
                    <div class="task-date">
                        <strong>Due:</strong> ${this.formatDate(task.dueDate)}
                        ${isOverdue ? '<span style="color: #e74c3c; margin-left: 10px; font-weight: bold;">(OVERDUE)</span>' : ''}
                    </div>
                    <div>
                        <span class="priority-badge ${task.priority}">${task.priority.toUpperCase()}</span>
                        <span class="task-status ${task.status}">${task.status.toUpperCase().replace('-', ' ')}</span>
                    </div>
                </div>
                <div class="task-actions">
                    ${statusOptions}
                    <button class="btn btn-delete delete-btn" data-task-id="${task.id}">Delete Task</button>
                </div>
            </div>
        `;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>'"?]/g, m => map[m]);
    }
}

// Initialize Task Manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});
