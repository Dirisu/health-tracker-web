app.component("activity-chart", {

    template: `
        <div class="dashboard-panel">

            <!-- Chart heading -->
            <div class="dashboard-panel-header">

                <div>

                    <h5 class="dashboard-panel-title">
                        Activity overview
                    </h5>

                    <p class="dashboard-panel-description">
                        Track your activity over time.
                    </p>

                </div>

                <!-- Chart filters -->
                <div class="chart-filters">

                    <select class="form-select form-select-sm"
                            v-model="selectedMetric"
                            aria-label="Activity metric">

                        <option value="activityCount">
                            Activities
                        </option>

                        <option value="totalCalories">
                            Calories
                        </option>

                        <option value="totalDuration">
                            Duration
                        </option>

                    </select>

                    <select class="form-select form-select-sm"
                            v-model="selectedPeriod"
                            aria-label="Activity period"
                            @change="loadActivity">

                        <option value="weekly">
                            This week
                        </option>

                        <option value="monthly">
                            This month
                        </option>

                    </select>

                </div>

            </div>

            <!-- Loading state -->
            <div v-if="loading"
                 class="text-center py-5">

                <div class="spinner-border text-success"
                     role="status">
                </div>

                <p class="text-muted mt-3">
                    Loading activity data...
                </p>

            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage"
                 class="alert alert-danger"
                 role="alert">

                <p>{{ errorMessage }}</p>

                <button type="button"
                        class="btn btn-outline-danger btn-sm"
                        @click="loadActivity">

                    Try again

                </button>

            </div>

            <!-- Activity chart -->
            <div v-show="!loading && !errorMessage"
                 class="activity-chart-container">

                <canvas ref="activityCanvas"
                        role="img"
                        :aria-label="metricLabel + ' by day'">
                </canvas>

            </div>

            <!-- Empty activity message -->
            <p v-if="!loading && !errorMessage && !hasActivity"
               class="text-muted text-center small mt-3 mb-0">

                No recorded activities for this period.

            </p>

        </div>
    `,

    data() {

        return {
            selectedPeriod: "weekly",
            selectedMetric: "activityCount",
            activityData: [],
            chart: null,
            loading: true,
            errorMessage: "",
            requestId: 0
        };

    },

    computed: {

        metricLabel() {

            const labels = {
                activityCount: "Activities",
                totalCalories: "Calories burned (kcal)",
                totalDuration: "Duration (minutes)"
            };

            return labels[this.selectedMetric];

        },

        hasActivity() {

            return this.activityData.some(
                item => item.activityCount > 0
            );

        }

    },

    watch: {

        selectedMetric() {

            if (!this.loading && !this.errorMessage) {
                this.renderChart();
            }

        }

    },

    async mounted() {

        await this.loadActivity();

    },

    beforeUnmount() {

        this.requestId++;

        this.destroyChart();

    },

    methods: {

        async loadActivity() {

            const currentRequest = ++this.requestId;

            this.loading = true;
            this.errorMessage = "";

            this.destroyChart();

            try {

                const data = this.selectedPeriod === "weekly"
                    ? await dashboardService.getWeeklyActivity()
                    : await dashboardService.getMonthlyActivity();

                if (currentRequest !== this.requestId) {
                    return;
                }

                this.activityData = data;

            } catch (error) {

                if (currentRequest !== this.requestId) {
                    return;
                }

                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to load activity data.";

            } finally {

                if (currentRequest === this.requestId) {

                    this.loading = false;

                    await this.$nextTick();

                    if (currentRequest === this.requestId &&
                        !this.errorMessage) {

                        this.renderChart();

                    }

                }

            }

        },

        formatDate(date) {

            const parsedDate = new Date(
                date + "T00:00:00Z"
            );

            return parsedDate.toLocaleDateString("en-IE", {

                ...(this.selectedPeriod === "weekly"
                    ? { weekday: "short" }
                    : { day: "numeric" }),

                timeZone: "UTC"

            });

        },

        destroyChart() {

            if (this.chart) {

                this.chart.destroy();
                this.chart = null;

            }

        },

        renderChart() {

            this.destroyChart();

            const canvas = this.$refs.activityCanvas;

            if (!canvas) {
                return;
            }

            const labels = this.activityData.map(
                item => this.formatDate(item.date)
            );

            const values = this.activityData.map(
                item => item[this.selectedMetric]
            );

            this.chart = Vue.markRaw(new Chart(canvas, {

                type: "bar",

                data: {

                    labels: labels,

                    datasets: [
                        {
                            label: this.metricLabel,
                            data: values,
                            backgroundColor: "#198754",
                            borderRadius: 5,
                            maxBarThickness: 45
                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    },

                    scales: {

                        x: {

                            grid: {
                                display: false
                            }

                        },

                        y: {

                            beginAtZero: true,

                            ticks: {
                                precision: this.selectedMetric === "totalDuration"
                                    ? 2
                                    : 0
                            }

                        }

                    }

                }

            }));

        }

    }

});