app.component("challenge-participants", {
    template: `
        <div>
            <!-- Participants heading -->
            <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <h6 class="fw-bold mb-0"><i class="fa-solid fa-users text-success me-2"></i> Participants</h6>
                <span class="badge rounded-pill bg-success-subtle text-success">{{ participants.length }} {{ participants.length === 1 ? 'participant' : 'participants' }}</span>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-4">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted small mt-3 mb-0">Loading participants...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                <p>{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="$emit('retry')"><i class="fa-solid fa-rotate-right me-2"></i> Try again</button>
            </div>

            <!-- Empty state -->
            <div v-else-if="participants.length === 0" class="bg-light rounded-3 text-center p-4">
                <i class="fa-solid fa-users text-muted fs-2 mb-3"></i>
                <h6 class="fw-semibold">No participants yet</h6>
                <p class="text-muted small mb-0">Community members who join this challenge will appear here.</p>
            </div>

            <!-- Participants list -->
            <div v-else class="list-group">
                <div v-for="participant in participants" :key="participant.userId" class="list-group-item p-3" :class="{'bg-success-subtle': participant.userId === currentUserId}">
                    <div class="d-flex align-items-center gap-3">
                        <div class="rounded-circle bg-light text-success p-3 flex-shrink-0">
                            <i class="fa-solid fa-user"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex flex-wrap align-items-center gap-2">
                                <h6 class="fw-semibold text-break mb-0">{{ participant.name || 'Participant #' + participant.userId }}</h6>
                                <span v-if="participant.userId === currentUserId" class="badge rounded-pill bg-success">You</span>
                            </div>
                            <small class="text-muted"><i class="fa-solid fa-calendar-days me-1"></i> Joined {{ formatDate(participant.joinedAt) }}</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,

    props: {
        participants: {type: Array, default: () => []},
        currentUserId: {type: Number, default: null},
        loading: {type: Boolean, default: false},
        errorMessage: {type: String, default: ""}
    },

    emits: ["retry"],

    methods: {
        // Format participant joining date
        formatDate(value) {
            if (!value) return "Unknown date";
            return new Date(value).toLocaleDateString("en-IE", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
        }
    }
});