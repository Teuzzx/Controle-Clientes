const NexusSupabase = {
    url: 'https://oyqlwxgkvohrsyucfxhf.supabase.co',
    key: 'sb_publishable_Fw772qvmx74Xwi7zDTir3w_Z58QBKS3',

    get client() {
        if (!this._client) {
            this._client = supabase.createClient(this.url, this.key);
        }

        return this._client;
    },

    async getSession() {
        return this.client.auth.getSession();
    },

    async signIn(email, password) {
        return this.client.auth.signInWithPassword({ email, password });
    },

    async signUp(email, password) {
        return this.client.auth.signUp({ email, password });
    },

    async signOut() {
        return this.client.auth.signOut();
    },

    onAuthStateChange(callback) {
        return this.client.auth.onAuthStateChange(callback);
    }
};

window.NexusSupabase = NexusSupabase;
