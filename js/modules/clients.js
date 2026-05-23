const ClientsModule = {
    init(container) {
        this.render(container);
        this.bindEvents();
        lucide.createIcons();
    },

    render(container) {
        const clients = window.Storage.get('clients') || [];
        
        container.innerHTML = `
            <div class="section-header">
                <div>
                    <h1>Gerenciamento de Clientes</h1>
                    <p class="text-secondary">Visualize e gerencie sua base de clientes.</p>
                </div>
                <button class="btn btn-primary" id="add-client-btn">
                    <i data-lucide="plus"></i> Novo Cliente
                </button>
            </div>

            <div class="table-container mt-2">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Cliente</th>
                            <th>Empresa</th>
                            <th>Contato</th>
                            <th>Valor Mensal</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clients.map(client => `
                            <tr>
                                <td>
                                    <div class="user-cell">
                                        <img src="https://ui-avatars.com/api/?name=${client.name}&background=random" class="user-avatar-sm">
                                        <span>${client.name}</span>
                                    </div>
                                </td>
                                <td>${client.company}</td>
                                <td>
                                    <div class="contact-info">
                                        <span class="text-sm">${client.email}</span>
                                        <span class="text-xs text-secondary">${client.phone}</span>
                                    </div>
                                </td>
                                <td>R$ ${client.value.toLocaleString('pt-BR')}</td>
                                <td><span class="badge-status status-active">${client.status}</span></td>
                                <td>
                                    <div class="actions">
                                        <button class="btn-icon-sm" onclick="ClientsModule.editClient(${client.id})"><i data-lucide="edit-2"></i></button>
                                        <button class="btn-icon-sm text-danger" onclick="ClientsModule.deleteClient(${client.id})"><i data-lucide="trash-2"></i></button>
                                        <button class="btn-icon-sm text-success" onclick="ClientsModule.sendWhatsApp(${client.id})"><i data-lucide="message-circle"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <!-- Modal para Adicionar/Editar Cliente -->
            <div id="client-modal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 id="modal-title">Novo Cliente</h2>
                        <button class="close-modal">&times;</button>
                    </div>
                    <form id="client-form">
                        <input type="hidden" id="client-id">
                        <div class="form-grid">
                            <div class="form-group">
                                <label>Nome Completo</label>
                                <input type="text" id="client-name" required>
                            </div>
                            <div class="form-group">
                                <label>Empresa</label>
                                <input type="text" id="client-company">
                            </div>
                            <div class="form-group">
                                <label>E-mail</label>
                                <input type="email" id="client-email" required>
                            </div>
                            <div class="form-group">
                                <label>Telefone</label>
                                <input type="text" id="client-phone">
                            </div>
                            <div class="form-group">
                                <label>Valor Mensal (R$)</label>
                                <input type="number" id="client-value" step="0.01">
                            </div>
                            <div class="form-group">
                                <label>Dia do Vencimento</label>
                                <input type="number" id="client-due" min="1" max="31">
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary close-modal">Cancelar</button>
                            <button type="submit" class="btn btn-primary">Salvar Cliente</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    bindEvents() {
        const modal = document.getElementById('client-modal');
        const addBtn = document.getElementById('add-client-btn');
        const closeBtns = document.querySelectorAll('.close-modal');
        const form = document.getElementById('client-form');

        if (addBtn) {
            addBtn.onclick = () => {
                form.reset();
                document.getElementById('client-id').value = '';
                document.getElementById('modal-title').innerText = 'Novo Cliente';
                modal.style.display = 'flex';
            };
        }

        closeBtns.forEach(btn => {
            btn.onclick = () => modal.style.display = 'none';
        });

        form.onsubmit = (e) => {
            e.preventDefault();
            this.saveClient();
        };
    },

    saveClient() {
        const id = document.getElementById('client-id').value;
        const name = document.getElementById('client-name').value;
        const company = document.getElementById('client-company').value;
        const email = document.getElementById('client-email').value;
        const phone = document.getElementById('client-phone').value;
        const value = parseFloat(document.getElementById('client-value').value);
        const dueDay = parseInt(document.getElementById('client-due').value);

        let clients = window.Storage.get('clients') || [];

        if (id) {
            const index = clients.findIndex(c => c.id == id);
            clients[index] = { ...clients[index], name, company, email, phone, value, dueDay };
        } else {
            const newClient = {
                id: Date.now(),
                name, company, email, phone, value, dueDay,
                status: 'Ativo'
            };
            clients.push(newClient);
        }

        window.Storage.save('clients', clients);
        document.getElementById('client-modal').style.display = 'none';
        this.render(document.getElementById('page-content'));
        lucide.createIcons();
        if (window.Notifications) window.Notifications.success('Cliente salvo com sucesso!');
    },

    editClient(id) {
        const clients = window.Storage.get('clients') || [];
        const client = clients.find(c => c.id == id);
        if (client) {
            document.getElementById('client-id').value = client.id;
            document.getElementById('client-name').value = client.name;
            document.getElementById('client-company').value = client.company;
            document.getElementById('client-email').value = client.email;
            document.getElementById('client-phone').value = client.phone;
            document.getElementById('client-value').value = client.value;
            document.getElementById('client-due').value = client.dueDay;
            
            document.getElementById('modal-title').innerText = 'Editar Cliente';
            document.getElementById('client-modal').style.display = 'flex';
        }
    },

    deleteClient(id) {
        if (confirm('Tem certeza que deseja remover este cliente?')) {
            let clients = window.Storage.get('clients') || [];
            clients = clients.filter(c => c.id != id);
            window.Storage.save('clients', clients);
            this.render(document.getElementById('page-content'));
            lucide.createIcons();
            if (window.Notifications) window.Notifications.error('Cliente removido.');
        }
    },

    sendWhatsApp(id) {
        const clients = window.Storage.get('clients') || [];
        const client = clients.find(c => c.id == id);
        if (client) {
            const message = `Olá ${client.name}, tudo bem? Passando para lembrar do vencimento do serviço da ${client.company} no valor de R$ ${client.value.toLocaleString('pt-BR')}. Segue chave PIX: mateusvictorsantos02@gmail.com. Obrigado!`;
            const encoded = encodeURIComponent(message);
            window.open(`https://wa.me/${client.phone.replace(/\D/g, '')}?text=${encoded}`, '_blank');
        }
    }
};

window.ClientsModule = ClientsModule;
