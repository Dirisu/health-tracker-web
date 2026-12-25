const userService = {
    async getById(userId) {
        const response = await api.get(`/users/${userId}`);
        return response.data;
    },
    async update(userId, user) {
        await api.patch(`/users/${userId}`, user);
    },
    async delete(userId) {
        await api.delete(`/users/${userId}`);
    }
};