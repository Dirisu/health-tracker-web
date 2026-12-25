app.component("goal-card", {
    template: `
        <div class="card border rounded-3 h-100">
            <div class="card-body p-3 p-lg-4">

                <!-- Goal heading -->
                <div class="d-flex align-items-start gap-3 mb-4">
                    <div class="rounded-3 p-3 flex-shrink-0" :class="typeColor">
                        <i :class="typeIcon" class="fs-5"></i>
                    </div>

                    <div class="flex-grow-1">
                        <h6 class="fw-semibold text-break mb-1">
                            {{ goal.title }}
                        </h6>
                        <small class="text-muted">{{ typeLabel }}</small>
                    </div>

                    <span class="badge rounded-pill" :class="statusClass">
                        {{ statusLabel }}
                    </span>
                </div>

                <!-- Goal progress -->
                <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <span class="text-muted small">
                        {{ formatNumber(progress.currentValue) }} /
                        {{ formatNumber(goal.targetValue) }} {{ unit }}
                    </span>

                    <span class="fw-semibold" :class="percentageClass">
                        {{ formatNumber(progress.percentage) }}%
                    </span>
                </div>

                <div class="progress"
                     role="progressbar"
                     :aria-label="goal.title + ' progress'"
                     :aria-valuenow="progressWidth"
                     aria-valuemin="0"
                     aria-valuemax="100">
                    <div class="progress-bar"
                         :class="progressClass"
                         :style="{ width: progressWidth + '%' }">
                    </div>
                </div>

                <!-- Advanced progress summary -->
                <div v-if="Number.isFinite(progress.remainingTarget)"
                     class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 small">

                    <span class="text-muted">
                        {{ formatNumber(progress.remainingTarget) }}
                        {{ unit }} remaining
                    </span>

                    <span v-if="progress.status === 'IN_PROGRESS' && typeof progress.onTrack === 'boolean'"
                          class="fw-semibold"
                          :class="progress.onTrack ? 'text-success' : 'text-warning-emphasis'">
                        {{ progress.onTrack ? 'On track' : 'Behind schedule' }}
                    </span>
                </div>

                <button type="button"
                        class="btn btn-outline-success btn-sm w-100 mt-3"
                        @click="$emit('view-progress', goal)">
                    <i class="fa-solid fa-chart-line me-1" aria-hidden="true"></i>
                    View progress
                </button>

                <!-- Goal dates and actions -->
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 border-top pt-3 mt-4">
                    <div class="text-muted small">
                        <i class="fa-solid fa-calendar-days me-1"></i>
                        {{ formatDate(goal.startDate) }} &ndash;
                        {{ formatDate(goal.endDate) }}
                    </div>

                    <div class="d-flex gap-2">
                        <button type="button"
                                class="btn btn-outline-success btn-sm"
                                title="Edit goal"
                                :aria-label="'Edit ' + goal.title"
                                @click="$emit('edit', goal)">
                            <i class="fa-solid fa-pen-to-square"></i>
                        </button>

                        <button type="button"
                                class="btn btn-outline-danger btn-sm"
                                title="Delete goal"
                                :aria-label="'Delete ' + goal.title"
                                @click="$emit('delete', goal)">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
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
        }
    },

    emits: ["edit", "delete", "view-progress"],

    computed: {
        typeLabel() {
            switch (this.goal.goalType) {
                case "CALORIES":
                    return "Calories";
                case "DURATION":
                    return "Duration";
                case "ACTIVITY_COUNT":
                    return "Activity count";
                default:
                    return this.goal.goalType;
            }
        },

        typeIcon() {
            switch (this.goal.goalType) {
                case "CALORIES":
                    return "fa-solid fa-fire";
                case "DURATION":
                    return "fa-solid fa-clock";
                case "ACTIVITY_COUNT":
                    return "fa-solid fa-person-running";
                default:
                    return "fa-solid fa-bullseye";
            }
        },

        typeColor() {
            switch (this.goal.goalType) {
                case "CALORIES":
                    return "bg-warning-subtle text-warning-emphasis";
                case "DURATION":
                    return "bg-primary-subtle text-primary";
                default:
                    return "bg-success-subtle text-success";
            }
        },

        unit() {
            switch (this.goal.goalType) {
                case "CALORIES":
                    return "kcal";
                case "DURATION":
                    return "min";
                case "ACTIVITY_COUNT":
                    return "activities";
                default:
                    return "";
            }
        },

        statusLabel() {
            switch (this.progress.status) {
                case "NOT_STARTED":
                    return "Upcoming";
                case "IN_PROGRESS":
                    return "In progress";
                case "COMPLETED":
                    return "Completed";
                case "EXPIRED":
                    return "Expired";
                default:
                    return this.progress.status;
            }
        },

        statusClass() {
            switch (this.progress.status) {
                case "NOT_STARTED":
                    return "bg-secondary-subtle text-secondary";
                case "IN_PROGRESS":
                    return "bg-primary-subtle text-primary";
                case "COMPLETED":
                    return "bg-success-subtle text-success";
                case "EXPIRED":
                    return "bg-danger-subtle text-danger";
                default:
                    return "bg-secondary-subtle text-secondary";
            }
        },

        progressClass() {
            switch (this.progress.status) {
                case "EXPIRED":
                    return "bg-danger";
                case "NOT_STARTED":
                    return "bg-secondary";
                default:
                    return "bg-success";
            }
        },

        percentageClass() {
            switch (this.progress.status) {
                case "EXPIRED":
                    return "text-danger";
                case "NOT_STARTED":
                    return "text-secondary";
                default:
                    return "text-success";
            }
        },

        progressWidth() {
            return Math.min(
                100,
                Math.max(0, Number(this.progress.percentage))
            );
        }
    },

    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString("en-IE", {
                maximumFractionDigits: 1
            });
        },

        formatDate(value) {
            return new Date(value).toLocaleDateString("en-IE", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
        }
    }
});