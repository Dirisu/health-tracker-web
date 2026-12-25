app.component("goals-page", {
    template: `
        <div class="goals-page">

            <!-- Page heading -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <div class="dashboard-heading">
                    <h2 class="fw-bold">My Goals</h2>

                    <p class="text-muted mb-0">
                        Set fitness targets and track your progress.
                    </p>
                </div>

                <button type="button"
                        ref="addGoalButton"
                        class="btn btn-success"
                        :disabled="loading || saving || deleting || !!errorMessage"
                        @click="openGoalForm">
                    <i class="fa-solid fa-plus me-2"></i>
                    Add goal
                </button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-success"
                     role="status">
                </div>

                <p class="text-muted mt-3">
                    Loading goals...
                </p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage"
                 class="alert alert-danger"
                 role="alert">

                <p>{{ errorMessage }}</p>

                <button type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="loadGoals">

                    <i class="fa-solid fa-rotate-right me-2"></i>
                    Try again
                </button>
            </div>

            <!-- Goals content -->
            <div v-else>

                <!-- Summary cards -->
                <div class="row g-3">

                    <div class="col-12 col-sm-6 col-xl">
                        <stat-card
                            label="Total goals"
                            :value="totalGoals"
                            description="Fitness goals created"
                            icon="fa-solid fa-bullseye"
                            color="green">
                        </stat-card>
                    </div>

                    <div class="col-12 col-sm-6 col-xl">
                        <stat-card
                            label="Active goals"
                            :value="activeGoals"
                            description="Goals in progress"
                            icon="fa-solid fa-chart-line"
                            color="blue">
                        </stat-card>
                    </div>

                    <div class="col-12 col-sm-6 col-xl">
                        <stat-card
                            label="Completed"
                            :value="completedGoals"
                            description="Targets achieved"
                            icon="fa-solid fa-circle-check"
                            color="green">
                        </stat-card>
                    </div>

                    <div class="col-12 col-sm-6 col-xl">
                        <stat-card
                            label="Upcoming"
                            :value="upcomingGoals"
                            description="Goals not started"
                            icon="fa-solid fa-calendar-days"
                            color="blue">
                        </stat-card>
                    </div>

                    <div class="col-12 col-sm-6 col-xl">
                        <stat-card
                            label="Expired"
                            :value="expiredGoals"
                            description="Targets not achieved"
                            icon="fa-solid fa-clock"
                            color="orange">
                        </stat-card>
                    </div>
                </div>

                <!-- Advanced goal progress analysis -->
                <goal-progress-details
                    v-if="goals.length > 0"
                    ref="progressDetails"
                    :goals="goals"
                    :selected-goal-id="selectedProgressGoalId"
                    @select-goal="selectProgressGoal">
                </goal-progress-details>

                <!-- Goals overview -->
                <div class="dashboard-panel mt-4">

                    <div class="dashboard-panel-header">
                        <div>
                            <h5 class="dashboard-panel-title">
                                My fitness goals
                            </h5>

                            <p class="dashboard-panel-description">
                                Monitor your fitness targets and achievements.
                            </p>
                        </div>
                    </div>

                    <!-- Search, filtering and sorting controls -->
                    <div v-if="goals.length > 0"
                         class="row g-3 align-items-center mb-4">

                        <div class="col-12 col-lg-5">
                            <div class="input-group">
                                <span class="input-group-text bg-white">
                                    <i class="fa-solid fa-magnifying-glass text-muted"></i>
                                </span>

                                <input type="search"
                                       class="form-control"
                                       placeholder="Search goals..."
                                       aria-label="Search goals"
                                       v-model="searchQuery">
                            </div>
                        </div>

                        <div class="col-12 col-sm-6 col-lg-auto ms-lg-auto">
                            <select class="form-select"
                                    aria-label="Filter goal status"
                                    v-model="statusFilter">

                                <option value="all">
                                    All statuses
                                </option>

                                <option value="IN_PROGRESS">
                                    In progress
                                </option>

                                <option value="COMPLETED">
                                    Completed
                                </option>

                                <option value="NOT_STARTED">
                                    Upcoming
                                </option>

                                <option value="EXPIRED">
                                    Expired
                                </option>
                            </select>
                        </div>

                        <div class="col-12 col-sm-6 col-lg-auto">
                            <select class="form-select"
                                    aria-label="Sort goals"
                                    v-model="sortBy">

                                <option value="newest">
                                    Newest start date
                                </option>

                                <option value="oldest">
                                    Oldest start date
                                </option>

                                <option value="end-date">
                                    Ending soonest
                                </option>

                                <option value="progress-desc">
                                    Highest progress
                                </option>

                                <option value="progress-asc">
                                    Lowest progress
                                </option>

                                <option value="title">
                                    Title A-Z
                                </option>
                            </select>
                        </div>
                    </div>

                    <!-- Empty state -->
                    <div v-if="goals.length === 0"
                         class="text-center py-5">

                        <i class="fa-solid fa-bullseye text-success fs-1 mb-3"></i>

                        <h6 class="fw-semibold">
                            No goals yet
                        </h6>

                        <p class="text-muted small">
                            Create your first fitness goal and start tracking your progress.
                        </p>

                        <button type="button"
                                class="btn btn-success btn-sm"
                                :disabled="saving || deleting"
                                @click="openGoalForm">

                            <i class="fa-solid fa-plus me-2"></i>
                            Add goal
                        </button>
                    </div>

                    <!-- No matching goals -->
                    <div v-else-if="sortedGoals.length === 0"
                         class="text-center py-5">

                        <i class="fa-solid fa-magnifying-glass text-success fs-1 mb-3"></i>

                        <h6 class="fw-semibold">
                            No matching goals
                        </h6>

                        <p class="text-muted small">
                            Try a different search term or status.
                        </p>

                        <button type="button"
                                class="btn btn-outline-success btn-sm"
                                @click="clearFilters">
                            Clear filters
                        </button>
                    </div>

                    <!-- Responsive goal cards -->
                    <div v-else class="row g-3">
                        <div v-for="item in sortedGoals"
                             :key="item.goal.id"
                             class="col-12 col-lg-6 col-xxl-4">

                            <goal-card
                                :goal="item.goal"
                                :progress="item.progress"
                                @edit="openEditForm"
                                @delete="openDeleteConfirmation"
                                @view-progress="showProgress">
                            </goal-card>
                        </div>
                    </div>

                    <!-- Goal count -->
                    <div v-if="goals.length > 0"
                         class="border-top pt-3 mt-4 text-muted small">

                        Showing {{ sortedGoals.length }} of {{ totalGoals }}
                        {{ totalGoals === 1 ? 'goal' : 'goals' }}
                    </div>
                </div>
            </div>

            <!-- Reusable goal form modal -->
            <goal-form-modal
                ref="goalForm"
                :title="isEditing ? 'Edit goal' : 'Add goal'"
                :submit-label="isEditing ? 'Update goal' : 'Save goal'"
                :saving="saving"
                :error-message="formError"
                @save="saveGoal"
                @closed="clearFormState">
            </goal-form-modal>

            <!-- Delete confirmation modal -->
            <confirmation-modal
                ref="deleteConfirmation"
                modal-id="delete-goal-modal"
                title="Delete goal"
                :heading="deleteHeading"
                message="Are you sure you want to delete this goal? This action cannot be undone."
                confirm-label="Delete goal"
                processing-label="Deleting..."
                icon="fa-solid fa-trash"
                :processing="deleting"
                :error-message="deleteError"
                @confirm="deleteGoal"
                @closed="clearDeleteState">
            </confirmation-modal>
        </div>
    `,

    data() {
        return {
            goals: [],
            loading: true,
            saving: false,
            deleting: false,
            selectedGoal: null,
            selectedProgressGoalId: null,
            goalToDelete: null,
            errorMessage: "",
            formError: "",
            deleteError: "",
            searchQuery: "",
            statusFilter: "all",
            sortBy: "newest"
        };
    },

    computed: {
        isEditing() {
            return this.selectedGoal !== null;
        },

        deleteHeading() {
            return this.goalToDelete
                ? "Delete " + this.goalToDelete.title + "?"
                : "Delete goal?";
        },

        totalGoals() {
            return this.goals.length;
        },

        activeGoals() {
            return this.goals.filter(
                item => item.progress.status === "IN_PROGRESS"
            ).length;
        },

        completedGoals() {
            return this.goals.filter(
                item => item.progress.status === "COMPLETED"
            ).length;
        },

        upcomingGoals() {
            return this.goals.filter(
                item => item.progress.status === "NOT_STARTED"
            ).length;
        },

        expiredGoals() {
            return this.goals.filter(
                item => item.progress.status === "EXPIRED"
            ).length;
        },

        filteredGoals() {
            const query = this.searchQuery
                .trim()
                .toLowerCase();

            return this.goals.filter(item => {
                const matchesSearch = item.goal.title
                    .toLowerCase()
                    .includes(query);

                const matchesStatus =
                    this.statusFilter === "all" ||
                    item.progress.status === this.statusFilter;

                return matchesSearch && matchesStatus;
            });
        },

        sortedGoals() {
            const goals = [...this.filteredGoals];

            switch (this.sortBy) {
                case "oldest":
                    return goals.sort(
                        (a, b) =>
                            new Date(a.goal.startDate) -
                            new Date(b.goal.startDate)
                    );

                case "end-date":
                    return goals.sort(
                        (a, b) =>
                            new Date(a.goal.endDate) -
                            new Date(b.goal.endDate)
                    );

                case "progress-desc":
                    return goals.sort(
                        (a, b) =>
                            b.progress.percentage -
                            a.progress.percentage
                    );

                case "progress-asc":
                    return goals.sort(
                        (a, b) =>
                            a.progress.percentage -
                            b.progress.percentage
                    );

                case "title":
                    return goals.sort(
                        (a, b) => a.goal.title.localeCompare(b.goal.title)
                    );

                case "newest":
                default:
                    return goals.sort(
                        (a, b) =>
                            new Date(b.goal.startDate) -
                            new Date(a.goal.startDate)
                    );
            }
        }
    },

    async mounted() {
        await this.loadGoals();
    },

    methods: {
        async loadGoals() {
            this.loading = true;
            this.errorMessage = "";

            try {
                const goals = await goalService.getAll();

                this.goals = await Promise.all(
                    goals.map(async goal => ({
                        goal,
                        progress: await goalService.getProgress(goal.id)
                    }))
                );
            } catch (error) {
                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to load goals. Please try again.";
            } finally {
                this.loading = false;
            }
        },

        selectProgressGoal(goalId) {
            this.selectedProgressGoalId = goalId;
        },

        async showProgress(goal) {
            this.selectProgressGoal(goal.id);

            await this.$nextTick();

            this.$refs.progressDetails?.focusPanel();
        },

        clearFilters() {
            this.searchQuery = "";
            this.statusFilter = "all";
            this.sortBy = "newest";
        },

        openGoalForm() {
            if (
                this.loading ||
                this.saving ||
                this.deleting ||
                this.errorMessage
            ) {
                return;
            }

            this.selectedGoal = null;
            this.formError = "";

            this.$refs.goalForm.open();
        },

        openEditForm(goal) {
            if (
                this.loading ||
                this.saving ||
                this.deleting ||
                this.errorMessage
            ) {
                return;
            }

            this.selectedGoal = goal;
            this.formError = "";

            this.$refs.goalForm.open(goal);
        },

        clearFormState() {
            this.selectedGoal = null;
            this.formError = "";
        },

        async saveGoal(goal) {
            if (this.saving || this.deleting) {
                return;
            }

            this.saving = true;
            this.formError = "";

            const editing = this.isEditing;
            let savedGoal;

            try {
                if (editing) {
                    savedGoal = await this.updateGoal(goal);
                } else {
                    savedGoal = await this.createGoal(goal);
                }
            } catch (error) {
                this.formError =
                    error.response?.data?.message ||
                    (
                        editing
                            ? "Unable to update goal. Please try again."
                            : "Unable to create goal. Please try again."
                    );

                this.saving = false;
                return;
            }

            // Retrieve the saved goal and its latest progress
            try {
                const [updatedGoal, progress] = await Promise.all([
                    goalService.getById(savedGoal.id),
                    goalService.getProgress(savedGoal.id)
                ]);

                const item = {
                    goal: updatedGoal,
                    progress
                };

                if (editing) {
                    this.goals = this.goals.map(
                        existingItem =>
                            existingItem.goal.id === updatedGoal.id
                                ? item
                                : existingItem
                    );
                } else {
                    this.goals.push(item);
                    this.clearFilters();
                }
            } catch (error) {
                await this.loadGoals();
            } finally {
                this.saving = false;
            }

            toastState.success(
                editing
                    ? "Goal updated successfully."
                    : "Goal created successfully."
            );

            await this.$nextTick();

            this.$refs.goalForm?.close();
        },

        async createGoal(goal) {
            return await goalService.create(goal);
        },

        async updateGoal(goal) {
            const goalId = this.selectedGoal.id;

            await goalService.update(goalId, goal);

            return {
                id: goalId
            };
        },

        openDeleteConfirmation(goal) {
            if (
                this.loading ||
                this.saving ||
                this.deleting ||
                this.errorMessage
            ) {
                return;
            }

            this.goalToDelete = goal;
            this.deleteError = "";

            this.$refs.deleteConfirmation.open();
        },

        clearDeleteState() {
            this.goalToDelete = null;
            this.deleteError = "";
        },

        async deleteGoal() {
            if (
                this.deleting ||
                this.saving ||
                !this.goalToDelete
            ) {
                return;
            }

            this.deleting = true;
            this.deleteError = "";

            const goalId = this.goalToDelete.id;

            try {
                await goalService.delete(goalId);

                this.goals = this.goals.filter(
                    item => item.goal.id !== goalId
                );

                if (this.goals.length === 0) {
                    this.clearFilters();
                }

                toastState.success(
                    "Goal deleted successfully."
                );
            } catch (error) {
                this.deleteError =
                    error.response?.data?.message ||
                    "Unable to delete goal. Please try again.";

                return;
            } finally {
                this.deleting = false;
            }

            await this.$nextTick();

            this.$refs.deleteConfirmation?.close();
            this.$refs.addGoalButton?.focus();
        }
    }
});