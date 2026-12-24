const authService = {

    async register(name, email, password) {
        const response = await api.post("/users", {
            name: name,
            email: email,
            password: password
        });

        return response.data;
    },

    async login(email, password) {
        const response = await api.post("/auth/login", {
            email: email,
            password: password
        });

        return response.data;
    },

    async logout() {
        await api.post("/auth/logout");
    },

    async getCurrentUser() {
        const response = await api.get("/users");

        return response.data[0] ?? null;
    }

};