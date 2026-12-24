
app.component("dashboard-page", {

    template: `
        <div class="dashboard-page">

            <!-- Dashboard heading -->
            <div class="dashboard-heading mb-4">

                <h2 class="fw-bold">
                    Welcome back, {{ firstName }}!
                </h2>

                <p class="text-muted mb-0">
                    Here is your health and fitness overview.
                </p>

            </div>

            <!-- Loading state -->
            <div v-if="loading"
                 class="text-center py-5">

                <div class="spinner-border text-success"
                     role="status">
                </div>

                <p class="text-muted mt-3">
                    Loading dashboard...
                </p>

            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage"
                 class="alert alert-danger"
                 role="alert">

                <p>{{ errorMessage }}</p>

                <button type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="loadDashboard">

                    <i class="fa-solid fa-rotate-right me-2"></i>

                    Try again

                </button>

            </div>

            <!-- Dashboard content -->
            <div v-else-if="summary">

                <!-- Statistics cards -->
                <div class="row g-3">

                    <!-- Total activities -->
                    <div class="col-12 col-sm-6 col-xl-3">

                        <stat-card
                                label="Total activities"
                                :value="summary.totalActivities"
                                description="Activities recorded"
                                icon="fa-solid fa-person-running"
                                color="green">
                        </stat-card>

                    </div>

                    <!-- Total calories -->
                    <div class="col-12 col-sm-6 col-xl-3">

                        <stat-card
                                label="Calories burned"
                                :value="summary.totalCalories"
                                description="Total kcal burned"
                                icon="fa-solid fa-fire"
                                color="orange">
                        </stat-card>

                    </div>

                    <!-- Total duration -->
                    <div class="col-12 col-sm-6 col-xl-3">

                        <stat-card
                                label="Total duration"
                                :value="summary.totalDuration"
                                description="Minutes of activity"
                                icon="fa-solid fa-clock"
                                color="blue">
                        </stat-card>

                    </div>

                    <!-- Active goals -->
                    <div class="col-12 col-sm-6 col-xl-3">

                        <stat-card
                                label="Active goals"
                                :value="summary.activeGoals"
                                description="Goals in progress"
                                icon="fa-solid fa-bullseye"
                                color="purple">
                        </stat-card>

                    </div>

                </div>

                <!-- Dashboard analytics -->
                <div class="row g-3 mt-2">

                    <!-- Activity overview -->
                    <div class="col-12 col-xl-8">

                        <activity-chart></activity-chart>

                    </div>
                    
                    <!-- Goal progress -->
                    <div class="col-12 col-xl-4">

                        <goal-progress-card
                                @navigate="$emit('navigate', $event)">
                        </goal-progress-card>
                    
                    </div>

                </div>

            </div>

        </div>
    `,

    props: {

        user: {
            type: Object,
            required: true
        }

    },

    emits: ["navigate"],

    data() {

        return {
            summary: null,
            loading: true,
            errorMessage: ""
        };

    },

    computed: {

        firstName() {

            return this.user.name.trim().split(/\s+/)[0];

        }

    },

    async mounted() {

        await this.loadDashboard();

    },

    methods: {

        async loadDashboard() {

            this.loading = true;
            this.errorMessage = "";

            try {

                this.summary = await dashboardService.getSummary();

            } catch (error) {

                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to load dashboard. Please try again.";

            } finally {

                this.loading = false;

            }

        }

    }

});
