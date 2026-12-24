app.component("app-navbar", {

    template: `
        <header class="app-navbar">

            <!-- Current page title -->
            <div class="navbar-page">
                <button type="button" 
                        class="sidebar-toggle"
                        aria-label="Toggle navigation menu"
                        aria-controls="app-sidebar"
                        :aria-expanded="sidebarOpen"
                        @click="$emit('toggle-sidebar')">            
                    <i class="fa-solid fa-bars"></i>       
                </button>

                <h5 class="mb-0 fw-bold">
                    {{ pageTitle }}
                </h5>

            </div>         

            <!-- Navbar actions -->
            <div class="navbar-actions">

                <!-- Notifications -->
                <button type="button"
                        class="navbar-notification"
                        aria-label="Notifications"
                        @click="$emit('navigate', 'notifications')">

                    <i class="fa-solid fa-bell"></i>

                </button>

                <!-- User profile -->
                <button type="button"
                        class="navbar-profile"
                        @click="$emit('navigate', 'profile')">

                    <div class="user-avatar">
                        {{ userInitials }}
                    </div>

                    <div class="user-details">

                        <span class="user-name">
                            {{ user.name }}
                        </span>

                        <span class="user-role">
                            My account
                        </span>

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

            const names = this.user.name.trim().split(/\s+/);

            return names
                .slice(0, 2)
                .map(name => name.charAt(0))
                .join("")
                .toUpperCase();
        }

    }

});