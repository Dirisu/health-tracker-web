const goalService = {
    async getAll() {
        const response = await api.get("/goals");
        return response.data;
    },

    async getById(goalId) {
        const response = await api.get(`/goals/${goalId}`);
        return response.data;
    },

    async create(goal) {
        const response = await api.post("/goals", goal);
        return response.data;
    },

    async update(goalId, goal) {
        await api.patch(`/goals/${goalId}`, goal);
    },

    async delete(goalId) {
        await api.delete(`/goals/${goalId}`);
    },

    async getProgress(goalId) {
        const response = await api.get(`/goals/${goalId}/progress`);
        return response.data;
    }
};