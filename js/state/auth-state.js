const authState = Vue.reactive({
    user: null,
    initialized: false,

    get isAuthenticated() {
        return this.user !== null;
    },

    async initialize() {
        try {
            this.user = await authService.getCurrentUser();

        } catch (error) {
            this.user = null;
            if (error.response?.status !== 401) {
                console.error("Session restoration failed:", error.message);
            }
        } finally {
            this.initialized = true;
        }
    },

    async login(email, password) {
        this.user = await authService.login(email, password);
        return this.user;
    },

    updateUser(user) {
        if (!this.isAuthenticated || this.user.id !== user.id) {
            return;
        }
        this.user = {
            ...this.user,
            ...user
        };
    },

    clearSession() {
        this.user = null;
    },

    async logout() {
        await authService.logout();
        this.clearSession();
    }

});