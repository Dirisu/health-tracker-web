app.component("app-toast", {
    template: `
        <div class="toast show w-100" :class="'border-' + notification.type">
            <div class="toast-header">
                <i class="me-2" :class="[icon, 'text-' + notification.type]" aria-hidden="true"></i>
                <strong class="me-auto">{{ title }}</strong>
                <button type="button" class="btn-close" aria-label="Dismiss message" @click="dismiss"></button>
            </div>
            <div class="toast-body" :role="isUrgent ? 'alert' : 'status'">
                {{ notification.message }}
            </div>
        </div>
    `,
    props: {
        notification: {
            type: Object,
            required: true
        }
    },
    data() {
        return {
            timer: null
        };
    },
    computed: {
        title() {
            const titles = {
                success: "Success",
                danger: "Error",
                info: "Information",
                warning: "Warning"
            };
            return titles[this.notification.type] || "Notification";
        },
        icon() {
            const icons = {
                success: "fa-solid fa-circle-check",
                danger: "fa-solid fa-circle-exclamation",
                info: "fa-solid fa-circle-info",
                warning: "fa-solid fa-triangle-exclamation"
            };
            return icons[this.notification.type] || "fa-solid fa-bell";
        },
        isUrgent() {
            return ["danger", "warning"].includes(this.notification.type);
        }
    },
    mounted() {
        if (this.notification.duration > 0) {
            this.timer = setTimeout(() => {
                this.dismiss();
            }, this.notification.duration);
        }
    },
    beforeUnmount() {
        clearTimeout(this.timer);
    },
    methods: {
        dismiss() {
            toastState.remove(this.notification.id);
        }
    }
});

app.component("toast-container", {
    template: `
        <div class="toast-container position-fixed bottom-0 end-0 p-3 mw-100">
            <app-toast v-for="notification in toast.messages" :key="notification.id" :notification="notification"></app-toast>
        </div>
    `,
    data() {
        return {
            toast: toastState
        };
    }
});