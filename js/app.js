const app = Vue.createApp({
    data() {
        return {
            appName: "Health Tracker",
            auth: authState,
            currentPage: "login",
            loggingOut: false,
            logoutError: "",
            sidebarOpen: false
        };
    },
    async mounted() {
        await this.auth.initialize();

        if (this.auth.isAuthenticated) {
            this.currentPage = "dashboard";
        }
    },
    beforeUnmount() {
        notificationState.reset();
        toastState.clear();
    },
    watch: {
        "auth.isAuthenticated"(isAuthenticated) {
            this.currentPage = isAuthenticated ? "dashboard" : "login";
            this.closeSidebar();
            toastState.clear();

            if (isAuthenticated) {
                notificationState.startPolling();
            } else {
                notificationState.reset();
            }
        }
    },
    methods: {
        toggleSidebar() {
            this.sidebarOpen = !this.sidebarOpen;
        },
        closeSidebar() {
            this.sidebarOpen = false;
        },
        navigate(page) {
            this.closeSidebar();

            const publicPages = ["login", "register"];

            if (!this.auth.isAuthenticated && !publicPages.includes(page)) {
                this.currentPage = "login";
                return;
            }

            if (this.auth.isAuthenticated && publicPages.includes(page)) {
                this.currentPage = "dashboard";
                return;
            }

            this.currentPage = page;
        },
        async logout() {
            if (this.loggingOut) {
                return;
            }

            this.loggingOut = true;
            this.logoutError = "";

            try {
                await this.auth.logout();
                this.navigate("login");
            } catch (error) {
                this.logoutError = error.response?.data?.message || "Unable to log out. Please try again.";
            } finally {
                this.loggingOut = false;
            }
        }
    }
});