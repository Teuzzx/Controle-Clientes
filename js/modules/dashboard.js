const DashboardModule = {
    init(container) {
        this.render(container);
        this.initCharts();
        lucide.createIcons();
    },

    render(container) {
        const clients = window.Storage.get('clients') || [];
        const projects = window.Storage.get('projects') || [];
        const totalMRR = clients.reduce((acc, c) => acc + (c.value || 0), 0);

        container.innerHTML = `
            <div class="dashboard-header">
                <h1>Bem-vindo, Admin</h1>
                <p class="text-secondary">Aqui está o resumo da sua agência hoje.</p>
            </div>

            <div class="dashboard-grid mt-2">
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon"><i data-lucide="briefcase"></i></div>
                        <span class="trend-up">+${projects.filter(p => p.status === 'Em andamento').length}</span>
                    </div>
                    <span class="stat-value">${projects.filter(p => p.status === 'Em andamento').length}</span>
                    <span class="stat-label">Projetos Ativos</span>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon"><i data-lucide="users"></i></div>
                        <span class="trend-up">+${clients.length}</span>
                    </div>
                    <span class="stat-value">${clients.length}</span>
                    <span class="stat-label">Clientes Totais</span>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon"><i data-lucide="dollar-sign"></i></div>
                    </div>
                    <span class="stat-value">R$ ${totalMRR.toLocaleString('pt-BR')}</span>
                    <span class="stat-label">MRR (Recorrência)</span>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <div class="stat-icon"><i data-lucide="alert-circle"></i></div>
                    </div>
                    <span class="stat-value">${projects.filter(p => p.status === 'Pausado').length}</span>
                    <span class="stat-label">Pendências</span>
                </div>
            </div>

            <div class="charts-container">
                <div class="chart-card">
                    <div class="chart-header">
                        <h3 class="chart-title">Faturamento por Cliente</h3>
                    </div>
                    <canvas id="revenueChart" height="250"></canvas>
                </div>
                <div class="chart-card">
                    <div class="chart-header">
                        <h3 class="chart-title">Status dos Projetos</h3>
                    </div>
                    <canvas id="statusChart" height="250"></canvas>
                </div>
            </div>

            <div class="recent-projects">
                <div class="section-header">
                    <h3>Projetos Recentes</h3>
                    <button class="btn btn-primary btn-sm">Ver todos</button>
                </div>
                <div class="project-list">
                    ${projects.slice(0, 3).map(p => `
                        <div class="project-item">
                            <div class="project-info">
                                <div class="stat-icon"><i data-lucide="folder"></i></div>
                                <div>
                                    <h4 class="font-600">${p.name}</h4>
                                    <p class="text-secondary text-sm">${p.priority} Prioridade</p>
                                </div>
                            </div>
                            <div class="project-progress" style="width: 200px">
                                <div class="progress-bar-bg" style="height: 8px; background: var(--bg-hover); border-radius: 4px; overflow: hidden;">
                                    <div class="progress-bar-fill" style="width: ${p.progress}%; height: 100%; background: var(--accent-blue);"></div>
                                </div>
                                <span class="text-sm">${p.progress}% concluído</span>
                            </div>
                            <span class="project-status ${p.status === 'Finalizado' ? 'status-active' : 'status-pending'}">${p.status}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },

    initCharts() {
        const clients = window.Storage.get('clients') || [];
        const projects = window.Storage.get('projects') || [];
        const canvasRevenue = document.getElementById('revenueChart');
        const canvasStatus = document.getElementById('statusChart');

        if (!canvasRevenue || !canvasStatus) return;

        if (window.revChartInst) window.revChartInst.destroy();
        if (window.statChartInst) window.statChartInst.destroy();

        const setChartCanvasSize = (canvas, height) => {
            canvas.style.width = '100%';
            canvas.style.height = `${height}px`;
            const width = Math.max(canvas.clientWidth || 300, 300);
            canvas.width = Math.floor(width * (window.devicePixelRatio || 1));
            canvas.height = Math.floor(height * (window.devicePixelRatio || 1));
            return { width, height };
        };

        const revenueLayout = setChartCanvasSize(canvasRevenue, 250);
        const statusLayout = setChartCanvasSize(canvasStatus, 250);

        const ctxRevenue = canvasRevenue.getContext('2d');
        const ctxStatus = canvasStatus.getContext('2d');

        const revenueLabels = clients.length
            ? clients.map(client => client.name || client.company || 'Cliente')
            : ['Sem clientes'];
        const revenueData = clients.length
            ? clients.map(client => client.value || 0)
            : [0];

        const projectStatuses = ['Em andamento', 'Finalizado', 'Pausado'];
        const statusData = projectStatuses.map(status => projects.filter(project => project.status === status).length);

        window.revChartInst = new Chart(ctxRevenue, {
            type: 'bar',
            data: {
                labels: revenueLabels,
                datasets: [{
                    label: 'MRR por cliente',
                    data: revenueData,
                    backgroundColor: '#0066ff',
                    borderRadius: 8,
                    barPercentage: 0.55,
                    categoryPercentage: 0.7
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => `R$ ${Number(context.raw).toLocaleString('pt-BR')}`
                        }
                    }
                },
                scales: {
                    y: {
                        grid: { color: '#30363d' },
                        ticks: { color: '#8b949e', callback: value => `R$ ${Number(value).toLocaleString('pt-BR')}` }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#8b949e' }
                    }
                }
            }
        });

        window.statChartInst = new Chart(ctxStatus, {
            type: 'doughnut',
            data: {
                labels: projectStatuses,
                datasets: [{
                    data: statusData,
                    backgroundColor: ['#0066ff', '#238636', '#d29922'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#8b949e' } } }
            }
        });

        window.revChartInst.resize(revenueLayout.width, revenueLayout.height);
        window.statChartInst.resize(statusLayout.width, statusLayout.height);
    }
};

window.DashboardModule = DashboardModule;
