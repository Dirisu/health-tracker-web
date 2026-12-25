app.component("app-sidebar", {
    template: `
        <aside id="app-sidebar" class="app-sidebar position-fixed top-0 start-0 d-flex flex-column text-white overflow-y-auto" :class="{ 'sidebar-open': isOpen }">
            <!-- Application branding -->
            <div class="sidebar-brand d-flex align-items-center fw-bold text-nowrap">
                <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i>
                <span>Health Tracker</span>
            </div>

            <!-- Navigation -->
            <nav class="sidebar-navigation flex-grow-1" aria-label="Main navigation">
                <div class="sidebar-heading">WORKSPACE</div>
                <button v-for="item in menuItems"
                    :key="item.page"
                    type="button"
                    class="sidebar-link d-flex align-items-center w-100 border-0 text-start"
                    :class="{ active: currentPage === item.page }"
                    :aria-current="currentPage === item.page ? 'page' : null"
                    @click="$emit('navigate', item.page)">
                    <i :class="item.icon" aria-hidden="true"></i>
                    <span>{{ item.label }}</span>
                </button>
            </nav>

            <!-- Logout -->
            <div class="sidebar-footer">
                <button type="button" class="sidebar-link logout-link d-flex align-items-center w-100 border-0 text-start" :disabled="loggingOut" @click="$emit('logout')">
                    <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                    <span>{{ loggingOut ? "Logging out..." : "Logout" }}</span>
                </button>
            </div>
        </aside>
    `,
    props: {
        currentPage: {
            type: String,
            required: true
        },
        isOpen: {
            type: Boolean,
            default: false
        },
        loggingOut: {
            type: Boolean,
            default: false
        }
    },
    emits: ["navigate", "logout"],
    data() {
        return {
            menuItems: [
                { page: "dashboard", label: "Dashboard", icon: "fa-solid fa-table-columns" },
                { page: "activities", label: "Activities", icon: "fa-solid fa-person-running" },
                { page: "goals", label: "My Goals", icon: "fa-solid fa-bullseye" },
                { page: "challenges", label: "Challenges", icon: "fa-solid fa-trophy" },
                { page: "notifications", label: "Notifications", icon: "fa-solid fa-bell" },
                { page: "profile", label: "My Profile", icon: "fa-solid fa-user" }
            ]
        };
    }
});