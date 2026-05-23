const ProjectsModule = {
    init(container) {
        this.render(container);
        this.bindEvents();
        lucide.createIcons();
    },

    render(container) {
        const projects = window.Storage.get('projects') || [];
        const clients = window.Storage.get('clients') || [];
        
        container.innerHTML = `
            <div class="section-header">
                <div>
                    <h1>Gerenciamento de Projetos</h1>
                    <p class="text-secondary">Acompanhe o progresso e prazos dos seus trabalhos.</p>
                </div>
                <button class="btn btn-primary" id="add-project-btn">
                    <i data-lucide="plus"></i> Novo Projeto
                </button>
            </div>

            <div class="project-grid mt-2">
                ${projects.length > 0 ? projects.map(project => {
                    const client = clients.find(c => c.id == project.clientId);
                    return `
                        <div class="project-card">
                            <div class="project-card-header">
                                <span class="priority-badge priority-${project.priority ? project.priority.toLowerCase() : 'baixa'}">${project.priority || 'Baixa'}</span>
                                <div class="project-actions">
                                    <button class="btn-icon-sm" onclick="ProjectsModule.editProject(${project.id})"><i data-lucide="edit-3"></i></button>
                                    <button class="btn-icon-sm text-danger" onclick="ProjectsModule.deleteProject(${project.id})"><i data-lucide="trash-2"></i></button>
                                </div>
                            </div>
                            <h3 class="project-title">${project.name}</h3>
                            <p class="project-client"><i data-lucide="user"></i> ${client ? client.name : 'Cliente Desconhecido'}</p>
                            
                            <div class="project-progress-container">
                                <div class="progress-info">
                                    <span>Progresso</span>
                                    <span>${project.progress || 0}%</span>
                                </div>
                                <div class="progress-bar-bg">
                                    <div class="progress-bar-fill" style="width: ${project.progress || 0}%"></div>
                                </div>
                            </div>

                            <div class="project-meta">
                                <div class="meta-item">
                                    <i data-lucide="calendar"></i>
                                    <span>Entrega: ${project.deliveryDate || 'N/A'}</span>
                                </div>
                                <div class="meta-item">
                                    <i data-lucide="tag"></i>
                                    <span>${project.status || 'Pendente'}</span>
                                </div>
                            </div>

                            <div class="project-footer">
                                <button class="btn-outline btn-sm" onclick="ProjectsModule.viewFiles(${project.id})">
                                    <i data-lucide="paperclip"></i> Arquivos
                                </button>
                                <button class="btn-primary btn-sm" onclick="ProjectsModule.updateProgress(${project.id})">
                                    Atualizar %
                                </button>
                            </div>
                        </div>
                    `;
                }).join('') : '<p class="text-secondary">Nenhum projeto cadastrado.</p>'}
            </div>

            <!-- Modal Projeto -->
            <div id="project-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="project-modal-title">Novo Projeto</h2>
                        <button class="close-modal">&times;</button>
                    </div>
                    <form id="project-form">
                        <input type="hidden" id="project-id">
                        <div class="form-grid">
                            <div class="form-group">
                                <label>Nome do Projeto</label>
                                <input type="text" id="project-name" required>
                            </div>
                            <div class="form-group">
                                <label>Cliente</label>
                                <select id="project-client" required>
                                    <option value="">Selecionar Cliente</option>
                                    ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Prioridade</label>
                                <select id="project-priority">
                                    <option value="Baixa">Baixa</option>
                                    <option value="Média">Média</option>
                                    <option value="Alta">Alta</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Data de Entrega</label>
                                <input type="date" id="project-delivery">
                            </div>
                            <div class="form-group">
                                <label>Progresso (%)</label>
                                <input type="number" id="project-progress" min="0" max="100" value="0">
                            </div>
                            <div class="form-group">
                                <label>Status</label>
                                <select id="project-status">
                                    <option value="Em andamento">Em andamento</option>
                                    <option value="Finalizado">Finalizado</option>
                                    <option value="Pausado">Pausado</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Link do Projeto / Repositório</label>
                            <input type="text" id="project-link" placeholder="https://...">
                        </div>
                        <div class="form-group">
                            <label>Arquivos (.zip, .rar)</label>
                            <input type="file" id="project-file" accept=".zip,.rar">
                            <small class="text-secondary">Simulação de upload local</small>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary close-modal">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Salvar Projeto</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    bindEvents() {
        const modal = document.getElementById('project-modal');
        const addBtn = document.getElementById('add-project-btn');
        const closeBtns = document.querySelectorAll('.close-modal');
        const form = document.getElementById('project-form');

        if (addBtn) {
            addBtn.onclick = () => {
                form.reset();
                document.getElementById('project-id').value = '';
                document.getElementById('project-modal-title').innerText = 'Novo Projeto';
                modal.style.display = 'flex';
            };
        }

        closeBtns.forEach(btn => {
            btn.onclick = () => modal.style.display = 'none';
        });

        form.onsubmit = (e) => {
            e.preventDefault();
            this.saveProject();
        };
    },

    saveProject() {
        const id = document.getElementById('project-id').value;
        const name = document.getElementById('project-name').value;
        const clientId = document.getElementById('project-client').value;
        const priority = document.getElementById('project-priority').value;
        const deliveryDate = document.getElementById('project-delivery').value;
        const progress = parseInt(document.getElementById('project-progress').value) || 0;
        const status = document.getElementById('project-status').value;
        const link = document.getElementById('project-link').value;

        let projects = window.Storage.get('projects') || [];

        if (id) {
            const index = projects.findIndex(p => p.id == id);
            projects[index] = { ...projects[index], name, clientId, priority, deliveryDate, progress, status, link };
        } else {
            const newProject = {
                id: Date.now(),
                name, clientId, priority, deliveryDate, progress, status, link
            };
            projects.push(newProject);
        }

        window.Storage.save('projects', projects);
        document.getElementById('project-modal').style.display = 'none';
        this.render(document.getElementById('page-content'));
        lucide.createIcons();
        if (window.Notifications) window.Notifications.success('Projeto salvo com sucesso!');
    },

    editProject(id) {
        const projects = window.Storage.get('projects') || [];
        const project = projects.find(p => p.id == id);
        if (project) {
            document.getElementById('project-id').value = project.id;
            document.getElementById('project-name').value = project.name;
            document.getElementById('project-client').value = project.clientId;
            document.getElementById('project-priority').value = project.priority;
            document.getElementById('project-delivery').value = project.deliveryDate;
            document.getElementById('project-progress').value = project.progress;
            document.getElementById('project-status').value = project.status;
            document.getElementById('project-link').value = project.link || '';
            
            document.getElementById('project-modal-title').innerText = 'Editar Projeto';
            document.getElementById('project-modal').style.display = 'flex';
        }
    },

    deleteProject(id) {
        if (confirm('Deseja realmente excluir este projeto?')) {
            let projects = window.Storage.get('projects') || [];
            projects = projects.filter(p => p.id != id);
            window.Storage.save('projects', projects);
            this.render(document.getElementById('page-content'));
            lucide.createIcons();
            if (window.Notifications) window.Notifications.error('Projeto excluído.');
        }
    },

    updateProgress(id) {
        const val = prompt('Digite o novo progresso (0-100):');
        if (val !== null) {
            let projects = window.Storage.get('projects') || [];
            const idx = projects.findIndex(p => p.id == id);
            if (idx !== -1) {
                projects[idx].progress = Math.min(100, Math.max(0, parseInt(val)));
                if (projects[idx].progress === 100) projects[idx].status = 'Finalizado';
                window.Storage.save('projects', projects);
                this.render(document.getElementById('page-content'));
                lucide.createIcons();
            }
        }
    },

    viewFiles(id) {
        const projects = window.Storage.get('projects') || [];
        const p = projects.find(p => p.id == id);
        alert(`Gerenciador de Arquivos do Projeto: ${p.name}\n\n[SIMULAÇÃO]\nNenhum arquivo enviado ainda.`);
    }
};

window.ProjectsModule = ProjectsModule;
