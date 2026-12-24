
app.component("app-layout", {

    template: `
        <div class="application-layout"
             @keydown.esc="$emit('close-sidebar')">

            <!-- Mobile sidebar overlay -->
            <div v-if="sidebarOpen"
                 class="sidebar-overlay"
                 @click="$emit('close-sidebar')">
            </div>

            <!-- Application sidebar -->
            <app-sidebar
                    :current-page="currentPage"
                    :is-open="sidebarOpen"
                    :logging-out="loggingOut"
                    @navigate="$emit('navigate', $event)"
                    @logout="$emit('logout')">
            </app-sidebar>

            <!-- Main application area -->
            <main class="app-main">

                <!-- Application navbar -->
                <app-navbar
                        :current-page="currentPage"
                        :user="user"
                        :sidebar-open="sidebarOpen"
                        @navigate="$emit('navigate', $event)"
                        @toggle-sidebar="$emit('toggle-sidebar')">
                </app-navbar>

                <!-- Main page content -->
                <div class="container-fluid p-4">

                    <!-- Logout error -->
                    <div v-if="logoutError"
                         class="alert alert-danger"
                         role="alert">

                        {{ logoutError }}

                    </div>

                    <!-- Dynamic page content -->
                    <slot></slot>

                </div>

            </main>

        </div>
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
        },

        loggingOut: {
            type: Boolean,
            default: false
        },

        logoutError: {
            type: String,
            default: ""
        }

    },

    emits: [
        "navigate",
        "logout",
        "toggle-sidebar",
        "close-sidebar"
    ]

});
