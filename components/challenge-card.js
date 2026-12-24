app.component("challenge-card", {
    template: `
        <div class="card border rounded-3 h-100">
            <div class="card-body p-3 p-lg-4 d-flex flex-column">
                <!-- Challenge heading -->
                <div class="d-flex align-items-start gap-3 mb-3">
                    <div class="rounded-3 p-3 flex-shrink-0" :class="typeColor">
                        <i :class="typeIcon" class="fs-5"></i>
                    </div>
                    <div class="flex-grow-1">
                        <h6 class="fw-semibold text-break mb-1">{{ challenge.title }}</h6>
                        <small class="text-muted">{{ typeLabel }}</small>
                    </div>
                    <span class="badge rounded-pill" :class="statusClass">{{ statusLabel }}</span>
                </div>

                <!-- Challenge description -->
                <p class="text-muted small text-break mb-3">{{ challenge.description }}</p>

                <!-- Challenge target -->
                <div class="bg-light rounded-3 p-3 mb-3">
                    <small class="text-muted">Challenge target</small>
                    <h5 class="fw-bold mb-0 mt-1">{{ formatNumber(challenge.targetValue) }} {{ unit }}</h5>
                </div>

                <!-- Challenge dates -->
                <div class="text-muted small mb-3">
                    <i class="fa-solid fa-calendar-days me-1"></i> {{ formatDate(challenge.startDate) }} &ndash; {{ formatDate(challenge.endDate) }}
                </div>

                <!-- Creator indicator -->
                <div v-if="isOwner" class="text-success small mb-3"><i class="fa-solid fa-flag me-1"></i> Created by you</div>

                <!-- Challenge actions -->
                <div class="border-top pt-3 mt-auto">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                        <span v-if="joined" class="text-success small fw-semibold"><i class="fa-solid fa-circle-check me-1"></i> Joined</span>
                        <span v-else class="text-muted small">Not joined</span>
                        <div class="d-flex flex-wrap gap-2">
                            <button v-if="!joined && statusLabel !== 'Ended'" type="button" class="btn btn-success btn-sm" :disabled="processing" @click="$emit('join', challenge)"><i class="fa-solid fa-user-plus me-1"></i> Join challenge</button>
                            <button v-if="joined && statusLabel !== 'Ended'" type="button" class="btn btn-outline-danger btn-sm" :disabled="processing" @click="$emit('leave', challenge)"><i class="fa-solid fa-right-from-bracket me-1"></i> Leave</button>
                            <button v-if="canManage" type="button" class="btn btn-outline-success btn-sm" title="Edit challenge" aria-label="Edit challenge" :disabled="processing" @click="$emit('edit', challenge)"><i class="fa-solid fa-pen-to-square"></i></button>
                            <button v-if="canManage" type="button" class="btn btn-outline-danger btn-sm" title="Delete challenge" aria-label="Delete challenge" :disabled="processing" @click="$emit('delete', challenge)"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                    <button type="button" class="btn btn-outline-success btn-sm w-100" :disabled="processing" @click="$emit('details', challenge)"><i class="fa-solid fa-eye me-1"></i> View details</button>
                </div>
            </div>
        </div>
    `,

    props: {
        challenge: {type: Object, required: true},
        joined: {type: Boolean, default: false},
        isOwner: {type: Boolean, default: false},
        statusLabel: {type: String, required: true},
        processing: {type: Boolean, default: false}
    },

    emits: ["join", "leave", "edit", "delete", "details"],

    computed: {
        // Challenge type
        typeLabel() {
            switch (this.challenge.challengeType) {
                case "CALORIES": return "Calories";
                case "DURATION": return "Duration";
                case "ACTIVITY_COUNT": return "Activity count";
                default: return this.challenge.challengeType;
            }
        },
        typeIcon() {
            switch (this.challenge.challengeType) {
                case "CALORIES": return "fa-solid fa-fire";
                case "DURATION": return "fa-solid fa-clock";
                case "ACTIVITY_COUNT": return "fa-solid fa-person-running";
                default: return "fa-solid fa-trophy";
            }
        },
        typeColor() {
            switch (this.challenge.challengeType) {
                case "CALORIES": return "bg-warning-subtle text-warning-emphasis";
                case "DURATION": return "bg-primary-subtle text-primary";
                default: return "bg-success-subtle text-success";
            }
        },
        unit() {
            switch (this.challenge.challengeType) {
                case "CALORIES": return "kcal";
                case "DURATION": return "min";
                case "ACTIVITY_COUNT": return "activities";
                default: return "";
            }
        },

        // Challenge lifecycle
        statusClass() {
            switch (this.statusLabel) {
                case "Upcoming": return "bg-primary-subtle text-primary";
                case "Active": return "bg-success-subtle text-success";
                case "Ended": return "bg-secondary-subtle text-secondary";
                default: return "bg-secondary-subtle text-secondary";
            }
        },

        // Creator permissions
        canManage() {
            return this.isOwner && this.statusLabel === "Upcoming";
        }
    },

    methods: {
        formatNumber(value) {
            return Number(value).toLocaleString("en-IE", {maximumFractionDigits: 2});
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