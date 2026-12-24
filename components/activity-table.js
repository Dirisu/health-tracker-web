app.component("activity-table", {
    template: `
        <div class="activity-table-container">

            <!-- Empty state -->
            <div v-if="activities.length === 0" class="text-center py-5">
                <div class="activity-empty-icon mx-auto">
                    <i class="fa-solid fa-person-running"></i>
                </div>
                <h6 class="fw-semibold">No activities yet</h6>
                <p class="text-muted small mb-0">Your recorded fitness activities will appear here.</p>
            </div>

            <!-- Activity history -->
            <div v-else>

                <!-- Desktop and tablet table -->
                <div class="table-responsive d-none d-md-block">
                    <table class="table activity-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th scope="col">Activity</th>
                                <th scope="col">Duration</th>
                                <th scope="col">Calories</th>
                                <th scope="col">Date</th>
                                <th scope="col" class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="activity in activities" :key="activity.id">
                                <td>
                                    <div class="d-flex align-items-center gap-3">
                                        <div class="activity-type-icon">
                                            <i class="fa-solid fa-person-running"></i>
                                        </div>
                                        <span class="fw-semibold text-wrap text-break">{{ activity.description }}</span>
                                    </div>
                                </td>
                                <td>{{ formatNumber(activity.duration) }} min</td>
                                <td>{{ formatNumber(activity.calories) }} kcal</td>
                                <td>
                                    <div>{{ formatDate(activity.started) }}</div>
                                    <small class="text-muted">{{ formatTime(activity.started) }}</small>
                                </td>
                                <td>
                                    <div class="d-flex justify-content-end gap-2">
                                        <button type="button"
                                                class="btn btn-outline-success btn-sm"
                                                title="Edit activity"
                                                :aria-label="'Edit ' + activity.description"
                                                @click="$emit('edit', activity)">
                                            <i class="fa-solid fa-pen-to-square"></i>
                                        </button>
                                        <button type="button"
                                                class="btn btn-outline-danger btn-sm"
                                                title="Delete activity"
                                                :aria-label="'Delete ' + activity.description"
                                                @click="$emit('delete', activity)">
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Mobile activity cards -->
                <div class="d-md-none">
                    <div v-for="activity in activities" :key="activity.id" class="card border rounded-3 mb-3">
                        <div class="card-body p-3">

                            <!-- Activity description and actions -->
                            <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
                                <div class="d-flex align-items-center gap-3">
                                    <div class="activity-type-icon">
                                        <i class="fa-solid fa-person-running"></i>
                                    </div>
                                    <h6 class="fw-semibold text-break mb-0">{{ activity.description }}</h6>
                                </div>
                                <div class="d-flex gap-2 flex-shrink-0">
                                    <button type="button"
                                            class="btn btn-outline-success btn-sm"
                                            title="Edit activity"
                                            :aria-label="'Edit ' + activity.description"
                                            @click="$emit('edit', activity)">
                                        <i class="fa-solid fa-pen-to-square"></i>
                                    </button>
                                    <button type="button"
                                            class="btn btn-outline-danger btn-sm"
                                            title="Delete activity"
                                            :aria-label="'Delete ' + activity.description"
                                            @click="$emit('delete', activity)">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>

                            <!-- Activity statistics -->
                            <div class="row g-2 mb-3">
                                <div class="col-6">
                                    <div class="bg-light rounded-3 p-2 h-100">
                                        <div class="text-muted small mb-1">
                                            <i class="fa-solid fa-clock text-primary me-1"></i>
                                            Duration
                                        </div>
                                        <div class="fw-semibold text-break">{{ formatNumber(activity.duration) }} min</div>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <div class="bg-light rounded-3 p-2 h-100">
                                        <div class="text-muted small mb-1">
                                            <i class="fa-solid fa-fire text-warning me-1"></i>
                                            Calories
                                        </div>
                                        <div class="fw-semibold text-break">{{ formatNumber(activity.calories) }} kcal</div>
                                    </div>
                                </div>
                            </div>

                            <!-- Activity date and time -->
                            <div class="d-flex flex-wrap align-items-center gap-2 text-muted small">
                                <i class="fa-solid fa-calendar-days"></i>
                                <span>{{ formatDate(activity.started) }}</span>
                                <span>&middot;</span>
                                <span>{{ formatTime(activity.started) }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Activity count -->
                <div class="border-top pt-3 text-muted small">
                    Showing {{ activities.length }} of {{ totalCount }} {{ totalCount === 1 ? 'activity' : 'activities' }}
                </div>
            </div>
        </div>
    `,

    props: {
        activities: {
            type: Array,
            required: true
        },
        totalCount: {
            type: Number,
            required: true
        }
    },

    emits: ["edit", "delete"],

    methods: {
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
        },

        formatTime(value) {
            return new Date(value).toLocaleTimeString("en-IE", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false
            });
        }
    }
});