app.component("challenge-details-modal", {
    template: `
        <Teleport to="body">
            <div class="modal" ref="challengeDetailsModal" tabindex="-1" aria-labelledby="challengeDetailsTitle" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
                    <div class="modal-content border-0 rounded-3 shadow-lg">
                        <!-- Modal heading -->
                        <div class="modal-header p-4">
                            <div>
                                <h5 class="modal-title fw-bold" id="challengeDetailsTitle">Challenge details</h5>
                                <p class="text-muted small mb-0">View challenge information, participants and rankings.</p>
                            </div>
                            <button type="button" class="btn-close" aria-label="Close" @click="close"></button>
                        </div>

                        <div class="modal-body p-4">
                            <!-- Loading state -->
                            <div v-if="loading" class="text-center py-5">
                                <div class="spinner-border text-success" role="status"></div>
                                <p class="text-muted mt-3">Loading challenge details...</p>
                            </div>

                            <!-- Error state -->
                            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                                <p>{{ errorMessage }}</p>
                                <button type="button" class="btn btn-outline-danger btn-sm" @click="$emit('retry')"><i class="fa-solid fa-rotate-right me-2"></i> Try again</button>
                            </div>

                            <!-- Challenge information -->
                            <div v-else-if="challenge">
                                <div class="d-flex align-items-start gap-3 mb-3">
                                    <div class="rounded-3 p-3 flex-shrink-0" :class="typeColor">
                                        <i :class="typeIcon" class="fs-4"></i>
                                    </div>
                                    <div class="flex-grow-1">
                                        <h5 class="fw-bold text-break mb-1">{{ challenge.title }}</h5>
                                        <p class="text-muted small mb-0">{{ typeLabel }} challenge</p>
                                    </div>
                                    <span class="badge rounded-pill" :class="statusClass">{{ statusLabel }}</span>
                                </div>

                                <p class="text-muted text-break mb-4">{{ challenge.description }}</p>

                                <!-- Challenge details tabs -->
                                <ul class="nav nav-pills flex-wrap gap-2 border-bottom pb-3 mb-4">
                                    <li class="nav-item">
                                        <button type="button" class="btn btn-sm" :class="activeTab === 'overview' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'overview'" @click="selectTab('overview')"><i class="fa-solid fa-circle-info me-1"></i> Overview</button>
                                    </li>
                                    <li class="nav-item">
                                        <button type="button" class="btn btn-sm" :class="activeTab === 'participants' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'participants'" @click="selectTab('participants')"><i class="fa-solid fa-users me-1"></i> Participants</button>
                                    </li>
                                    <li class="nav-item">
                                        <button type="button" class="btn btn-sm" :class="activeTab === 'leaderboard' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'leaderboard'" @click="selectTab('leaderboard')"><i class="fa-solid fa-trophy me-1"></i> Leaderboard</button>
                                    </li>
                                </ul>

                                <!-- Overview tab -->
                                <div v-if="activeTab === 'overview'">
                                    <!-- Challenge summary -->
                                    <div class="row g-3 mb-4">
                                        <div class="col-6">
                                            <div class="bg-light rounded-3 p-3 h-100">
                                                <small class="text-muted">Challenge target</small>
                                                <h5 class="fw-bold mb-0 mt-1">{{ formatNumber(challenge.targetValue) }} {{ unit }}</h5>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="bg-light rounded-3 p-3 h-100">
                                                <small class="text-muted">Participation</small>
                                                <h6 v-if="joined" class="text-success fw-semibold mt-2 mb-0"><i class="fa-solid fa-circle-check me-1"></i> Joined</h6>
                                                <h6 v-else class="text-muted fw-semibold mt-2 mb-0">Not joined</h6>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="border rounded-3 p-3 h-100">
                                                <small class="text-muted"><i class="fa-solid fa-calendar-days me-1"></i> Start date</small>
                                                <p class="fw-semibold mt-1 mb-0">{{ formatDate(challenge.startDate) }}</p>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="border rounded-3 p-3 h-100">
                                                <small class="text-muted"><i class="fa-solid fa-calendar-check me-1"></i> End date</small>
                                                <p class="fw-semibold mt-1 mb-0">{{ formatDate(challenge.endDate) }}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Creator indicator -->
                                    <div v-if="isOwner" class="text-success small mb-4"><i class="fa-solid fa-flag me-1"></i> Created by you</div>

                                    <!-- Personal progress -->
                                    <div class="border-top pt-4">
                                        <h6 class="fw-bold mb-3"><i class="fa-solid fa-chart-line text-success me-2"></i> Your progress</h6>

                                        <div v-if="joined && progress">
                                            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                                                <div>
                                                    <h4 class="fw-bold mb-1">{{ formatNumber(progress.currentValue) }} / {{ formatNumber(progress.targetValue) }} {{ unit }}</h4>
                                                    <small class="text-muted">Progress towards your target</small>
                                                </div>
                                                <span class="badge rounded-pill" :class="progressStatusClass">{{ progressStatusLabel }}</span>
                                            </div>

                                            <div class="d-flex justify-content-between small mb-2">
                                                <span class="text-muted">Completion</span>
                                                <span class="fw-semibold text-success">{{ formatNumber(progress.percentage) }}%</span>
                                            </div>

                                            <div class="progress" role="progressbar" aria-label="Challenge progress" :aria-valuenow="progressPercentage" aria-valuemin="0" aria-valuemax="100">
                                                <div class="progress-bar bg-success" :style="{width: progressPercentage + '%'}"></div>
                                            </div>

                                            <div v-if="progress.status === 'COMPLETED'" class="alert alert-success mt-3 mb-0">
                                                <i class="fa-solid fa-trophy me-2"></i> Congratulations! You have completed this challenge.
                                            </div>
                                            <div v-else-if="progress.status === 'NOT_STARTED'" class="alert alert-info mt-3 mb-0">
                                                <i class="fa-solid fa-clock me-2"></i> This challenge has not started yet.
                                            </div>
                                            <div v-else-if="progress.status === 'EXPIRED'" class="alert alert-secondary mt-3 mb-0">
                                                <i class="fa-solid fa-calendar-xmark me-2"></i> This challenge has ended.
                                            </div>
                                            <p v-else class="text-muted small mt-3 mb-0">{{ formatNumber(remainingValue) }} {{ unit }} remaining to reach your target.</p>
                                        </div>

                                        <!-- Progress unavailable -->
                                        <div v-else-if="joined" class="alert alert-secondary mb-0">
                                            <i class="fa-solid fa-circle-info me-2"></i> Your progress is currently unavailable.
                                        </div>

                                        <!-- Non-participant state -->
                                        <div v-else class="bg-light rounded-3 text-center p-4">
                                            <i class="fa-solid fa-chart-line text-muted fs-2 mb-3"></i>
                                            <h6 class="fw-semibold">You have not joined this challenge</h6>
                                            <p v-if="statusLabel !== 'Ended'" class="text-muted small mb-0">Join this challenge to start tracking your personal progress.</p>
                                            <p v-else class="text-muted small mb-0">This challenge has ended and is no longer accepting participants.</p>
                                        </div>
                                    </div>
                                </div>

                                <!-- Participants tab -->
                                <challenge-participants
                                    v-else-if="activeTab === 'participants'"
                                    :participants="participants"
                                    :current-user-id="currentUserId"
                                    :loading="participantsLoading"
                                    :error-message="participantsError"
                                    @retry="$emit('retry-participants')">
                                </challenge-participants>

                                <!-- Leaderboard tab -->
                                <challenge-leaderboard
                                    v-else-if="activeTab === 'leaderboard'"
                                    :leaderboard="leaderboard"
                                    :current-user-id="currentUserId"
                                    :challenge-type="challenge.challengeType"
                                    :loading="leaderboardLoading"
                                    :error-message="leaderboardError"
                                    @retry="$emit('retry-leaderboard')">
                                </challenge-leaderboard>
                            </div>
                        </div>

                        <!-- Modal footer -->
                        <div class="modal-footer px-4 py-3">
                            <button type="button" class="btn btn-outline-secondary" @click="close">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        </Teleport>
    `,

    props: {
        challenge: {type: Object, default: null},
        progress: {type: Object, default: null},
        joined: {type: Boolean, default: false},
        isOwner: {type: Boolean, default: false},
        statusLabel: {type: String, default: ""},
        loading: {type: Boolean, default: false},
        errorMessage: {type: String, default: ""},
        currentUserId: {type: Number, default: null},
        participants: {type: Array, default: () => []},
        participantsLoading: {type: Boolean, default: false},
        participantsError: {type: String, default: ""},
        leaderboard: {type: Array, default: () => []},
        leaderboardLoading: {type: Boolean, default: false},
        leaderboardError: {type: String, default: ""}
    },

    emits: [
        "closed",
        "retry",
        "tab-changed",
        "retry-participants",
        "retry-leaderboard"
    ],

    data() {
        return {
            modal: Vue.shallowRef(null),
            previousFocusedElement: null,
            activeTab: "overview"
        };
    },

    computed: {
        // Challenge type
        typeLabel() {
            switch (this.challenge?.challengeType) {
                case "CALORIES": return "Calories";
                case "DURATION": return "Duration";
                case "ACTIVITY_COUNT": return "Activity count";
                default: return "";
            }
        },
        typeIcon() {
            switch (this.challenge?.challengeType) {
                case "CALORIES": return "fa-solid fa-fire";
                case "DURATION": return "fa-solid fa-clock";
                case "ACTIVITY_COUNT": return "fa-solid fa-person-running";
                default: return "fa-solid fa-trophy";
            }
        },
        typeColor() {
            switch (this.challenge?.challengeType) {
                case "CALORIES": return "bg-warning-subtle text-warning-emphasis";
                case "DURATION": return "bg-primary-subtle text-primary";
                default: return "bg-success-subtle text-success";
            }
        },
        unit() {
            switch (this.challenge?.challengeType) {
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

        // Personal progress
        progressPercentage() {
            const percentage = Number(this.progress?.percentage) || 0;
            return Math.min(100, Math.max(0, percentage));
        },
        remainingValue() {
            if (!this.progress) return 0;
            return Math.max(0, this.progress.targetValue - this.progress.currentValue);
        },
        progressStatusLabel() {
            switch (this.progress?.status) {
                case "NOT_STARTED": return "Not started";
                case "IN_PROGRESS": return "In progress";
                case "COMPLETED": return "Completed";
                case "EXPIRED": return "Expired";
                default: return this.progress?.status || "";
            }
        },
        progressStatusClass() {
            switch (this.progress?.status) {
                case "NOT_STARTED": return "bg-primary-subtle text-primary";
                case "IN_PROGRESS": return "bg-warning-subtle text-warning-emphasis";
                case "COMPLETED": return "bg-success-subtle text-success";
                case "EXPIRED": return "bg-secondary-subtle text-secondary";
                default: return "bg-secondary-subtle text-secondary";
            }
        }
    },

    mounted() {
        this.modal = new bootstrap.Modal(this.$refs.challengeDetailsModal, {
            backdrop: "static",
            keyboard: true
        });
        this.$refs.challengeDetailsModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.challengeDetailsModal.removeEventListener("hidden.bs.modal", this.handleClosed);
        if (this.modal) {
            this.modal.hide();
            this.modal.dispose();
            this.modal = null;
        }
    },

    methods: {
        // Open challenge details
        open() {
            this.activeTab = "overview";
            this.previousFocusedElement = document.activeElement;
            this.modal.show();
        },

        // Select challenge details tab
        selectTab(tab) {
            if (this.activeTab === tab) return;
            this.activeTab = tab;
            this.$emit("tab-changed", tab);
        },

        // Close challenge details
        close() {
            const activeElement = document.activeElement;
            if (this.$refs.challengeDetailsModal.contains(activeElement)) {
                activeElement.blur();
            }
            this.modal.hide();
        },

        // Restore focus and reset modal state
        handleClosed() {
            this.activeTab = "overview";
            if (this.previousFocusedElement?.isConnected) {
                this.previousFocusedElement.focus();
            }
            this.previousFocusedElement = null;
            this.$emit("closed");
        },

        // Formatting helpers
        formatNumber(value) {
            return Number(value).toLocaleString("en-IE", {
                maximumFractionDigits: 2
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