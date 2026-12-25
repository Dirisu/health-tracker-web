app.component("goal-progress-details", {
    template: `
        <section v-if="item"
                 ref="progressPanel"
                 class="dashboard-panel mt-4 h-auto"
                 tabindex="-1"
                 aria-labelledby="goal-analysis-title">

            <!-- Panel heading -->
            <div class="dashboard-panel-header">
                <div>
                    <h5 id="goal-analysis-title"
                        class="dashboard-panel-title">
                        Goal progress analysis
                    </h5>

                    <p class="dashboard-panel-description">
                        Compare recorded activity progress with your goal
                        and its predicted outcome.
                    </p>
                </div>

                <select class="form-select w-auto mw-100"
                        aria-label="Select goal for progress analysis"
                        :value="item.goal.id"
                        @change="$emit('select-goal', Number($event.target.value))">

                    <option v-for="entry in goals"
                            :key="entry.goal.id"
                            :value="entry.goal.id">
                        {{ entry.goal.title }}
                    </option>
                </select>
            </div>

            <!-- Compatibility with older backend versions -->
            <div v-if="!advancedAvailable"
                 class="alert alert-warning mb-0"
                 role="status">
                Advanced progress is not available from
                this backend API version.
            </div>

            <template v-else>

                <!-- Selected goal summary -->
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <strong class="text-break">
                        {{ item.goal.title }}
                    </strong>

                    <span class="badge rounded-pill"
                          :class="trackClass">
                        {{ trackLabel }}
                    </span>
                </div>

                <div class="d-flex justify-content-between align-items-center gap-3 small mb-2">
                    <span>
                        {{ formatValue(item.progress.currentValue, unit) }} /
                        {{ formatValue(item.goal.targetValue, unit) }}
                    </span>

                    <strong>
                        {{ formatValue(item.progress.percentage, "%") }}
                    </strong>
                </div>

                <div class="progress goal-progress-bar mb-4"
                     role="progressbar"
                     :aria-label="item.goal.title + ' progress'"
                     :aria-valuenow="Math.min(100, Math.max(0, item.progress.percentage))"
                     aria-valuemin="0"
                     aria-valuemax="100">

                    <div class="progress-bar bg-success"
                         :style="{ width: Math.min(100, Math.max(0, item.progress.percentage)) + '%' }">
                    </div>
                </div>

                <!-- Advanced metrics -->
                <div class="row g-3 mb-4">
                    <div v-for="metric in metrics"
                         :key="metric.label"
                         class="col-6 col-lg-3">

                        <div class="border rounded-3 p-3 h-100">
                            <div class="small text-muted mb-1">
                                {{ metric.label }}
                            </div>

                            <div class="fw-bold text-break">
                                {{ metric.value }}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Goal progress chart -->
                <h6 class="fw-bold mb-3">
                    Actual vs required vs predicted progress
                </h6>

                <div v-if="loading"
                     class="text-center py-4"
                     role="status">

                    <div class="spinner-border spinner-border-sm text-success"
                         aria-hidden="true">
                    </div>

                    <span class="ms-2 text-muted">
                        Loading activity history...
                    </span>
                </div>

                <div v-else-if="errorMessage"
                     class="alert alert-warning"
                     role="alert">

                    {{ errorMessage }}

                    <button type="button"
                            class="btn btn-outline-secondary btn-sm ms-2"
                            @click="loadActivities">
                        Retry
                    </button>
                </div>

                <goal-progress-chart
                    v-else
                    :goal="item.goal"
                    :progress="item.progress"
                    :activities="activities"
                    :unit="unit">
                </goal-progress-chart>

                <!-- Prediction summary -->
                <div class="row g-3 mt-2">

                    <div class="col-12 col-md-4">
                        <div class="border rounded-3 p-3 h-100">
                            <div class="text-muted small">
                                Forecast by deadline
                            </div>

                            <strong>
                                {{ formatValue(item.progress.predictedValueAtDeadline, unit) }}
                            </strong>
                        </div>
                    </div>

                    <div class="col-12 col-md-4">
                        <div class="border rounded-3 p-3 h-100">
                            <div class="text-muted small">
                                Expected outcome
                            </div>

                            <strong :class="outcomeClass">
                                {{ outcomeLabel }}
                            </strong>
                        </div>
                    </div>

                    <div class="col-12 col-md-4">
                        <div class="border rounded-3 p-3 h-100">
                            <div class="text-muted small">
                                Estimated completion
                            </div>

                            <strong>
                                {{ formatDate(item.progress.predictedCompletionDate) }}
                            </strong>
                        </div>
                    </div>
                </div>
            </template>
        </section>
    `,

    props: {
        goals: {
            type: Array,
            required: true
        },
        selectedGoalId: {
            type: Number,
            default: null
        }
    },

    emits: ["select-goal"],

    data() {
        return {
            activities: [],
            loading: false,
            errorMessage: "",
            requestId: 0
        };
    },

    computed: {
        item() {
            return this.goals.find(
                entry => entry.goal.id === this.selectedGoalId
            ) || this.goals.find(
                entry => entry.progress.status === "IN_PROGRESS"
            ) || this.goals[0] || null;
        },

        advancedAvailable() {
            return !!this.item &&
                Number.isFinite(this.item.progress.remainingTarget) &&
                Number.isFinite(this.item.progress.elapsedDays) &&
                Number.isFinite(this.item.progress.remainingDays);
        },

        unit() {
            const units = {
                CALORIES: "kcal",
                DURATION: "min",
                ACTIVITY_COUNT: "activities"
            };

            return units[this.item?.goal.goalType] || "";
        },

        metrics() {
            const progress = this.item.progress;

            return [
                {
                    label: "Remaining target",
                    value: this.formatValue(
                        progress.remainingTarget,
                        this.unit
                    )
                },
                {
                    label: "Days remaining",
                    value: this.formatRemainingTime(
                        progress.remainingDays
                    )
                },
                {
                    label: "Actual daily rate",
                    value: this.formatValue(
                        progress.actualDailyRate,
                        this.unit + "/day"
                    )
                },
                {
                    label: "Required daily rate",
                    value: this.formatValue(
                        progress.requiredDailyRate,
                        this.unit + "/day"
                    )
                }
            ];
        },

        trackLabel() {
            const progress = this.item.progress;

            if (progress.status === "COMPLETED") {
                return "Completed";
            }

            if (progress.status === "EXPIRED") {
                return "Expired";
            }

            if (progress.status === "NOT_STARTED") {
                return "Upcoming";
            }

            if (progress.onTrack === true) {
                return "On track";
            }

            if (progress.onTrack === false) {
                return "Behind schedule";
            }

            return "Not enough data";
        },

        trackClass() {
            const progress = this.item.progress;

            if (
                progress.status === "COMPLETED" ||
                progress.onTrack === true
            ) {
                return "bg-success-subtle text-success";
            }

            if (progress.status === "EXPIRED") {
                return "bg-danger-subtle text-danger";
            }

            if (progress.onTrack === false) {
                return "bg-warning-subtle text-warning-emphasis";
            }

            return "bg-secondary-subtle text-secondary";
        },

        outcomeLabel() {
            const progress = this.item.progress;

            if (progress.status === "COMPLETED") {
                return "Target achieved";
            }

            if (progress.status === "EXPIRED") {
                return "Target not achieved";
            }

            if (progress.predictedToAchieve === true) {
                return "Likely to achieve";
            }

            if (progress.predictedToAchieve === false) {
                return "Unlikely at current pace";
            }

            return "Not available";
        },

        outcomeClass() {
            const prediction = this.item.progress.predictedToAchieve;

            if (prediction === true) {
                return "text-success";
            }

            if (prediction === false) {
                return "text-warning-emphasis";
            }

            return "text-muted";
        }
    },

    watch: {
        item: {
            immediate: true,

            handler() {
                this.loadActivities();
            }
        }
    },

    beforeUnmount() {
        this.requestId++;
    },

    methods: {
        focusPanel() {
            this.$refs.progressPanel?.focus({
                preventScroll: true
            });

            this.$refs.progressPanel?.scrollIntoView({
                block: "start"
            });
        },

        async loadActivities() {
            const request = ++this.requestId;

            this.errorMessage = "";
            this.activities = [];

            if (!this.advancedAvailable) {
                this.loading = false;
                return;
            }

            this.loading = true;

            try {
                const activities = await activityService.getAll();

                if (request === this.requestId) {
                    this.activities = activities;
                }
            } catch (error) {
                if (request === this.requestId) {
                    this.errorMessage =
                        error.response?.data?.message ||
                        "Unable to load activity history.";
                }
            } finally {
                if (request === this.requestId) {
                    this.loading = false;
                }
            }
        },

        formatRemainingTime(value) {
            if (!Number.isFinite(value)) {
                return "Not available";
            }

            if (value <= 0) {
                return "0 days";
            }

            if (value < 1 / 24) {
                return "Less than 1 hour";
            }

            const totalHours = Math.round(value * 24);
            const days = Math.floor(totalHours / 24);
            const hours = totalHours % 24;

            const parts = [];

            if (days > 0) {
                parts.push(`${days} ${days === 1 ? "day" : "days"}`);
            }

            if (hours > 0) {
                parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
            }

            return parts.join(", ");
        },

        formatValue(value, unit = "") {
            if (!Number.isFinite(value)) {
                return "Not available";
            }

            const formatted = value.toLocaleString("en-IE", {
                maximumFractionDigits: 2
            });

            return formatted +
                (unit === "%" ? "%" : unit ? " " + unit : "");
        },

        formatDate(value) {
            if (value == null) {
                return "Not available";
            }

            const date = new Date(value);

            if (!Number.isFinite(date.getTime())) {
                return "Not available";
            }

            return date.toLocaleString("en-IE", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });
        }
    }
});