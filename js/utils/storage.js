const DEFAULT_DATA = {
    clients: [
        { id: 1, name: 'Empresa Alpha', company: 'Alpha Tech', email: 'contato@alpha.com', phone: '(11) 99999-9999', status: 'Ativo', value: 1500, dueDay: 10 },
        { id: 2, name: 'João Silva', company: 'JS Freelance', email: 'joao@silva.com', phone: '(21) 88888-8888', status: 'Ativo', value: 800, dueDay: 15 }
    ],
    projects: [
        { id: 1, name: 'E-commerce Alpha', clientId: 1, status: 'Em andamento', progress: 65, priority: 'Alta', deliveryDate: '2026-06-20' },
        { id: 2, name: 'Landing Page JS', clientId: 2, status: 'Finalizado', progress: 100, priority: 'Média', deliveryDate: '2026-05-10' }
    ],
    domains: [
        { id: 1, name: 'alphatech.com.br', clientId: 1, expiryDate: '2026-06-01', status: 'Seguro' },
        { id: 2, name: 'jsfreelance.com', clientId: 2, expiryDate: '2026-05-25', status: 'Próximo do vencimento' }
    ],
    tasks: [],
    notes: ''
};

const STORAGE_KEYS = Object.keys(DEFAULT_DATA);

const Storage = {
    state: { ...DEFAULT_DATA },
    listeners: new Set(),
    userId: null,
    readyPromise: null,

    loadLocalCache() {
        STORAGE_KEYS.forEach((key) => {
            const raw = localStorage.getItem(`nexus_${key}`);
            if (!raw) return;

            try {
                const parsed = JSON.parse(raw);
                if (parsed !== null) {
                    this.state[key] = parsed;
                }
            } catch (error) {
                console.warn(`Não foi possível ler ${key} do cache local.`, error);
            }
        });
    },

    flushLocalCache() {
        STORAGE_KEYS.forEach((key) => {
            localStorage.setItem(`nexus_${key}`, JSON.stringify(this.state[key] ?? DEFAULT_DATA[key]));
        });
    },

    notify() {
        this.listeners.forEach((callback) => callback());
    },

    onChange(callback) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    },

    get(key) {
        return this.state[key] ?? DEFAULT_DATA[key];
    },

    save(key, data) {
        this.state[key] = data;
        this.flushLocalCache();
        this.notify();

        if (this.userId) {
            this.syncKey(key, data);
        }
    },

    async syncKey(key, data) {
        if (!this.userId) return;

        const { error } = await window.NexusSupabase.client
            .from('nexus_data')
            .upsert(
                { user_id: this.userId, key, value: data },
                { onConflict: 'user_id,key' }
            );

        if (error) {
            console.error(`Erro ao sincronizar ${key}:`, error.message);
        }
    },

    async syncAll() {
        for (const key of STORAGE_KEYS) {
            await this.syncKey(key, this.get(key));
        }
    },

    async loadRemoteData() {
        if (!this.userId) return;

        const { data, error } = await window.NexusSupabase.client
            .from('nexus_data')
            .select('key, value')
            .eq('user_id', this.userId);

        if (error) {
            console.error('Erro ao carregar dados do Supabase:', error.message);
            return;
        }

        const remoteData = {};
        (data || []).forEach((row) => {
            remoteData[row.key] = row.value;
        });

        STORAGE_KEYS.forEach((key) => {
            if (Object.prototype.hasOwnProperty.call(remoteData, key)) {
                this.state[key] = remoteData[key];
            }
        });

        this.flushLocalCache();
        this.notify();
    },

    async initData() {
        if (this.readyPromise) {
            return this.readyPromise;
        }

        this.readyPromise = (async () => {
            this.loadLocalCache();

            const hasLocalData = STORAGE_KEYS.some((key) => {
                const value = this.get(key);
                if (key === 'notes') {
                    return typeof value === 'string' && value.trim().length > 0;
                }

                return Array.isArray(value) && value.length > 0;
            });

            if (!hasLocalData) {
                this.state = { ...DEFAULT_DATA };
                this.flushLocalCache();
            }

            const { data } = await window.NexusSupabase.getSession();
            if (!data.session) {
                return this.state;
            }

            this.userId = data.session.user.id;
            await this.loadRemoteData();
            return this.state;
        })();

        return this.readyPromise;
    }
};

window.Storage = Storage;
