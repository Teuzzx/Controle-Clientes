const DomainsModule = {
    init(container) {
        this.render(container);
        this.bindEvents();
        lucide.createIcons();
    },

    render(container) {
        const domains = window.Storage.get('domains') || [];
        const clients = window.Storage.get('clients') || [];
        const hasClients = clients.length > 0;

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <h1>Monitoramento de Domínios</h1>
                    <p class="text-secondary">Acompanhe os vencimentos de domínios dos seus clientes.</p>
                </div>
                <button class="btn btn-primary" id="add-domain-btn" ${hasClients ? '' : 'disabled'}>
                    <i data-lucide="plus"></i> Novo Domínio
                </button>
            </div>

            ${!hasClients ? `
                <div class="chart-card mt-2">
                    <p class="text-secondary">Cadastre um cliente primeiro para poder adicionar um domínio.</p>
                </div>
            ` : ''}

            <div class="table-container mt-2">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Domínio</th>
                            <th>Cliente</th>
                            <th>Vencimento</th>
                            <th>Dias Restantes</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${domains.length > 0 ? domains.map(domain => {
                            const client = clients.find(c => c.id == domain.clientId);
                            const daysLeft = this.calculateDaysLeft(domain.expiryDate);
                            const isCritical = daysLeft < 30;

                            return `
                                <tr>
                                    <td><strong>${domain.name}</strong></td>
                                    <td>${client ? client.name : 'N/A'}</td>
                                    <td>${new Date(domain.expiryDate).toLocaleDateString('pt-BR')}</td>
                                    <td class="${isCritical ? 'text-danger' : 'text-success'} font-600">${daysLeft} dias</td>
                                    <td>
                                        <span class="badge-status ${isCritical ? 'status-pending' : 'status-active'}">
                                            ${isCritical ? 'Atenção' : 'Seguro'}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="actions">
                                            <button class="btn-icon-sm" onclick="DomainsModule.editDomain(${domain.id})"><i data-lucide="edit"></i></button>
                                            <button class="btn-icon-sm text-danger" onclick="DomainsModule.deleteDomain(${domain.id})"><i data-lucide="trash-2"></i></button>
                                            <button class="btn-icon-sm" onclick="window.open('https://registro.br/search?q=${encodeURIComponent(domain.name)}', '_blank')"><i data-lucide="external-link"></i></button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('') : '<tr><td colspan="6" class="text-center">Nenhum domínio cadastrado.</td></tr>'}
                    </tbody>
                </table>
            </div>

            <div id="domain-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="domain-modal-title">Novo Domínio</h2>
                        <button class="close-modal">&times;</button>
                    </div>
                    <form id="domain-form">
                        <input type="hidden" id="domain-id">
                        <div class="form-grid">
                            <div class="form-group">
                                <label>Nome do Domínio</label>
                                <input type="text" id="domain-name" placeholder="exemplo.com.br" required>
                            </div>
                            <div class="form-group">
                                <label>Cliente</label>
                                <select id="domain-client" required>
                                    <option value="">Selecionar Cliente</option>
                                    ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Data de Vencimento</label>
                                <input type="date" id="domain-expiry" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary close-modal">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Salvar Domínio</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    bindEvents() {
        const modal = document.getElementById('domain-modal');
        const addBtn = document.getElementById('add-domain-btn');
        const closeBtns = document.querySelectorAll('.close-modal');
        const form = document.getElementById('domain-form');

        if (!modal || !form) return;

        if (addBtn) {
            addBtn.onclick = () => {
                form.reset();
                document.getElementById('domain-id').value = '';
                document.getElementById('domain-modal-title').innerText = 'Novo Domínio';
                modal.style.display = 'flex';
            };
        }

        closeBtns.forEach(btn => {
            btn.onclick = () => modal.style.display = 'none';
        });

        form.onsubmit = (e) => {
            e.preventDefault();
            this.saveDomain();
        };
    },

    saveDomain() {
        const name = document.getElementById('domain-name').value.trim();
        const clientId = document.getElementById('domain-client').value;
        const expiryDate = document.getElementById('domain-expiry').value;
        const clients = window.Storage.get('clients') || [];

        if (!clients.length) {
            if (window.Notifications) window.Notifications.error('Cadastre um cliente antes de adicionar um domínio.');
            return;
        }

        if (!name) {
            if (window.Notifications) window.Notifications.warning('Digite o nome do domínio.');
            return;
        }

        if (!clientId) {
            if (window.Notifications) window.Notifications.warning('Selecione um cliente para esse domínio.');
            return;
        }

        if (!expiryDate) {
            if (window.Notifications) window.Notifications.warning('Selecione a data de vencimento.');
            return;
        }

        const normalizedName = name.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
        const id = document.getElementById('domain-id').value;
        let domains = window.Storage.get('domains') || [];

        if (id) {
            const index = domains.findIndex(d => d.id == id);
            if (index !== -1) {
                domains[index] = { ...domains[index], name: normalizedName, clientId, expiryDate };
            }
        } else {
            domains.push({ id: Date.now(), name: normalizedName, clientId, expiryDate });
        }

        window.Storage.save('domains', domains);
        document.getElementById('domain-modal').style.display = 'none';
        this.render(document.getElementById('page-content'));
        this.bindEvents();
        lucide.createIcons();
        if (window.Notifications) window.Notifications.success('Domínio salvo com sucesso!');
    },

    editDomain(id) {
        const domains = window.Storage.get('domains') || [];
        const d = domains.find(d => d.id == id);
        if (d) {
            document.getElementById('domain-id').value = d.id;
            document.getElementById('domain-name').value = d.name;
            document.getElementById('domain-client').value = d.clientId;
            document.getElementById('domain-expiry').value = d.expiryDate;
            document.getElementById('domain-modal-title').innerText = 'Editar Domínio';
            document.getElementById('domain-modal').style.display = 'flex';
        }
    },

    deleteDomain(id) {
        if (confirm('Excluir este domínio?')) {
            let domains = window.Storage.get('domains') || [];
            domains = domains.filter(d => d.id != id);
            window.Storage.save('domains', domains);
            this.render(document.getElementById('page-content'));
            this.bindEvents();
            lucide.createIcons();
        }
    },

    calculateDaysLeft(date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(date);
        expiry.setHours(0, 0, 0, 0);
        const diffTime = expiry - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
};

window.DomainsModule = DomainsModule;
