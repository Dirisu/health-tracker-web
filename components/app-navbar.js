app.component("app-navbar", {
    template: `
        <header class="app-navbar d-flex align-items-center justify-content-between bg-white">
            <!-- Current page title -->
            <div class="navbar-page d-flex align-items-center">
                <button type="button" class="sidebar-toggle border-0 bg-transparent" aria-label="Toggle navigation menu" aria-controls="app-sidebar" :aria-expanded="sidebarOpen" @click="$emit('toggle-sidebar')">
                    <i class="fa-solid fa-bars" aria-hidden="true"></i>
                </button>
                <h5 class="mb-0 fw-bold">{{ pageTitle }}</h5>
            </div>

            <!-- Navbar actions -->
            <div class="navbar-actions d-flex align-items-center">
                <!-- Notifications -->
                <button type="button" class="navbar-notification position-relative border-0 bg-transparent p-2" :aria-label="notificationLabel" @click="$emit('navigate', 'notifications')">
                    <i class="fa-solid fa-bell" aria-hidden="true"></i>
                    <span v-if="unreadCount > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" aria-hidden="true">
                        {{ unreadCount > 99 ? "99+" : unreadCount }}
                    </span>
                </button>

                <!-- User profile -->
                <button type="button" class="navbar-profile d-flex align-items-center border-0 bg-transparent p-0 text-start" :aria-label="'My profile, ' + user.name" @click="$emit('navigate', 'profile')">
                    <div class="user-avatar d-flex align-items-center justify-content-center flex-shrink-0 rounded-circle fw-bold" aria-hidden="true">{{ userInitials }}</div>
                    <div class="user-details d-none d-sm-flex flex-column">
                        <span class="user-name">{{ user.name }}</span>
                        <span class="user-role">My account</span>
                    </div>
                </button>
            </div>
        </header>
    `,
    props: {
        currentPage: {
            type: String,
            required: true
        },
        user: {
            type: Object,
            required: true
        },
        sidebarOpen: {
            type: Boolean,
            default: false
        }
    },
    emits: ["navigate", "toggle-sidebar"],
    computed: {
        pageTitle() {
            const titles = {
                dashboard: "Dashboard",
                activities: "Activities",
                goals: "My Goals",
                challenges: "Challenges",
                notifications: "Notifications",
                profile: "My Profile"
            };
            return titles[this.currentPage] || "Health Tracker";
        },
        userInitials() {
            return this.user.name.trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(name => name.charAt(0))
                .join("")
                .toUpperCase();
        },
        unreadCount() {
            return notificationState.unreadCount;
        },
        notificationLabel() {
            return `Notifications, ${this.unreadCount} unread`;
        }
    }
});