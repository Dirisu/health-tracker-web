app.component("challenge-leaderboard", {
    template: `
        <div>
            <!-- Leaderboard heading -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <h6 class="fw-bold mb-0"><i class="fa-solid fa-trophy text-success me-2"></i> Challenge leaderboard</h6>
                <span class="badge rounded-pill bg-success-subtle text-success">{{ leaderboard.length }} {{ leaderboard.length === 1 ? 'participant' : 'participants' }}</span>
            </div>

            <p class="text-muted small mb-3">See how participants rank based on their progress towards the challenge target.</p>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-4">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted small mt-3 mb-0">Loading leaderboard...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                <p>{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="$emit('retry')"><i class="fa-solid fa-rotate-right me-2"></i> Try again</button>
            </div>

            <!-- Empty state -->
            <div v-else-if="leaderboard.length === 0" class="bg-light rounded-3 text-center p-4">
                <i class="fa-solid fa-trophy text-muted fs-2 mb-3"></i>
                <h6 class="fw-semibold">No rankings yet</h6>
                <p class="text-muted small mb-0">Participants will appear here when they join the challenge.</p>
            </div>

            <!-- Leaderboard table -->
            <div v-else class="table-responsive">
                <table class="table align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col">Rank</th>
                            <th scope="col">Participant</th>
                            <th scope="col">Progress</th>
                            <th scope="col">Completion</th>
                            <th scope="col">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="entry in leaderboard" :key="entry.userId" :class="{'table-success': entry.userId === currentUserId}">
                            <!-- Participant rank -->
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <i v-if="entry.rank <= 3" class="fa-solid fa-medal" :class="rankClass(entry.rank)"></i>
                                    <span class="fw-bold">#{{ entry.rank }}</span>
                                </div>
                            </td>

                            <!-- Participant name -->
                            <td>
                                <div class="d-flex flex-wrap align-items-center gap-2">
                                    <span class="fw-semibold">{{ entry.name }}</span>
                                    <span v-if="entry.userId === currentUserId" class="badge rounded-pill bg-success">You</span>
                                </div>
                            </td>

                            <!-- Participant progress -->
                            <td class="text-nowrap">
                                <span class="fw-semibold">{{ formatNumber(entry.currentValue) }}</span>
                                <small class="text-muted"> / {{ formatNumber(entry.targetValue) }} {{ unit }}</small>
                            </td>

                            <!-- Completion percentage -->
                            <td style="min-width: 120px;">
                                <div class="d-flex justify-content-end mb-1">
                                    <small class="fw-semibold text-success">{{ formatNumber(entry.percentage) }}%</small>
                                </div>
                                <div class="progress" role="progressbar" :aria-label="entry.name + ' challenge progress'" :aria-valuenow="progressPercentage(entry.percentage)" aria-valuemin="0" aria-valuemax="100">
                                    <div class="progress-bar bg-success" :style="{width: progressPercentage(entry.percentage) + '%'}"></div>
                                </div>
                            </td>

                            <!-- Participant status -->
                            <td>
                                <span class="badge rounded-pill" :class="statusClass(entry.status)">{{ statusLabel(entry.status) }}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `,

    props: {
        leaderboard: {type: Array, default: () => []},
        currentUserId: {type: Number, default: null},
        challengeType: {type: String, default: ""},
        loading: {type: Boolean, default: false},
        errorMessage: {type: String, default: ""}
    },

    emits: ["retry"],

    computed: {
        // Challenge measurement unit
        unit() {
            switch (this.challengeType) {
                case "CALORIES": return "kcal";
                case "DURATION": return "min";
                case "ACTIVITY_COUNT": return "activities";
                default: return "";
            }
        }
    },

    methods: {
        // Format numerical values
        formatNumber(value) {
            return Number(value).toLocaleString("en-IE", {
                maximumFractionDigits: 2
            });
        },

        // Restrict progress bar width to 0-100%
        progressPercentage(value) {
            return Math.min(100, Math.max(0, Number(value) || 0));
        },

        // Medal styling for the top three participants
        rankClass(rank) {
            switch (rank) {
                case 1: return "text-warning";
                case 2: return "text-secondary";
                case 3: return "text-danger-emphasis";
                default: return "text-muted";
            }
        },

        // Participant progress status
        statusLabel(status) {
            switch (status) {
                case "NOT_STARTED": return "Not started";
                case "IN_PROGRESS": return "In progress";
                case "COMPLETED": return "Completed";
                case "EXPIRED": return "Expired";
                default: return status;
            }
        },

        // Participant status styling
        statusClass(status) {
            switch (status) {
                case "NOT_STARTED": return "bg-primary-subtle text-primary";
                case "IN_PROGRESS": return "bg-warning-subtle text-warning-emphasis";
                case "COMPLETED": return "bg-success-subtle text-success";
                case "EXPIRED": return "bg-secondary-subtle text-secondary";
                default: return "bg-secondary-subtle text-secondary";
            }
        }
    }
});