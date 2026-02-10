// Configuration
const API_URL = "http://localhost:5000/api";

// State Management
const state = {
    user: null,
    token: null,
    tasks: [],
    filteredTasks: [],
    activeFilter: 'all',
    analytics: null,
    currentView: 'tasks'
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    initAuth();
    router();
});

// Router
function router() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
        state.token = token;
        state.user = JSON.parse(userData);
        loadDashboard();
    } else {
        showAuthPage();
    }
}

// Create floating particles
function createParticles() {
    const container = document.getElementById('particles');
    const particleCount = 15;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.width = `${Math.random() * 150 + 50}px`;
        particle.style.height = particle.style.width;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 20}s`;
        particle.style.animationDuration = `${Math.random() * 10 + 15}s`;
        container.appendChild(particle);
    }
}

// Auth Page
function showAuthPage() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="auth-page page">
            <div class="auth-container">
                <div class="auth-logo">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                </div>
                <div class="auth-title">
                    <h1>TaskFlow</h1>
                </div>
                <p class="auth-subtitle">Organize your academic life</p>

                <div class="card">
                    <form id="auth-form">
                        <div id="name-group" class="form-group hidden">
                            <label for="name">Name</label>
                            <input type="text" id="name" class="form-input" placeholder="John Doe">
                        </div>
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" class="form-input" placeholder="you@example.com" required>
                        </div>
                        <div class="form-group">
                            <label for="password">Password</label>
                            <input type="password" id="password" class="form-input" placeholder="••••••••" required>
                        </div>
                        <div id="error-container"></div>
                        <button type="submit" class="btn btn-primary" id="submit-btn">
                            Sign in
                        </button>
                    </form>
                    <div class="text-link" id="toggle-mode">
                        Don't have an account? Sign up
                    </div>
                </div>
            </div>
        </div>
    `;

    let isLogin = true;
    const form = document.getElementById('auth-form');
    const toggleBtn = document.getElementById('toggle-mode');
    const submitBtn = document.getElementById('submit-btn');
    const nameGroup = document.getElementById('name-group');

    toggleBtn.addEventListener('click', () => {
        isLogin = !isLogin;
        if (isLogin) {
            nameGroup.classList.add('hidden');
            submitBtn.textContent = 'Sign in';
            toggleBtn.textContent = "Don't have an account? Sign up";
        } else {
            nameGroup.classList.remove('hidden');
            submitBtn.textContent = 'Create account';
            toggleBtn.textContent = 'Already have an account? Sign in';
        }
        document.getElementById('error-container').innerHTML = '';
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const name = document.getElementById('name').value;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Please wait...';

        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const payload = isLogin ? { email, password } : { email, password, name };

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                state.token = data.access_token;
                state.user = data.user;
                localStorage.setItem('token', data.access_token);
                localStorage.setItem('user', JSON.stringify(data.user));
                showToast(isLogin ? 'Welcome back!' : 'Account created successfully!', 'success');
                setTimeout(() => loadDashboard(), 500);
            } else {
                showError(data.detail || 'Authentication failed');
            }
        } catch (error) {
            showError('Network error. Please try again.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = isLogin ? 'Sign in' : 'Create account';
        }
    });
}

function showError(message) {
    const container = document.getElementById('error-container');
    container.innerHTML = `
        <div class="error-message">
            <span>⚠️</span>
            <span>${message}</span>
        </div>
    `;
}

// Dashboard
async function loadDashboard() {
    showLoading();
    await fetchTasks();
    renderDashboard();
}

function renderDashboard() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <nav class="navbar">
            <div class="navbar-content">
                <div class="navbar-brand">
                    <div class="navbar-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" width="24" height="24">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                    </div>
                    <div class="navbar-title">
                        <h1>TaskFlow</h1>
                        <div class="navbar-subtitle">Welcome, ${state.user.name}</div>
                    </div>
                </div>
                <div class="navbar-actions">
                    <button class="btn btn-outline btn-sm" id="toggle-view">
                        ${state.currentView === 'tasks' ? '📊 Analytics' : '📋 Tasks'}
                    </button>
                    <button class="btn btn-outline btn-sm" id="logout-btn">🚪 Logout</button>
                </div>
            </div>
        </nav>

        <div id="content-area"></div>
    `;

    document.getElementById('toggle-view').addEventListener('click', toggleView);
    document.getElementById('logout-btn').addEventListener('click', logout);

    if (state.currentView === 'tasks') {
        renderTasksView();
    } else {
        renderAnalyticsView();
    }
}

function renderTasksView() {
    const stats = calculateStats();
    const contentArea = document.getElementById('content-area');

    contentArea.innerHTML = `
        <div class="dashboard page">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Total Tasks</h3>
                        <div class="stat-value">${stats.total}</div>
                    </div>
                    <div class="stat-icon blue">📊</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Completed</h3>
                        <div class="stat-value">${stats.completed}</div>
                    </div>
                    <div class="stat-icon green">✅</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>In Progress</h3>
                        <div class="stat-value">${stats.inProgress}</div>
                    </div>
                    <div class="stat-icon yellow">⏱️</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Overdue</h3>
                        <div class="stat-value">${stats.overdue}</div>
                    </div>
                    <div class="stat-icon red">⚠️</div>
                </div>
            </div>

            <div class="dashboard-header">
                <div class="filter-buttons">
                    ${['all', 'today', 'upcoming', 'overdue', 'completed'].map(filter => `
                        <button class="filter-btn ${state.activeFilter === filter ? 'active' : ''}" data-filter="${filter}">
                            ${filter}
                        </button>
                    `).join('')}
                </div>
                <button class="btn btn-primary" id="add-task-btn">➕ Add Task</button>
            </div>

            <div class="tasks-container" id="tasks-container">
                ${renderTasks()}
            </div>
        </div>
    `;

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            state.activeFilter = e.target.dataset.filter;
            applyFilter();
            renderTasksView();
        });
    });

    document.getElementById('add-task-btn').addEventListener('click', () => openTaskModal());

    document.querySelectorAll('.edit-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = e.target.closest('button').dataset.taskId;
            const task = state.tasks.find(t => t.id === taskId);
            openTaskModal(task);
        });
    });

    document.querySelectorAll('.delete-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = e.target.closest('button').dataset.taskId;
            deleteTask(taskId);
        });
    });

    document.querySelectorAll('.badge.status-todo, .badge.status-progress, .badge.status-completed').forEach(badge => {
        badge.style.cursor = 'pointer';
        badge.addEventListener('click', (e) => {
            const taskId = e.target.closest('.task-card').dataset.taskId;
            const task = state.tasks.find(t => t.id === taskId);
            const statuses = ['To-do', 'In Progress', 'Completed'];
            const currentIndex = statuses.indexOf(task.status);
            const nextStatus = statuses[(currentIndex + 1) % statuses.length];
            updateTaskStatus(taskId, nextStatus);
        });
    });
}

function renderTasks() {
    if (state.filteredTasks.length === 0) {
        return `
            <div class="card empty-state">
                <div class="empty-icon">📅</div>
                <h3 class="empty-title">No tasks found</h3>
                <p class="empty-description">Create your first task to get started</p>
            </div>
        `;
    }

    return state.filteredTasks.map((task, index) => {
        const isOverdue = isTaskOverdue(task);
        const dueDate = new Date(task.due_date);
        const formattedDate = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
            <div class="task-card" data-task-id="${task.id}" style="animation-delay: ${index * 0.1}s">
                <div class="task-content">
                    <div class="task-info">
                        <h3 class="task-title">${task.title}</h3>
                        ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
                        <div class="task-badges">
                            <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
                            <span class="badge subject">${task.subject}</span>
                            <span class="badge status-${task.status.replace(' ', '').toLowerCase()}">${task.status}</span>
                            <span class="badge due-date ${isOverdue ? 'overdue' : ''}">
                                📅 ${formattedDate}
                            </span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="btn btn-outline btn-sm edit-task-btn" data-task-id="${task.id}">Edit</button>
                        <button class="btn btn-outline btn-sm delete-task-btn" data-task-id="${task.id}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function renderAnalyticsView() {
    const contentArea = document.getElementById('content-area');

    if (!state.analytics) {
        fetchAnalytics().then(() => renderAnalyticsView());
        contentArea.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        return;
    }

    const a = state.analytics;

    contentArea.innerHTML = `
        <div class="analytics-page page">
            <div class="analytics-header">
                <h2>Analytics Dashboard</h2>
                <p>Track your productivity and task distribution</p>
            </div>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Total Tasks</h3>
                        <div class="stat-value">${a.total_tasks}</div>
                    </div>
                    <div class="stat-icon blue">📊</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Completion Rate</h3>
                        <div class="stat-value">${a.completion_rate}%</div>
                    </div>
                    <div class="stat-icon green">✅</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>In Progress</h3>
                        <div class="stat-value">${a.in_progress_tasks}</div>
                    </div>
                    <div class="stat-icon yellow">⏱️</div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Overdue</h3>
                        <div class="stat-value">${a.overdue_tasks}</div>
                    </div>
                    <div class="stat-icon red">⚠️</div>
                </div>
            </div>

            <div class="charts-grid">
                <div class="chart-card">
                    <div class="chart-header">
                        <span style="font-size: 1.5rem;">📚</span>
                        <h3>Tasks by Subject</h3>
                    </div>
                    <div class="chart-content">
                        ${renderBarChart(a.tasks_by_subject)}
                    </div>
                </div>

                <div class="chart-card">
                    <div class="chart-header">
                        <span style="font-size: 1.5rem;">🎯</span>
                        <h3>Tasks by Priority</h3>
                    </div>
                    <div class="chart-content">
                        ${renderPieChart(a.tasks_by_priority)}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderBarChart(data) {
    if (Object.keys(data).length === 0) {
        return '<p style="color: var(--text-muted);">No data available</p>';
    }

    const max = Math.max(...Object.values(data));
    return `
        <div class="bar-chart">
            ${Object.entries(data).map(([label, value]) => `
                <div class="bar-item">
                    <div class="bar-label">${label}</div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: ${(value / max) * 100}%">${value}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderPieChart(data) {
    const colors = { High: '#ef4444', Medium: '#f59e0b', Low: '#10b981' };
    const items = Object.entries(data).filter(([_, value]) => value > 0);

    if (items.length === 0) {
        return '<p style="color: var(--text-muted);">No data available</p>';
    }

    return `
        <div class="pie-chart">
            <div class="pie-visual"></div>
            <div class="pie-legend">
                ${items.map(([label, value]) => `
                    <div class="legend-item">
                        <div class="legend-color" style="background: ${colors[label] || '#3b82f6'};"></div>
                        <div class="legend-label">${label}</div>
                        <div class="legend-value">${value}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Task Modal
function openTaskModal(task = null) {
    const isEdit = !!task;
    const today = new Date().toISOString().split('T')[0];

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-header" style="position: relative;">
                <button class="modal-close" id="close-modal">✕</button>
                <h2>${isEdit ? 'Edit Task' : 'Create New Task'}</h2>
                <p>Add a new task to your tracker</p>
            </div>
            <form id="task-form">
                <div class="form-group">
                    <label for="title">Title *</label>
                    <input type="text" id="title" class="form-input" placeholder="e.g., Complete Math Assignment" value="${task?.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="description">Description</label>
                    <textarea id="description" class="form-input" placeholder="Add more details...">${task?.description || ''}</textarea>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="subject">Subject *</label>
                        <select id="subject" class="form-select" required>
                            <option value="">Select subject</option>
                            ${['Math', 'Science', 'English', 'History', 'Geography', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Other'].map(s => 
                                `<option value="${s}" ${task?.subject === s ? 'selected' : ''}>${s}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="priority">Priority *</label>
                        <select id="priority" class="form-select" required>
                            ${['High', 'Medium', 'Low'].map(p => 
                                `<option value="${p}" ${task?.priority === p ? 'selected' : ''}>${p}</option>`
                            ).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="status">Status *</label>
                        <select id="status" class="form-select" required>
                            ${['To-do', 'In Progress', 'Completed'].map(s => 
                                `<option value="${s}" ${task?.status === s ? 'selected' : ''}>${s}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="due_date">Due Date *</label>
                        <input type="date" id="due_date" class="form-input" value="${task ? new Date(task.due_date).toISOString().split('T')[0] : today}" required>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" id="cancel-btn">Cancel</button>
                    <button type="submit" class="btn btn-primary">${isEdit ? 'Update Task' : 'Create Task'}</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('close-modal').addEventListener('click', () => modal.remove());
    document.getElementById('cancel-btn').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });

    document.getElementById('task-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            subject: document.getElementById('subject').value,
            priority: document.getElementById('priority').value,
            status: document.getElementById('status').value,
            due_date: new Date(document.getElementById('due_date').value).toISOString()
        };

        if (isEdit) {
            await updateTask(task.id, formData);
        } else {
            await createTask(formData);
        }

        modal.remove();
    });
}

// API Functions
async function fetchTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (response.ok) {
            state.tasks = await response.json();
            applyFilter();
        }
    } catch (error) {
        showToast('Failed to load tasks', 'error');
    }
}

async function createTask(taskData) {
    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            showToast('Task created successfully!', 'success');
            await fetchTasks();
            renderTasksView();
        } else {
            showToast('Failed to create task', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

async function updateTask(taskId, taskData) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            showToast('Task updated successfully!', 'success');
            await fetchTasks();
            renderTasksView();
        } else {
            showToast('Failed to update task', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

async function updateTaskStatus(taskId, newStatus) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (response.ok) {
            await fetchTasks();
            renderTasksView();
            showToast(`Task marked as ${newStatus}`, 'success');
        }
    } catch (error) {
        showToast('Failed to update status', 'error');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });

        if (response.ok) {
            showToast('Task deleted successfully!', 'success');
            await fetchTasks();
            renderTasksView();
        } else {
            showToast('Failed to delete task', 'error');
        }
    } catch (error) {
        showToast('Network error', 'error');
    }
}

async function fetchAnalytics() {
    try {
        const response = await fetch(`${API_URL}/tasks/analytics`, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (response.ok) {
            state.analytics = await response.json();
        }
    } catch (error) {
        showToast('Failed to load analytics', 'error');
    }
}

// Utility Functions
function applyFilter() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (state.activeFilter) {
        case 'today':
            state.filteredTasks = state.tasks.filter(task => {
                const taskDate = new Date(task.due_date);
                const taskDay = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate());
                return taskDay.getTime() === today.getTime() && task.status !== 'Completed';
            });
            break;
        case 'upcoming':
            state.filteredTasks = state.tasks.filter(task => {
                const taskDate = new Date(task.due_date);
                return taskDate > now && task.status !== 'Completed';
            });
            break;
        case 'overdue':
            state.filteredTasks = state.tasks.filter(task => {
                const taskDate = new Date(task.due_date);
                return taskDate < today && task.status !== 'Completed';
            });
            break;
        case 'completed':
            state.filteredTasks = state.tasks.filter(task => task.status === 'Completed');
            break;
        default:
            state.filteredTasks = [...state.tasks];
    }

    state.filteredTasks.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
}

function calculateStats() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.status === 'Completed').length;
    const inProgress = state.tasks.filter(t => t.status === 'In Progress').length;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const overdue = state.tasks.filter(t => {
        const taskDate = new Date(t.due_date);
        return taskDate < today && t.status !== 'Completed';
    }).length;

    return { total, completed, inProgress, overdue };
}

function isTaskOverdue(task) {
    if (task.status === 'Completed') return false;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const taskDate = new Date(task.due_date);
    return taskDate < today;
}

function toggleView() {
    state.currentView = state.currentView === 'tasks' ? 'analytics' : 'tasks';
    if (state.currentView === 'analytics') {
        state.analytics = null;
    }
    renderDashboard();
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    state.user = null;
    state.token = null;
    state.tasks = [];
    showToast('Logged out successfully', 'info');
    setTimeout(() => router(), 500);
}

function showLoading() {
    document.getElementById('app').innerHTML = '<div class="loading"><div class="spinner"></div></div>';
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };

    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastSlideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function initAuth() {
    const token = localStorage.getItem('token');
    if (token) {
        state.token = token;
        state.user = JSON.parse(localStorage.getItem('user'));
    }
}