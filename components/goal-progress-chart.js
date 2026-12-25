app.component("goal-progress-chart", {
    template: `
        <div>
            <p v-if="chartError"
               class="alert alert-warning small"
               role="alert">
                {{ chartError }}
            </p>

            <div v-else-if="!series"
                 class="text-muted py-4 text-center">
                Progress chart unavailable.
            </div>

            <div v-show="series && !chartError"
                 style="position: relative; height: 320px;">
                <canvas ref="canvas"
                        role="img"
                        :aria-label="'Actual, required and predicted progress for ' + goal.title">
                </canvas>
            </div>

            <p v-if="series?.historyChanged"
               class="text-warning-emphasis small mb-0 mt-2">
                Activity history differs from the latest progress calculation.
                Reopen or refresh the Goals page to update the forecast.
            </p>

            <p v-else-if="series"
               class="text-muted small mt-2 mb-0">
                Forecast assumes your current average daily rate continues.
                Select chart legend items to show or hide series.
            </p>
        </div>
    `,

    props: {
        goal: {
            type: Object,
            required: true
        },
        progress: {
            type: Object,
            required: true
        },
        activities: {
            type: Array,
            required: true
        },
        unit: {
            type: String,
            default: ""
        }
    },

    data() {
        return {
            chart: null,
            chartError: ""
        };
    },

    computed: {
        series() {
            return this.buildSeries(
                this.goal,
                this.progress,
                this.activities
            );
        }
    },

    watch: {
        series() {
            this.renderChart();
        },

        unit() {
            this.renderChart();
        }
    },

    mounted() {
        this.renderChart();
    },

    beforeUnmount() {
        this.destroyChart();
    },

    methods: {
        buildSeries(goal, progress, activities) {
            const dayMs = 86400000;
            const start = new Date(goal.startDate).getTime();
            const end = new Date(goal.endDate).getTime();
            const target = Number(goal.targetValue);

            if (
                !Number.isFinite(start) ||
                !Number.isFinite(end) ||
                end <= start ||
                !Number.isFinite(target) ||
                target <= 0 ||
                !Number.isFinite(progress.elapsedDays)
            ) {
                return null;
            }

            const totalDays = (end - start) / dayMs;

            const elapsed = Math.min(
                totalDays,
                Math.max(0, progress.elapsedDays)
            );

            const snapshot = Math.min(
                end,
                start + Math.round(elapsed * dayMs)
            );

            // Required progress follows a constant rate
            const required = [
                { x: 0, y: 0 },
                { x: totalDays, y: target }
            ];

            const actual = [];
            const predicted = [];

            let historyChanged = false;

            if (progress.status !== "NOT_STARTED") {

                // Include only eligible activities
                const eligibleActivities = activities
                    .map(activity => ({
                        activity,
                        time: new Date(activity.started).getTime()
                    }))
                    .filter(item =>
                        item.activity.userId === goal.userId &&
                        Number.isFinite(item.time) &&
                        item.time >= start &&
                        item.time <= snapshot
                    )
                    .sort((a, b) => a.time - b.time);

                let current = 0;

                actual.push({
                    x: 0,
                    y: 0
                });

                for (const { activity, time } of eligibleActivities) {
                    const value =
                        goal.goalType === "CALORIES"
                            ? Number(activity.calories)
                            : goal.goalType === "DURATION"
                                ? Number(activity.duration)
                                : goal.goalType === "ACTIVITY_COUNT"
                                    ? 1
                                    : 0;

                    if (!Number.isFinite(value)) {
                        continue;
                    }

                    current += value;

                    actual.push({
                        x: (time - start) / dayMs,
                        y: current
                    });
                }

                // Extend actual progress to the calculation time
                if (actual[actual.length - 1].x < elapsed) {
                    actual.push({
                        x: elapsed,
                        y: current
                    });
                }

                // Verify history matches the backend calculation
                const reported = progress.currentValue;

                historyChanged =
                    !Number.isFinite(reported) ||
                    Math.abs(current - reported) >
                    0.000001 * Math.max(1, Math.abs(reported));

                // Forecast is based on the backend prediction
                if (
                    !historyChanged &&
                    progress.status === "IN_PROGRESS" &&
                    elapsed < totalDays &&
                    Number.isFinite(progress.actualDailyRate) &&
                    Number.isFinite(progress.predictedValueAtDeadline)
                ) {
                    predicted.push(
                        {
                            x: elapsed,
                            y: reported
                        },
                        {
                            x: totalDays,
                            y: progress.predictedValueAtDeadline
                        }
                    );
                }
            }

            return {
                required,
                actual,
                predicted,
                totalDays,
                historyChanged
            };
        },

        destroyChart() {
            if (this.chart) {
                this.chart.destroy();
                this.chart = null;
            }
        },

        async renderChart() {
            this.destroyChart();
            this.chartError = "";

            await this.$nextTick();

            if (!this.$refs.canvas || !this.series) {
                return;
            }

            this.destroyChart();

            const {
                required,
                actual,
                predicted,
                totalDays
            } = this.series;

            const unit = this.unit;

            const datasets = [
                {
                    label: "Required progress",
                    data: required,
                    borderColor: "#64748b",
                    borderDash: [6, 4],
                    pointRadius: 0
                }
            ];

            if (actual.length) {
                datasets.push({
                    label: "Actual progress",
                    data: actual,
                    borderColor: "#198754",
                    backgroundColor: "#198754",
                    stepped: "after",
                    pointRadius: 2
                });
            }

            if (predicted.length) {
                datasets.push({
                    label: "Predicted progress",
                    data: predicted,
                    borderColor: "#2563eb",
                    borderDash: [6, 4],
                    pointRadius: 3
                });
            }

            try {
                this.chart = Vue.markRaw(
                    new Chart(this.$refs.canvas, {
                        type: "line",

                        data: {
                            datasets
                        },

                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            animation: false,

                            interaction: {
                                mode: "nearest",
                                intersect: false
                            },

                            scales: {
                                x: {
                                    type: "linear",
                                    min: 0,
                                    max: totalDays,

                                    title: {
                                        display: true,
                                        text: "Days since goal started"
                                    },

                                    ticks: {
                                        maxTicksLimit: 8
                                    }
                                },

                                y: {
                                    beginAtZero: true,

                                    title: {
                                        display: true,
                                        text: unit || "Progress"
                                    }
                                }
                            },

                            plugins: {
                                legend: {
                                    position: "bottom"
                                },

                                tooltip: {
                                    callbacks: {
                                        title(items) {
                                            return "Day " +
                                                Number(items[0].parsed.x)
                                                    .toLocaleString("en-IE", {
                                                        maximumFractionDigits: 2
                                                    });
                                        },

                                        label(context) {
                                            const value = Number(
                                                context.parsed.y
                                            ).toLocaleString("en-IE", {
                                                maximumFractionDigits: 2
                                            });

                                            return context.dataset.label +
                                                ": " + value +
                                                (unit ? " " + unit : "");
                                        }
                                    }
                                }
                            }
                        }
                    })
                );
            } catch (error) {
                this.chartError = "Unable to display the progress chart.";
                console.error(error);
            }
        }
    }
});