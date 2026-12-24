app.component("challenge-form-modal", {
    template: `
        <Teleport to="body">
            <div class="modal" ref="challengeModal" tabindex="-1" aria-labelledby="challengeModalTitle" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered modal-lg">
                    <div class="modal-content border-0 rounded-3 shadow-lg">
                        <!-- Modal heading -->
                        <div class="modal-header p-4">
                            <div>
                                <h5 id="challengeModalTitle" class="modal-title fw-bold">{{ title }}</h5>
                                <p class="text-muted small mb-0">Create a fitness challenge for the community.</p>
                            </div>
                            <button type="button" class="btn-close" aria-label="Close" :disabled="saving" @click="close"></button>
                        </div>

                        <form @submit.prevent="submitForm">
                            <div class="modal-body p-4">
                                <!-- Error message -->
                                <div v-if="validationError || errorMessage" class="alert alert-danger" role="alert">{{ validationError || errorMessage }}</div>

                                <!-- Challenge title -->
                                <div class="mb-3">
                                    <label for="challengeTitle" class="form-label fw-medium">Challenge title</label>
                                    <input type="text" id="challengeTitle" class="form-control" v-model.trim="form.title" maxlength="150" placeholder="e.g. January Fitness Challenge" :disabled="saving" required>
                                </div>

                                <!-- Challenge description -->
                                <div class="mb-3">
                                    <label for="challengeDescription" class="form-label fw-medium">Description</label>
                                    <textarea id="challengeDescription" class="form-control" v-model.trim="form.description" rows="3" maxlength="500" placeholder="Describe the challenge and its objective..." :disabled="saving" required></textarea>
                                    <div class="form-text text-end">{{ form.description.length }}/500 characters</div>
                                </div>

                                <!-- Challenge type and target -->
                                <div class="row g-3 mb-3">
                                    <div class="col-12 col-md-6">
                                        <label for="challengeType" class="form-label fw-medium">Challenge type</label>
                                        <select id="challengeType" class="form-select" v-model="form.challengeType" :disabled="saving" required>
                                            <option value="CALORIES">Calories burned</option>
                                            <option value="DURATION">Activity duration</option>
                                            <option value="ACTIVITY_COUNT">Activity count</option>
                                        </select>
                                    </div>
                                    <div class="col-12 col-md-6">
                                        <label for="challengeTarget" class="form-label fw-medium">Target value</label>
                                        <div class="input-group">
                                            <input type="number" id="challengeTarget" class="form-control" v-model.number="form.targetValue" :min="minimumTarget" :step="targetStep" :placeholder="targetPlaceholder" :disabled="saving" required>
                                            <span class="input-group-text">{{ targetUnit }}</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="form-text mb-3">{{ targetDescription }}</div>

                                <!-- Challenge dates -->
                                <div class="row g-3 mb-3">
                                    <div class="col-12 col-md-6">
                                        <label for="challengeStartDate" class="form-label fw-medium">Start date</label>
                                        <input type="datetime-local" id="challengeStartDate" class="form-control" v-model="form.startDate" :min="minimumStartDate" :disabled="saving" required>
                                    </div>
                                    <div class="col-12 col-md-6">
                                        <label for="challengeEndDate" class="form-label fw-medium">End date</label>
                                        <input type="datetime-local" id="challengeEndDate" class="form-control" v-model="form.endDate" :min="form.startDate" :disabled="saving" required>
                                    </div>
                                </div>

                                <!-- Challenge information -->
                                <div class="alert alert-info small mb-0">
                                    <i class="fa-solid fa-circle-info me-2"></i>
                                    Challenges must start in the future. Community members can join and track their progress towards the challenge target.
                                </div>
                            </div>

                            <!-- Modal actions -->
                            <div class="modal-footer px-4 py-3">
                                <button type="button" class="btn btn-outline-secondary" :disabled="saving" @click="close">Cancel</button>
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
        title: { type: String, default: "Create challenge" },
        submitLabel: { type: String, default: "Create challenge" },
        saving: { type: Boolean, default: false },
        errorMessage: { type: String, default: "" }
    },

    emits: ["save", "closed"],

    data() {
        return {
            modal: Vue.shallowRef(null),
            previousFocusedElement: null,
            validationError: "",
            minimumStartDate: "",
            originalStartDate: null,
            originalEndDate: null,
            form: {
                title: "",
                description: "",
                challengeType: "CALORIES",
                targetValue: "",
                startDate: "",
                endDate: ""
            }
        };
    },

    computed: {
        // Target configuration
        targetUnit() {
            switch (this.form.challengeType) {
                case "CALORIES": return "kcal";
                case "DURATION": return "minutes";
                case "ACTIVITY_COUNT": return "activities";
                default: return "";
            }
        },
        targetPlaceholder() {
            switch (this.form.challengeType) {
                case "CALORIES": return "5000";
                case "DURATION": return "300";
                case "ACTIVITY_COUNT": return "20";
                default: return "";
            }
        },
        targetDescription() {
            switch (this.form.challengeType) {
                case "CALORIES": return "Total calories each participant must burn.";
                case "DURATION": return "Total activity minutes each participant must complete.";
                case "ACTIVITY_COUNT": return "Total number of activities each participant must complete.";
                default: return "";
            }
        },
        minimumTarget() {
            return this.form.challengeType === "DURATION" ? 0.01 : 1;
        },
        targetStep() {
            return this.form.challengeType === "DURATION" ? 0.01 : 1;
        }
    },

    mounted() {
        this.modal = new bootstrap.Modal(this.$refs.challengeModal, {
            backdrop: "static",
            keyboard: false
        });
        this.$refs.challengeModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.challengeModal.removeEventListener("hidden.bs.modal", this.handleClosed);
        if (this.modal) {
            this.modal.hide();
            this.modal.dispose();
            this.modal = null;
        }
    },

    methods: {
        // Open modal for creating or editing a challenge
        open(challenge = null) {
            this.previousFocusedElement = document.activeElement;
            this.resetForm();

            if (challenge) {
                this.originalStartDate = challenge.startDate;
                this.originalEndDate = challenge.endDate;
                this.form = {
                    title: challenge.title,
                    description: challenge.description,
                    challengeType: challenge.challengeType,
                    targetValue: challenge.targetValue,
                    startDate: this.toLocalDateTime(challenge.startDate),
                    endDate: this.toLocalDateTime(challenge.endDate)
                };
            }
            this.modal.show();
        },

        // Close modal
        close() {
            if (this.saving) return;
            const activeElement = document.activeElement;
            if (this.$refs.challengeModal.contains(activeElement)) {
                activeElement.blur();
            }
            this.modal.hide();
        },

        // Reset modal after closing
        handleClosed() {
            this.resetForm();
            if (this.previousFocusedElement?.isConnected) {
                this.previousFocusedElement.focus();
            }
            this.previousFocusedElement = null;
            this.$emit("closed");
        },

        // Initialise form with future challenge dates
        resetForm() {
            this.validationError = "";
            this.originalStartDate = null;
            this.originalEndDate = null;

            const minimumDate = new Date();
            minimumDate.setSeconds(0, 0);
            minimumDate.setMinutes(minimumDate.getMinutes() + 1);
            this.minimumStartDate = this.toLocalDateTime(minimumDate);

            const startDate = new Date(minimumDate);
            startDate.setDate(startDate.getDate() + 1);

            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 7);

            this.form = {
                title: "",
                description: "",
                challengeType: "CALORIES",
                targetValue: "",
                startDate: this.toLocalDateTime(startDate),
                endDate: this.toLocalDateTime(endDate)
            };
        },

        // Convert ISO timestamp to local datetime input format
        toLocalDateTime(value) {
            const date = new Date(value);
            const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
            return localDate.toISOString().slice(0, 16);
        },

        // Preserve original timestamps when unchanged
        resolveDate(value, originalValue) {
            if (originalValue && value === this.toLocalDateTime(originalValue)) {
                return originalValue;
            }
            return new Date(value).toISOString();
        },

        // Validate and submit challenge
        submitForm() {
            if (this.saving) return;
            this.validationError = "";

            const title = this.form.title.trim();
            const description = this.form.description.trim();
            const challengeType = this.form.challengeType;
            const targetValue = Number(this.form.targetValue);
            const startDate = new Date(this.form.startDate);
            const endDate = new Date(this.form.endDate);

            if (!title || title.length > 150) {
                this.validationError = "Enter a valid challenge title.";
                return;
            }
            if (!description || description.length > 500) {
                this.validationError = "Enter a valid challenge description.";
                return;
            }
            if (!["CALORIES", "DURATION", "ACTIVITY_COUNT"].includes(challengeType)) {
                this.validationError = "Select a valid challenge type.";
                return;
            }
            if (!Number.isFinite(targetValue) || targetValue <= 0) {
                this.validationError = "Target value must be greater than zero.";
                return;
            }
            if (challengeType !== "DURATION" && !Number.isInteger(targetValue)) {
                this.validationError = "Enter a whole number for the selected challenge type.";
                return;
            }
            if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
                this.validationError = "Enter valid start and end dates.";
                return;
            }

            const startValue = this.resolveDate(this.form.startDate, this.originalStartDate);
            const endValue = this.resolveDate(this.form.endDate, this.originalEndDate);

            if (new Date(startValue) <= new Date()) {
                this.validationError = "The challenge must start in the future.";
                return;
            }
            if (new Date(endValue) <= new Date(startValue)) {
                this.validationError = "End date must be after the start date.";
                return;
            }

            this.$emit("save", {
                title,
                description,
                challengeType,
                targetValue,
                startDate: startValue,
                endDate: endValue
            });
        }
    }
});