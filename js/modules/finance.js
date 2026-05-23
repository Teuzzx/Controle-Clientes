const FinanceModule = {
    init(container) {
        this.render(container);
        this.initCharts();
        lucide.createIcons();
    },

    render(container) {
        const clients = window.Storage.get('clients') || [];
        const totalMRR = clients.reduce((acc, c) => acc + (c.value || 0), 0);
        const activeClients = clients.filter(c => !c.status || c.status === 'Ativo').length;
        const dueSoon = clients.filter(c => {
            const today = new Date().getDate();
            return c.dueDay >= today && c.dueDay <= today + 7;
        }).length;

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <h1>Controle Financeiro</h1>
                    <p class="text-secondary">Visão geral de receita, clientes ativos e vencimentos.</p>
                </div>
            </div>

            <div class="dashboard-grid mt-2">
                <div class="stat-card">
                    <span class="stat-label">Receita Mensal (MRR)</span>
                    <span class="stat-value">R$ ${totalMRR.toLocaleString('pt-BR')}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Receita Anual Prevista</span>
                    <span class="stat-value">R$ ${(totalMRR * 12).toLocaleString('pt-BR')}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Clientes Ativos</span>
                    <span class="stat-value">${activeClients}</span>
                </div>
                <div class="stat-card">
                    <span class="stat-label">Vencimentos em 7 dias</span>
                    <span class="stat-value">${dueSoon}</span>
                </div>
            </div>

            <div class="chart-card mt-2">
                <div class="chart-header">
                    <div>
                        <h3 class="chart-title">Previsão de Receita</h3>
                        <p class="text-secondary text-sm">Baseada no MRR atual e em uma projeção estável.</p>
                    </div>
                </div>
                <canvas id="financeChart" height="300"></canvas>
            </div>

            <div class="table-container mt-2">
                <h3 style="padding: 1.5rem">Mensalidades do Mês</h3>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Cliente</th>
                            <th>Valor</th>
                            <th>Vencimento</th>
                            <th>Status</th>
                            <th>Ação</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clients.length > 0 ? clients.map(c => `
                            <tr>
                                <td>${c.name}</td>
                                <td>R$ ${(c.value || 0).toLocaleString('pt-BR')}</td>
                                <td>Dia ${c.dueDay}</td>
                                <td><span class="badge-status status-active">${c.status || 'Ativo'}</span></td>
                                <td><button class="btn-icon-sm"><i data-lucide="receipt"></i></button></td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" class="text-center">Nenhum cliente cadastrado.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
    },

    initCharts() {
        const canvas = document.getElementById('financeChart');
        if (!canvas) return;

        if (window.finChartInst) window.finChartInst.destroy();

        canvas.style.width = '100%';
        canvas.style.height = '300px';
        const width = Math.max(canvas.clientWidth || 300, 300);
        canvas.width = Math.floor(width * (window.devicePixelRatio || 1));
        canvas.height = Math.floor(300 * (window.devicePixelRatio || 1));

        const clients = window.Storage.get('clients') || [];
        const baseRevenue = clients.reduce((acc, c) => acc + (c.value || 0), 0);
        const currentMonth = new Date().getMonth();
        const monthLabels = Array.from({ length: 6 }, (_, index) => {
            const monthIndex = (currentMonth + index) % 12;
            return new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(new Date(2026, monthIndex, 1));
        });

        const projectedRevenue = monthLabels.map((_, index) => Math.max(0, Math.round(baseRevenue * (1 + index * 0.03))));

        const ctx = canvas.getContext('2d');
        window.finChartInst = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: monthLabels,
                datasets: [{
                    label: 'Previsão de receita',
                    data: projectedRevenue,
                    backgroundColor: '#0066ff',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: '#30363d' },
                        ticks: {
                            color: '#8b949e',
                            callback: value => `R$ ${Number(value).toLocaleString('pt-BR')}`
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#8b949e' }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        window.finChartInst.resize(width, 300);
    }
};

window.FinanceModule = FinanceModule;
