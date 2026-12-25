app.component("notifications-page", {
    template: `
        <div>
            <!-- Page heading -->
            <div class="mb-4">
                <h2 class="fw-bold mb-1">Notifications</h2>
                <p class="text-muted mb-0">Stay updated with your goals and community challenges.</p>
            </div>

            <!-- Success message -->
            <div v-if="successMessage" class="alert alert-success alert-dismissible" role="status">
                {{ successMessage }}
                <button type="button" class="btn-close" aria-label="Close" @click="successMessage = ''"></button>
            </div>

            <!-- Action error -->
            <div v-if="actionError" class="alert alert-danger alert-dismissible" role="alert">
                {{ actionError }}
                <button type="button" class="btn-close" aria-label="Close" @click="actionError = ''"></button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted mt-3 mb-0">Loading notifications...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger">
                <p class="mb-2">{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="loadNotifications">
                    <i class="fa-solid fa-rotate-right me-1"></i> Retry
                </button>
            </div>

            <div v-else>
                <!-- Summary cards -->
                <div class="row g-3 mb-4">
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Total notifications" :value="totalNotifications" description="All your notifications" icon="fa-solid fa-bell" color="green"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Unread notifications" :value="unreadNotifications" description="Awaiting your attention" icon="fa-solid fa-envelope" color="blue"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Read notifications" :value="readNotifications" description="Previously viewed updates" icon="fa-solid fa-envelope-open" color="green"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Today's notifications" :value="todayNotifications" description="Notifications received today" icon="fa-solid fa-calendar-day" color="orange"></stat-card>
                    </div>
                </div>

                <!-- Notifications panel -->
                <div class="dashboard-panel">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                        <div>
                            <h5 class="fw-bold mb-1">Your notifications</h5>
                            <p class="text-muted small mb-0">View reminders and updates about your fitness journey.</p>
                        </div>
                        <button type="button" class="btn btn-outline-success btn-sm" :disabled="isProcessing || unreadNotifications === 0" @click="markAllNotificationsAsRead">
                            <span v-if="markingAllRead" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                            <i v-else class="fa-solid fa-check-double me-1"></i>
                            {{ markingAllRead ? "Marking as read..." : "Mark all as read" }}
                        </button>
                    </div>

                    <!-- Notification tabs -->
                    <ul class="nav nav-pills flex-wrap gap-2 mb-4">
                        <li class="nav-item">
                            <button type="button" class="nav-link" :class="activeTab === 'all' ? 'active bg-success text-white' : 'text-muted'" :aria-pressed="activeTab === 'all'" @click="activeTab = 'all'">
                                All ({{ totalNotifications }})
                            </button>
                        </li>
                        <li class="nav-item">
                            <button type="button" class="nav-link" :class="activeTab === 'unread' ? 'active bg-success text-white' : 'text-muted'" :aria-pressed="activeTab === 'unread'" @click="activeTab = 'unread'">
                                Unread ({{ unreadNotifications }})
                            </button>
                        </li>
                        <li class="nav-item">
                            <button type="button" class="nav-link" :class="activeTab === 'read' ? 'active bg-success text-white' : 'text-muted'" :aria-pressed="activeTab === 'read'" @click="activeTab = 'read'">
                                Read ({{ readNotifications }})
                            </button>
                        </li>
                    </ul>

                    <!-- Empty state -->
                    <div v-if="filteredNotifications.length === 0" class="text-center py-5">
                        <i class="fa-regular fa-bell fa-3x text-muted mb-3"></i>
                        <h5 class="fw-semibold">{{ emptyStateTitle }}</h5>
                        <p class="text-muted mb-0">{{ emptyStateDescription }}</p>
                    </div>

                    <!-- Notification list -->
                    <div v-if="filteredNotifications.length > 0" :key="activeTab" class="list-group list-group-flush">
                        <notification-item v-for="notification in filteredNotifications" :key="notification.id" :notification="notification" :processing="isProcessing" @mark-read="markNotificationAsRead" @delete="openDeleteNotification"></notification-item>
                    </div>

                    <!-- Notification count -->
                    <div v-if="filteredNotifications.length > 0" class="border-top pt-3 mt-3">
                        <small class="text-muted">Showing {{ filteredNotifications.length }} of {{ totalNotifications }} notifications</small>
                    </div>
                </div>
            </div>

            <!-- Delete notification confirmation modal -->
            <confirmation-modal
                ref="deleteNotificationModal"
                modal-id="delete-notification-modal"
                title="Delete notification"
                heading="Are you sure?"
                :message="deleteConfirmationMessage"
                confirm-label="Delete notification"
                processing-label="Deleting..."
                icon="fa-solid fa-trash"
                :processing="deleting"
                :error-message="deleteError"
                @confirm="deleteNotification"
                @closed="handleDeleteClosed">
            </confirmation-modal>
        </div>
    `,

    data() {
        return {
            notifications: [],
            loading: true,
            markingRead: false,
            markingAllRead: false,
            deleting: false,
            notificationToDelete: null,
            errorMessage: "",
            actionError: "",
            deleteError: "",
            successMessage: "",
            activeTab: "all"
        };
    },

    computed: {
        isProcessing() {
            return this.loading || this.markingRead || this.markingAllRead || this.deleting;
        },
        totalNotifications() {
            return this.notifications.length;
        },
        unreadNotifications() {
            return this.notifications.filter(notification => !notification.isRead).length;
        },
        readNotifications() {
            return this.notifications.filter(notification => notification.isRead).length;
        },
        todayNotifications() {
            const today = new Date().toISOString().slice(0, 10);
            return this.notifications.filter(notification => notification.notificationDate === today).length;
        },
        filteredNotifications() {
            switch (this.activeTab) {
                case "unread":
                    return this.notifications.filter(notification => !notification.isRead);
                case "read":
                    return this.notifications.filter(notification => notification.isRead);
                default:
                    return this.notifications;
            }
        },
        emptyStateTitle() {
            switch (this.activeTab) {
                case "unread":
                    return "No unread notifications";
                case "read":
                    return "No read notifications";
                default:
                    return "No notifications yet";
            }
        },
        emptyStateDescription() {
            switch (this.activeTab) {
                case "unread":
                    return "You're all caught up with your notifications.";
                case "read":
                    return "Notifications you mark as read will appear here.";
                default:
                    return "Your goal and challenge reminders will appear here.";
            }
        },
        deleteConfirmationMessage() {
            if (!this.notificationToDelete) {
                return "";
            }

            return `Are you sure you want to delete "${this.notificationToDelete.title}"? This action cannot be undone.`;
        }
    },

    async mounted() {
        await this.loadNotifications();
    },

    methods: {
        async loadNotifications() {
            this.loading = true;
            this.errorMessage = "";

            try {
                this.notifications = await notificationService.getAll();
                notificationState.setUnreadCount(this.unreadNotifications);
            } catch (error) {
                this.errorMessage = error.response?.data?.message || "Unable to load notifications. Please try again.";
            } finally {
                this.loading = false;
            }
        },

        async markNotificationAsRead(notification) {
            if (this.isProcessing || notification.isRead) {
                return;
            }

            this.markingRead = true;
            this.actionError = "";
            this.successMessage = "";

            try {
                await notificationService.markAsRead(notification.id);

                this.notifications = this.notifications.map(item =>
                    item.id === notification.id
                        ? { ...item, isRead: true }
                        : item
                );

                notificationState.setUnreadCount(this.unreadNotifications);
                this.successMessage = "Notification marked as read.";
            } catch (error) {
                this.actionError = error.response?.data?.message || "Unable to mark notification as read. Please try again.";
            } finally {
                this.markingRead = false;
            }
        },

        async markAllNotificationsAsRead() {
            if (this.isProcessing || this.unreadNotifications === 0) {
                return;
            }

            this.markingAllRead = true;
            this.actionError = "";
            this.successMessage = "";

            try {
                await notificationService.markAllAsRead();

                this.notifications = this.notifications.map(notification => ({
                    ...notification,
                    isRead: true
                }));

                notificationState.setUnreadCount(this.unreadNotifications);
                this.successMessage = "All notifications marked as read.";
            } catch (error) {
                this.actionError = error.response?.data?.message || "Unable to mark all notifications as read. Please try again.";
            } finally {
                this.markingAllRead = false;
            }
        },

        openDeleteNotification(notification) {
            if (this.isProcessing) {
                return;
            }

            this.notificationToDelete = notification;
            this.deleteError = "";
            this.actionError = "";
            this.successMessage = "";
            this.$refs.deleteNotificationModal.open();
        },

        async deleteNotification() {
            if (this.isProcessing || !this.notificationToDelete) {
                return;
            }

            this.deleting = true;
            this.deleteError = "";
            this.successMessage = "";

            const notificationId = this.notificationToDelete.id;

            try {
                await notificationService.delete(notificationId);

                this.notifications = this.notifications.filter(
                    notification => notification.id !== notificationId
                );

                notificationState.setUnreadCount(this.unreadNotifications);
                this.successMessage = "Notification deleted successfully.";
            } catch (error) {
                this.deleteError = error.response?.data?.message || "Unable to delete notification. Please try again.";
                return;
            } finally {
                this.deleting = false;
            }

            await this.$nextTick();
            this.$refs.deleteNotificationModal?.close();
        },

        handleDeleteClosed() {
            this.notificationToDelete = null;
            this.deleteError = "";
        }
    }
});