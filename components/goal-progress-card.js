app.component("goal-progress-card", {
    template: `
        <div class="dashboard-panel h-100" :aria-busy="loading">
            <!-- Panel heading -->
            <div class="dashboard-panel-header">
                <div>
                    <h5 class="dashboard-panel-title">Goal progress</h5>
                    <p class="dashboard-panel-description">Track your personal fitness goals.</p>
                </div>
                <button type="button" class="btn btn-link btn-sm text-success p-0 text-decoration-none" @click="$emit('navigate', 'goals')">View all</button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5" role="status">
                <div class="spinner-border text-success" aria-hidden="true"></div>
                <p class="text-muted mt-3 mb-0">Loading goals...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                <p>{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="loadGoals">
                    <i class="fa-solid fa-rotate-right me-2" aria-hidden="true"></i>
                    Try again
                </button>
            </div>

            <!-- Empty state -->
            <div v-else-if="goals.length === 0" class="goal-empty-state d-flex flex-column align-items-center justify-content-center text-center">
                <div class="goal-empty-icon">
                    <i class="fa-solid fa-bullseye" aria-hidden="true"></i>
                </div>
                <h6 class="fw-semibold">No goals yet</h6>
                <p class="text-muted small">Set personal fitness goals and track your progress here.</p>
                <button type="button" class="btn btn-success btn-sm" @click="$emit('navigate', 'goals')">
                    <i class="fa-solid fa-plus me-2" aria-hidden="true"></i>
                    Create a goal
                </button>
            </div>

            <!-- Goal progress list -->
            <div v-else>
                <div v-for="item in displayedGoals" :key="item.goal.id" class="goal-progress-item">
                    <!-- Goal title and percentage -->
                    <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                        <span class="goal-progress-title fw-semibold">{{ item.goal.title }}</span>
                        <span class="goal-progress-percentage fw-semibold flex-shrink-0">{{ formatValue(item.progress.percentage) }}%</span>
                    </div>

                    <!-- Progress bar -->
                    <div class="progress goal-progress-bar" role="progressbar" :aria-label="item.goal.title" :aria-valuenow="progressWidth(item.progress.percentage)" :aria-valuetext="formatValue(item.progress.percentage) + '% of target achieved'" aria-valuemin="0" aria-valuemax="100">
                        <div class="progress-bar" :class="progressColor(item.progress.status)" :style="{ width: progressWidth(item.progress.percentage) + '%' }"></div>
                    </div>

                    <!-- Goal values and status -->
                    <div class="goal-progress-details d-flex justify-content-between align-items-center flex-wrap gap-1 mt-2">
                        <span>
                            {{ formatValue(item.progress.currentValue) }} /
                            {{ formatValue(item.progress.targetValue) }}
                            {{ goalUnit(item.goal.goalType) }}
                        </span>
                        <span :class="statusColor(item.progress.status)">{{ statusLabel(item.progress.status) }}</span>
                    </div>
                </div>
            </div>
        </div>
    `,
    emits: ["navigate"],
    data() {
        return {
            goals: [],
            loading: true,
            errorMessage: ""
        };
    },
    computed: {
        displayedGoals() {
            return this.goals.slice(0, 4);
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
                this.goals = await dashboardService.getGoalProgress();
            } catch (error) {
                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to load goal progress.";
            } finally {
                this.loading = false;
            }
        },
        formatValue(value) {
            return Number(value).toLocaleString("en-IE", {
                maximumFractionDigits: 2
            });
        },
        progressWidth(percentage) {
            return Math.min(100, Math.max(0, percentage));
        },
        goalUnit(goalType) {
            const units = {
                CALORIES: "kcal",
                DURATION: "min",
                ACTIVITY_COUNT: "activities"
            };
            return units[goalType] || "";
        },
        statusLabel(status) {
            const labels = {
                NOT_STARTED: "Not started",
                IN_PROGRESS: "In progress",
                COMPLETED: "Completed",
                EXPIRED: "Expired"
            };
            return labels[status] || status;
        },
        progressColor(status) {
            const colors = {
                NOT_STARTED: "bg-secondary",
                IN_PROGRESS: "bg-success",
                COMPLETED: "bg-success",
                EXPIRED: "bg-danger"
            };
            return colors[status] || "bg-secondary";
        },
        statusColor(status) {
            const colors = {
                NOT_STARTED: "text-secondary",
                IN_PROGRESS: "text-primary",
                COMPLETED: "text-success",
                EXPIRED: "text-danger"
            };
            return colors[status] || "text-muted";
        }
    }
});