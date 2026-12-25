app.component("notification-item", {
    template: `
        <div class="list-group-item px-0 py-3">
            <div class="d-flex align-items-start gap-3">
                <!-- Notification icon -->
                <div class="rounded-3 p-3 flex-shrink-0" :class="typeColor">
                    <i :class="typeIcon"></i>
                </div>

                <div class="flex-grow-1">
                    <!-- Notification heading -->
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <h6 class="mb-0" :class="notification.isRead ? 'fw-medium' : 'fw-bold'">{{ notification.title }}</h6>
                        <span v-if="!notification.isRead" class="badge bg-primary-subtle text-primary">Unread</span>
                        <span v-else class="badge bg-secondary-subtle text-secondary">Read</span>
                    </div>

                    <!-- Notification content -->
                    <p class="text-muted small mb-2">{{ notification.message }}</p>
                    <div class="d-flex flex-wrap align-items-center gap-2 small text-muted">
                        <span>{{ typeLabel }}</span>
                        <span>&middot;</span>
                        <span>{{ formattedDate }}</span>
                    </div>

                    <!-- Notification actions -->
                    <div class="d-flex flex-wrap gap-2 mt-3">
                        <button v-if="!notification.isRead" type="button" class="btn btn-outline-success btn-sm" :disabled="processing" @click="$emit('mark-read', notification)">
                            <i class="fa-solid fa-check me-1"></i> Mark as read
                        </button>
                        <button type="button" class="btn btn-outline-danger btn-sm" :disabled="processing" @click="$emit('delete', notification)">
                            <i class="fa-solid fa-trash me-1"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,

    props: {
        notification: {
            type: Object,
            required: true
        },
        processing: {
            type: Boolean,
            default: false
        }
    },

    emits: ["mark-read", "delete"],

    computed: {
        typeLabel() {
            switch (this.notification.type) {
                case "GOAL_REMINDER":
                    return "Goal reminder";
                case "CHALLENGE_REMINDER":
                    return "Challenge reminder";
                default:
                    return "Notification";
            }
        },
        typeIcon() {
            switch (this.notification.type) {
                case "GOAL_REMINDER":
                    return "fa-solid fa-bullseye";
                case "CHALLENGE_REMINDER":
                    return "fa-solid fa-trophy";
                default:
                    return "fa-solid fa-bell";
            }
        },
        typeColor() {
            switch (this.notification.type) {
                case "GOAL_REMINDER":
                    return "bg-warning-subtle text-warning-emphasis";
                case "CHALLENGE_REMINDER":
                    return "bg-success-subtle text-success";
                default:
                    return "bg-secondary-subtle text-secondary";
            }
        },
        formattedDate() {
            return new Date(this.notification.createdAt).toLocaleString("en-IE", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });
        }
    }
});