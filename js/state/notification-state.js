const notificationState = Vue.reactive({
    unreadCount: 0,
    requestVersion: 0,
    refreshInterval: null,

    async refresh() {
        if (!authState.isAuthenticated) {
            this.reset();
            return;
        }

        const userId = authState.user.id;
        const requestVersion = ++this.requestVersion;

        try {
            const count = await notificationService.getUnreadCount();

            if (requestVersion === this.requestVersion && authState.user?.id === userId) {
                this.unreadCount = count;
            }
        } catch (error) {
            console.error("Unable to refresh notification count:", error.message);
        }
    },

    setUnreadCount(count) {
        this.requestVersion++;
        this.unreadCount = count;
    },

    startPolling() {
        this.stopPolling();

        if (!authState.isAuthenticated) {
            return;
        }

        this.refresh();

        this.refreshInterval = setInterval(() => {
            this.refresh();
        }, 30000);
    },

    stopPolling() {
        if (this.refreshInterval !== null) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    },

    reset() {
        this.stopPolling();
        this.requestVersion++;
        this.unreadCount = 0;
    }
});