app.component("profile-page", {
    template: `
        <div>
            <!-- Page heading -->
            <div class="mb-4">
                <h2 class="fw-bold mb-1">My Profile</h2>
                <p class="text-muted mb-0">View and manage your personal information.</p>
            </div>

            <!-- Success message -->
            <div v-if="successMessage" class="alert alert-success alert-dismissible" role="status">
                {{ successMessage }}
                <button type="button" class="btn-close" aria-label="Close" @click="successMessage = ''"></button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted mt-3 mb-0">Loading profile...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger">
                <p class="mb-2">{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="loadProfile">
                    <i class="fa-solid fa-rotate-right me-1"></i> Retry
                </button>
            </div>

            <div v-else-if="profile">
                <!-- Profile overview -->
                <div class="dashboard-panel mb-4">
                    <div class="d-flex flex-wrap align-items-center gap-3">
                        <div class="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center p-4">
                            <h3 class="fw-bold mb-0">{{ userInitials }}</h3>
                        </div>
                        <div>
                            <h4 class="fw-bold mb-1">{{ profile.name }}</h4>
                            <p class="text-muted mb-2">{{ profile.email }}</p>
                            <span class="badge bg-success-subtle text-success">Health Tracker member</span>
                        </div>
                    </div>
                </div>

                <!-- Personal information -->
                <div class="dashboard-panel mb-4">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                        <div>
                            <h5 class="fw-bold mb-1">Personal information</h5>
                            <p class="text-muted small mb-0">Manage your account details.</p>
                        </div>
                        <button type="button" class="btn btn-outline-success btn-sm" :disabled="isProcessing" @click="openEditProfile">
                            <i class="fa-solid fa-pen me-1"></i> Edit profile
                        </button>
                    </div>
                    <div class="row g-4">
                        <div class="col-12 col-md-6">
                            <p class="text-muted small mb-1">Full name</p>
                            <p class="fw-semibold mb-0">{{ profile.name }}</p>
                        </div>
                        <div class="col-12 col-md-6">
                            <p class="text-muted small mb-1">Email address</p>
                            <p class="fw-semibold text-break mb-0">{{ profile.email }}</p>
                        </div>
                    </div>
                </div>

                <!-- Account management -->
                <div class="dashboard-panel">
                    <h5 class="fw-bold text-danger mb-1">Danger zone</h5>
                    <p class="text-muted small mb-4">Manage permanent actions associated with your account.</p>
                    <div class="border border-danger-subtle rounded-3 p-3">
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
                            <div>
                                <h6 class="fw-semibold mb-1">Delete account</h6>
                                <p class="text-muted small mb-0">Permanently delete your account and associated data. This action cannot be undone.</p>
                            </div>
                            <button type="button" class="btn btn-outline-danger btn-sm" :disabled="isProcessing" @click="openDeleteAccount">
                                <i class="fa-solid fa-trash me-1"></i> Delete account
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Edit profile modal -->
            <profile-form-modal
                ref="profileFormModal"
                :processing="updating"
                :error-message="formError"
                @submit="updateProfile"
                @closed="handleFormClosed">
            </profile-form-modal>

            <!-- Delete account confirmation modal -->
            <confirmation-modal
                ref="deleteAccountModal"
                modal-id="delete-account-modal"
                title="Delete account"
                heading="Are you sure?"
                message="Your account and associated data will be permanently deleted. This action cannot be undone."
                confirm-label="Delete account"
                processing-label="Deleting..."
                icon="fa-solid fa-trash"
                :processing="deleting"
                :error-message="deleteError"
                @confirm="deleteAccount"
                @closed="handleDeleteClosed">
            </confirmation-modal>
        </div>
    `,

    data() {
        return {
            profile: null,
            loading: true,
            updating: false,
            deleting: false,
            accountDeleted: false,
            errorMessage: "",
            formError: "",
            deleteError: "",
            successMessage: ""
        };
    },

    computed: {
        isProcessing() {
            return this.loading || this.updating || this.deleting || this.accountDeleted;
        },
        userInitials() {
            if (!this.profile?.name) {
                return "";
            }

            return this.profile.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(name => name.charAt(0))
                .join("")
                .toUpperCase();
        }
    },

    async mounted() {
        await this.loadProfile();
    },

    methods: {
        async loadProfile() {
            this.loading = true;
            this.errorMessage = "";

            try {
                this.profile = await userService.getById(authState.user.id);
            } catch (error) {
                this.errorMessage = error.response?.data?.message || "Unable to load your profile. Please try again.";
            } finally {
                this.loading = false;
            }
        },
        openEditProfile() {
            if (this.isProcessing || !this.profile) {
                return;
            }

            this.formError = "";
            this.successMessage = "";
            this.$refs.profileFormModal.open(this.profile);
        },
        async updateProfile(user) {
            if (this.isProcessing || !this.profile) {
                return;
            }

            this.updating = true;
            this.formError = "";
            this.successMessage = "";

            try {
                await userService.update(this.profile.id, user);

                this.profile = {
                    ...this.profile,
                    ...user
                };

                authState.updateUser(this.profile);
                this.successMessage = "Profile updated successfully.";
            } catch (error) {
                this.formError = error.response?.data?.message || "Unable to update your profile. Please try again.";
                return;
            } finally {
                this.updating = false;
            }

            await this.$nextTick();
            this.$refs.profileFormModal?.close();
        },
        handleFormClosed() {
            this.formError = "";
        },
        openDeleteAccount() {
            if (this.isProcessing || !this.profile) {
                return;
            }

            this.deleteError = "";
            this.successMessage = "";
            this.$refs.deleteAccountModal.open();
        },
        async deleteAccount() {
            if (this.isProcessing || !this.profile) {
                return;
            }

            this.deleting = true;
            this.deleteError = "";

            try {
                await userService.delete(this.profile.id);
                this.accountDeleted = true;
            } catch (error) {
                this.deleteError = error.response?.data?.message || "Unable to delete your account. Please try again.";
                return;
            } finally {
                this.deleting = false;
            }

            await this.$nextTick();
            this.$refs.deleteAccountModal?.close();
        },
        handleDeleteClosed() {
            this.deleteError = "";

            if (this.accountDeleted && authState.user?.id === this.profile?.id) {
                authState.clearSession();
            }
        }
    }
});