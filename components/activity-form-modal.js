app.component("activity-form-modal", {
    template: `
        <Teleport to="body">
            <div class="modal"
                 ref="activityModal"
                 tabindex="-1"
                 aria-labelledby="activityModalTitle"
                 aria-hidden="true">

                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 rounded-3 shadow-lg">

                        <!-- Modal header -->
                        <div class="modal-header p-4">
                            <div>
                                <h5 class="modal-title fw-bold" id="activityModalTitle">{{ title }}</h5>
                                <p class="text-muted small mb-0 mt-1">Enter your activity details.</p>
                            </div>
                            <button type="button"
                                    class="btn-close"
                                    aria-label="Close"
                                    :disabled="saving"
                                    @click="close">
                            </button>
                        </div>

                        <!-- Activity form -->
                        <form @submit.prevent="submitForm">
                            <div class="modal-body p-4">

                                <!-- Error message -->
                                <div v-if="errorMessage || validationError" class="alert alert-danger" role="alert">
                                    {{ validationError || errorMessage }}
                                </div>

                                <!-- Activity description -->
                                <div class="mb-3">
                                    <label for="activityDescription" class="form-label fw-medium">Activity description *</label>
                                    <input type="text"
                                           id="activityDescription"
                                           class="form-control"
                                           placeholder="e.g. Morning Run"
                                           v-model.trim="form.description"
                                           maxlength="100"
                                           :disabled="saving"
                                           required>
                                </div>

                                <div class="row g-3 mb-3">

                                    <!-- Duration -->
                                    <div class="col-12 col-sm-6">
                                        <label for="activityDuration" class="form-label fw-medium">Duration (minutes) *</label>
                                        <input type="number"
                                               id="activityDuration"
                                               class="form-control"
                                               placeholder="30"
                                               v-model.number="form.duration"
                                               min="0.01"
                                               step="0.01"
                                               :disabled="saving"
                                               required>
                                    </div>

                                    <!-- Calories -->
                                    <div class="col-12 col-sm-6">
                                        <label for="activityCalories" class="form-label fw-medium">Calories burned *</label>
                                        <input type="number"
                                               id="activityCalories"
                                               class="form-control"
                                               placeholder="250"
                                               v-model.number="form.calories"
                                               min="0"
                                               max="2147483647"
                                               step="1"
                                               :disabled="saving"
                                               required>
                                    </div>
                                </div>

                                <!-- Activity date and time -->
                                <div class="mb-3">
                                    <label for="activityStarted" class="form-label fw-medium">Activity date and time *</label>
                                    <input type="datetime-local"
                                           id="activityStarted"
                                           class="form-control"
                                           v-model="form.started"
                                           :disabled="saving"
                                           required>
                                </div>

                                <p class="text-muted small mb-0">* Required fields</p>
                            </div>

                            <!-- Modal footer -->
                            <div class="modal-footer px-4 py-3">
                                <button type="button"
                                        class="btn btn-outline-secondary"
                                        :disabled="saving"
                                        @click="close">
                                    Cancel
                                </button>

                                <button type="submit" class="btn btn-success" :disabled="saving">
                                    <span v-if="saving" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                    <i v-else class="fa-solid fa-check me-2"></i>
                                    {{ saving ? 'Saving...' : submitLabel }}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Teleport>
    `,

    props: {
        title: {
            type: String,
            default: "Add activity"
        },
        submitLabel: {
            type: String,
            default: "Save activity"
        },
        saving: {
            type: Boolean,
            default: false
        },
        errorMessage: {
            type: String,
            default: ""
        }
    },

    emits: ["save", "closed"],

    data() {
        return {
            modal: null,
            validationError: "",
            originalStarted: null,
            form: {
                description: "",
                duration: "",
                calories: "",
                started: ""
            }
        };
    },

    mounted() {
        this.modal = Vue.markRaw(
            new bootstrap.Modal(this.$refs.activityModal, {
                backdrop: "static",
                keyboard: false
            })
        );

        this.$refs.activityModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.activityModal.removeEventListener("hidden.bs.modal", this.handleClosed);

        if (this.modal) {
            this.modal.hide();
            this.modal.dispose();
        }
    },

    methods: {
        open(activity = null) {
            this.resetForm();

            if (activity) {
                this.originalStarted = activity.started;

                this.form = {
                    description: activity.description,
                    duration: activity.duration,
                    calories: activity.calories,
                    started: this.toLocalDateTime(activity.started)
                };
            }

            this.modal.show();
        },

        close() {
            if (this.saving) return;
            const activeElement = document.activeElement;
            if (this.$refs.activityModal.contains(activeElement)) {
                activeElement.blur();
            }
            this.modal.hide();
        },

        handleClosed() {
            this.resetForm();
            this.$emit("closed");
        },

        resetForm() {
            this.validationError = "";
            this.originalStarted = null;

            this.form = {
                description: "",
                duration: "",
                calories: "",
                started: this.toLocalDateTime(new Date())
            };
        },

        toLocalDateTime(value) {
            const date = new Date(value);
            const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

            return localDate.toISOString().slice(0, 16);
        },

        submitForm() {
            if (this.saving) return;

            this.validationError = "";

            const description = this.form.description.trim();
            const duration = Number(this.form.duration);
            const calories = Number(this.form.calories);
            const started = new Date(this.form.started);

            if (!description || description.length > 100) {
                this.validationError = "Enter a valid activity description.";
                return;
            }

            if (!Number.isFinite(duration) || duration <= 0) {
                this.validationError = "Duration must be greater than zero.";
                return;
            }

            if (this.form.calories === "" ||
                !Number.isInteger(calories) ||
                calories < 0 ||
                calories > 2147483647) {
                this.validationError = "Enter a valid non-negative calorie value.";
                return;
            }

            if (Number.isNaN(started.getTime())) {
                this.validationError = "Enter a valid activity date and time.";
                return;
            }

            const startedValue =
                this.originalStarted &&
                this.form.started === this.toLocalDateTime(this.originalStarted)
                    ? this.originalStarted
                    : started.toISOString();

            const activity = {
                description,
                duration,
                calories,
                started: startedValue
            };

            this.$emit("save", activity);
        }
    }
});