app.component("activities-page", {
    template: `
        <div class="activities-page">
            <!-- Page heading -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <div class="dashboard-heading">
                    <h2 class="fw-bold">My Activities</h2>
                    <p class="text-muted mb-0">Record and manage your fitness activities.</p>
                </div>
                <div class="d-flex flex-wrap gap-2">
                    <button type="button"
                            class="btn btn-outline-success"
                            :disabled="loading || exporting || saving || deleting || !!errorMessage || totalActivities === 0"
                            @click="exportActivities">
                        <span v-if="exporting" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                        <i v-else class="fa-solid fa-file-csv me-2"></i>
                        {{ exporting ? 'Exporting...' : 'Export CSV' }}
                    </button>
                    <button type="button"
                            ref="addActivityButton"
                            class="btn btn-success"
                            :disabled="loading || saving || deleting || !!errorMessage"
                            @click="openActivityForm">
                        <i class="fa-solid fa-plus me-2"></i>
                        Add activity
                    </button>
                </div>
            </div>

            <!-- Success message -->
            <div v-if="successMessage" class="alert alert-success alert-dismissible" role="status">
                <i class="fa-solid fa-circle-check me-2"></i>
                {{ successMessage }}
                <button type="button"
                        class="btn-close"
                        aria-label="Close"
                        @click="successMessage = ''">
                </button>
            </div>

            <!-- Export error message -->
            <div v-if="exportError" class="alert alert-danger alert-dismissible" role="alert">
                <i class="fa-solid fa-circle-exclamation me-2"></i>
                {{ exportError }}
                <button type="button"
                        class="btn-close"
                        aria-label="Close"
                        @click="exportError = ''">
                </button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted mt-3">Loading activities...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                <p>{{ errorMessage }}</p>
                <button type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="loadActivities">
                    <i class="fa-solid fa-rotate-right me-2"></i>
                    Try again
                </button>
            </div>

            <!-- Activities content -->
            <div v-else>
                <!-- Summary cards -->
                <div class="row g-3">
                    <div class="col-12 col-md-4">
                        <stat-card
                            label="Total activities"
                            :value="totalActivities"
                            description="Activities recorded"
                            icon="fa-solid fa-person-running"
                            color="green">
                        </stat-card>
                    </div>
                    <div class="col-12 col-md-4">
                        <stat-card
                            label="Total calories"
                            :value="totalCalories"
                            description="Total kcal burned"
                            icon="fa-solid fa-fire"
                            color="orange">
                        </stat-card>
                    </div>
                    <div class="col-12 col-md-4">
                        <stat-card
                            label="Total duration"
                            :value="totalDuration"
                            description="Minutes of activity"
                            icon="fa-solid fa-clock"
                            color="blue">
                        </stat-card>
                    </div>
                </div>

                <!-- Activity history -->
                <div class="dashboard-panel mt-4">
                    <div class="dashboard-panel-header">
                        <div>
                            <h5 class="dashboard-panel-title">Activity history</h5>
                            <p class="dashboard-panel-description">View your recorded fitness activities.</p>
                        </div>
                    </div>

                    <!-- Search and sorting controls -->
                    <div v-if="activities.length > 0" class="row g-3 align-items-center mb-4">
                        <div class="col-12 col-md-6 col-lg-4">
                            <div class="input-group">
                                <span class="input-group-text bg-white">
                                    <i class="fa-solid fa-magnifying-glass text-muted"></i>
                                </span>
                                <input type="search"
                                       class="form-control"
                                       placeholder="Search activities..."
                                       aria-label="Search activities"
                                       v-model="searchQuery">
                            </div>
                        </div>
                        <div class="col-12 col-md-auto ms-md-auto">
                            <select class="form-select" aria-label="Sort activities" v-model="sortBy">
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="duration-desc">Longest duration</option>
                                <option value="duration-asc">Shortest duration</option>
                                <option value="calories-desc">Highest calories</option>
                                <option value="calories-asc">Lowest calories</option>
                            </select>
                        </div>
                    </div>

                    <!-- No matching search results -->
                    <div v-if="activities.length > 0 && sortedActivities.length === 0" class="text-center py-5">
                        <div class="activity-empty-icon mx-auto">
                            <i class="fa-solid fa-magnifying-glass"></i>
                        </div>
                        <h6 class="fw-semibold">No matching activities</h6>
                        <p class="text-muted small">Try a different search term.</p>
                        <button type="button"
                                class="btn btn-outline-success btn-sm"
                                @click="searchQuery = ''">
                            Clear search
                        </button>
                    </div>

                    <!-- Responsive activity history -->
                    <activity-table
                        v-else
                        :activities="sortedActivities"
                        :total-count="totalActivities"
                        @edit="openEditForm"
                        @delete="openDeleteConfirmation">
                    </activity-table>
                </div>
            </div>

            <!-- Reusable activity form modal -->
            <activity-form-modal
                ref="activityForm"
                :title="isEditing ? 'Edit activity' : 'Add activity'"
                :submit-label="isEditing ? 'Update activity' : 'Save activity'"
                :saving="saving"
                :error-message="formError"
                @save="saveActivity"
                @closed="clearFormState">
            </activity-form-modal>

            <!-- Delete confirmation modal -->
            <confirmation-modal
                ref="deleteConfirmation"
                modal-id="delete-activity-modal"
                title="Delete activity"
                :heading="deleteHeading"
                message="Are you sure you want to delete this activity? This action cannot be undone."
                confirm-label="Delete activity"
                processing-label="Deleting..."
                icon="fa-solid fa-trash"
                :processing="deleting"
                :error-message="deleteError"
                @confirm="deleteActivity"
                @closed="clearDeleteState">
            </confirmation-modal>
        </div>
    `,

    data() {
        return {
            activities: [],
            loading: true,
            saving: false,
            deleting: false,
            exporting: false,
            selectedActivity: null,
            activityToDelete: null,
            errorMessage: "",
            formError: "",
            deleteError: "",
            exportError: "",
            successMessage: "",
            searchQuery: "",
            sortBy: "newest"
        };
    },

    computed: {
        isEditing() {
            return this.selectedActivity !== null;
        },

        deleteHeading() {
            return this.activityToDelete
                ? "Delete " + this.activityToDelete.description + "?"
                : "Delete activity?";
        },

        totalActivities() {
            return this.activities.length;
        },

        totalCalories() {
            return this.activities.reduce(
                (total, activity) => total + activity.calories, 0
            );
        },

        totalDuration() {
            return this.activities.reduce(
                (total, activity) => total + activity.duration, 0
            );
        },

        filteredActivities() {
            const query = this.searchQuery.trim().toLowerCase();
            return this.activities.filter(activity =>
                activity.description.toLowerCase().includes(query)
            );
        },

        sortedActivities() {
            const activities = [...this.filteredActivities];

            switch (this.sortBy) {
                case "oldest":
                    return activities.sort((a, b) => new Date(a.started) - new Date(b.started));
                case "duration-desc":
                    return activities.sort((a, b) => b.duration - a.duration);
                case "duration-asc":
                    return activities.sort((a, b) => a.duration - b.duration);
                case "calories-desc":
                    return activities.sort((a, b) => b.calories - a.calories);
                case "calories-asc":
                    return activities.sort((a, b) => a.calories - b.calories);
                case "newest":
                default:
                    return activities.sort((a, b) => new Date(b.started) - new Date(a.started));
            }
        }
    },

    async mounted() {
        await this.loadActivities();
    },

    methods: {
        // Load activities
        async loadActivities() {
            this.loading = true;
            this.errorMessage = "";

            try {
                this.activities = await activityService.getAll();
            } catch (error) {
                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to load activities. Please try again.";
            } finally {
                this.loading = false;
            }
        },

        // Open activity forms
        openActivityForm() {
            if (this.saving || this.deleting) return;

            this.selectedActivity = null;
            this.formError = "";
            this.successMessage = "";
            this.exportError = "";
            this.$refs.activityForm.open();
        },

        openEditForm(activity) {
            if (this.saving || this.deleting) return;

            this.selectedActivity = activity;
            this.formError = "";
            this.successMessage = "";
            this.exportError = "";
            this.$refs.activityForm.open(activity);
        },

        clearFormState() {
            this.selectedActivity = null;
            this.formError = "";
        },

        // Save activity
        async saveActivity(activity) {
            if (this.saving || this.deleting) return;

            this.saving = true;
            this.formError = "";
            this.successMessage = "";

            const editing = this.isEditing;

            try {
                if (editing) {
                    await this.updateActivity(activity);
                } else {
                    await this.createActivity(activity);
                }
            } catch (error) {
                this.formError =
                    error.response?.data?.message ||
                    (editing
                        ? "Unable to update activity. Please try again."
                        : "Unable to create activity. Please try again.");
                return;
            } finally {
                this.saving = false;
            }

            await this.$nextTick();
            this.$refs.activityForm?.close();
        },

        // Create activity
        async createActivity(activity) {
            const createdActivity = await activityService.create(activity);

            this.activities.push(createdActivity);
            this.searchQuery = "";
            this.sortBy = "newest";
            this.successMessage = "Activity added successfully.";
        },

        // Update activity
        async updateActivity(activity) {
            const activityId = this.selectedActivity.id;

            await activityService.update(activityId, activity);

            this.activities = this.activities.map(existingActivity =>
                existingActivity.id === activityId
                    ? { ...existingActivity, ...activity }
                    : existingActivity
            );

            this.successMessage = "Activity updated successfully.";
        },

        // Open delete confirmation
        openDeleteConfirmation(activity) {
            if (this.saving || this.deleting) return;

            this.activityToDelete = activity;
            this.deleteError = "";
            this.successMessage = "";
            this.exportError = "";
            this.$refs.deleteConfirmation.open();
        },

        clearDeleteState() {
            this.activityToDelete = null;
            this.deleteError = "";
        },

        // Delete activity
        async deleteActivity() {
            if (this.deleting || this.saving || !this.activityToDelete) return;

            this.deleting = true;
            this.deleteError = "";
            this.successMessage = "";

            const activityId = this.activityToDelete.id;

            try {
                await activityService.delete(activityId);

                this.activities = this.activities.filter(
                    activity => activity.id !== activityId
                );

                if (this.activities.length === 0) {
                    this.searchQuery = "";
                    this.sortBy = "newest";
                }

                this.successMessage = "Activity deleted successfully.";
            } catch (error) {
                this.deleteError =
                    error.response?.data?.message ||
                    "Unable to delete activity. Please try again.";
                return;
            } finally {
                this.deleting = false;
            }

            await this.$nextTick();
            this.$refs.deleteConfirmation?.close();
            this.$refs.addActivityButton?.focus();
        },

        // Export activities to CSV
        async exportActivities() {
            if (this.loading || this.exporting || this.saving ||
                this.deleting || this.errorMessage || this.activities.length === 0) return;

            this.exporting = true;
            this.exportError = "";
            this.successMessage = "";

            let url = null;
            let link = null;

            try {
                const response = await activityService.exportCsv();

                const contentDisposition = response.headers["content-disposition"] || "";
                const filenameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
                const filename = filenameMatch
                    ? filenameMatch[1]
                    : "activities-" + new Date().toISOString().slice(0, 10) + ".csv";

                url = URL.createObjectURL(response.data);
                link = document.createElement("a");
                link.href = url;
                link.download = filename;

                document.body.appendChild(link);
                link.click();

                this.successMessage = "Activity export download started.";
            } catch (error) {
                this.exportError = "Unable to export activities. Please try again.";
            } finally {
                link?.remove();

                if (url) {
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                }

                this.exporting = false;
            }
        }
    }
});