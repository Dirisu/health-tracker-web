const notificationService = {
    async getAll() {
        const response = await api.get("/notifications");
        return response.data;
    },
    async getUnread() {
        const response = await api.get("/notifications/unread");
        return response.data;
    },
    async getUnreadCount() {
        const response = await api.get("/notifications/unread/count");
        return response.data.unreadCount;
    },
    async markAsRead(notificationId) {
        const response = await api.patch(`/notifications/${notificationId}/read`);
        return response.data;
    },
    async markAllAsRead() {
        const response = await api.patch("/notifications/read-all");
        return response.data;
    },
    async delete(notificationId) {
        await api.delete(`/notifications/${notificationId}`);
    }
};