const TasksModule = {
    init(container) {
        this.render(container);
        this.bindEvents();
        lucide.createIcons();
    },

    render(container) {
        const tasks = window.Storage.get('tasks') || [];

        container.innerHTML = `
            <div class="section-header">
                <h1>Tarefas e Anotações</h1>
            </div>

            <div class="charts-container mt-2">
                <div class="chart-card">
                    <h3>Lista de Tarefas</h3>
                    <div class="todo-input-group mt-1">
                        <input type="text" id="new-task-input" placeholder="Nova tarefa...">
                        <button class="btn btn-primary" id="add-task-btn">Adicionar</button>
                    </div>
                    <ul class="todo-list mt-1" id="todo-list">
                        ${tasks.length > 0 ? tasks.map(task => `
                            <li class="todo-item-wrapper">
                                <div class="todo-item ${task.completed ? 'completed' : ''}" onclick="TasksModule.toggleTask(${task.id})">
                                    <i data-lucide="${task.completed ? 'check-circle' : 'circle'}"></i>
                                    <span>${task.text}</span>
                                </div>
                                <button class="btn-icon-sm text-danger" onclick="TasksModule.deleteTask(${task.id})">
                                    <i data-lucide="trash-2"></i>
                                </button>
                            </li>
                        `).join('') : '<p class="text-secondary mt-1">Nenhuma tarefa pendente.</p>'}
                    </ul>
                </div>
                
                <div class="chart-card">
                    <h3>Anotações Rápidas</h3>
                    <textarea id="quick-notes" class="notes-area" placeholder="Escreva algo importante...">${window.Storage.get('notes') || ''}</textarea>
                    <button class="btn btn-primary mt-1" onclick="TasksModule.saveNotes()">Salvar Notas</button>
                </div>
            </div>
        `;
    },

    bindEvents() {
        const addBtn = document.getElementById('add-task-btn');
        const input = document.getElementById('new-task-input');
        
        if (addBtn) {
            addBtn.onclick = () => {
                const text = input.value.trim();
                if (text) {
                    let tasks = window.Storage.get('tasks') || [];
                    tasks.push({ id: Date.now(), text: text, completed: false });
                    window.Storage.save('tasks', tasks);
                    input.value = '';
                    this.render(document.getElementById('page-content'));
                    lucide.createIcons();
                    if (window.Notifications) window.Notifications.success('Tarefa adicionada!');
                }
            };

            input.onkeypress = (e) => {
                if (e.key === 'Enter') addBtn.click();
            };
        }
    },

    toggleTask(id) {
        let tasks = window.Storage.get('tasks') || [];
        const idx = tasks.findIndex(t => t.id == id);
        if (idx !== -1) {
            tasks[idx].completed = !tasks[idx].completed;
            window.Storage.save('tasks', tasks);
            this.render(document.getElementById('page-content'));
            lucide.createIcons();
        }
    },

    deleteTask(id) {
        let tasks = window.Storage.get('tasks') || [];
        tasks = tasks.filter(t => t.id != id);
        window.Storage.save('tasks', tasks);
        this.render(document.getElementById('page-content'));
        lucide.createIcons();
        if (window.Notifications) window.Notifications.info('Tarefa removida.');
    },

    saveNotes() {
        const notes = document.getElementById('quick-notes').value;
        window.Storage.save('notes', notes);
        if (window.Notifications) window.Notifications.success('Anotações salvas com sucesso!');
    }
};

window.TasksModule = TasksModule;
