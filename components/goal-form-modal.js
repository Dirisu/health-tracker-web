app.component("goal-form-modal", {
    template: `
        <Teleport to="body">
            <div class="modal"
                 ref="goalModal"
                 tabindex="-1"
                 aria-labelledby="goalModalTitle"
                 aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 rounded-3 shadow-lg">
                        <!-- Modal header -->
                        <div class="modal-header p-4">
                            <div>
                                <h5 class="modal-title fw-bold" id="goalModalTitle">{{ title }}</h5>
                                <p class="text-muted small mb-0 mt-1">Set your fitness target.</p>
                            </div>
                            <button type="button"
                                    class="btn-close"
                                    aria-label="Close"
                                    :disabled="saving"
                                    @click="close">
                            </button>
                        </div>

                        <!-- Goal form -->
                        <form @submit.prevent="submitForm">
                            <div class="modal-body p-4">
                                <!-- Error message -->
                                <div v-if="errorMessage || validationError" class="alert alert-danger" role="alert">
                                    {{ validationError || errorMessage }}
                                </div>

                                <!-- Goal title -->
                                <div class="mb-3">
                                    <label for="goalTitle" class="form-label fw-medium">Goal title *</label>
                                    <input type="text"
                                           id="goalTitle"
                                           class="form-control"
                                           placeholder="e.g. Burn 3000 calories"
                                           v-model.trim="form.title"
                                           maxlength="150"
                                           :disabled="saving"
                                           required>
                                </div>

                                <!-- Goal type -->
                                <div class="mb-3">
                                    <label for="goalType" class="form-label fw-medium">Goal type *</label>
                                    <select id="goalType"
                                            class="form-select"
                                            v-model="form.goalType"
                                            :disabled="saving"
                                            required>
                                        <option value="CALORIES">Calories burned</option>
                                        <option value="DURATION">Exercise duration</option>
                                        <option value="ACTIVITY_COUNT">Activity count</option>
                                    </select>
                                </div>

                                <!-- Target value -->
                                <div class="mb-3">
                                    <label for="goalTargetValue" class="form-label fw-medium">
                                        Target value ({{ targetUnit }}) *
                                    </label>
                                    <input type="number"
                                           id="goalTargetValue"
                                           class="form-control"
                                           :placeholder="targetPlaceholder"
                                           v-model.number="form.targetValue"
                                           :min="minimumTarget"
                                           :step="targetStep"
                                           :disabled="saving"
                                           required>
                                    <div class="form-text">{{ targetDescription }}</div>
                                </div>

                                <!-- Goal dates -->
                                <div class="row g-3 mb-3">
                                    <div class="col-12 col-sm-6">
                                        <label for="goalStartDate" class="form-label fw-medium">Start date and time *</label>
                                        <input type="datetime-local"
                                               id="goalStartDate"
                                               class="form-control"
                                               v-model="form.startDate"
                                               :disabled="saving"
                                               required>
                                    </div>
                                    <div class="col-12 col-sm-6">
                                        <label for="goalEndDate" class="form-label fw-medium">End date and time *</label>
                                        <input type="datetime-local"
                                               id="goalEndDate"
                                               class="form-control"
                                               v-model="form.endDate"
                                               :min="form.startDate"
                                               :disabled="saving"
                                               required>
                                    </div>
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
            default: "Add goal"
        },
        submitLabel: {
            type: String,
            default: "Save goal"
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
            previousFocusedElement: null,
            validationError: "",
            originalStartDate: null,
            originalEndDate: null,
            form: {
                title: "",
                goalType: "CALORIES",
                targetValue: "",
                startDate: "",
                endDate: ""
            }
        };
    },

    computed: {
        targetUnit() {
            switch (this.form.goalType) {
                case "CALORIES":
                    return "kcal";
                case "DURATION":
                    return "minutes";
                case "ACTIVITY_COUNT":
                    return "activities";
                default:
                    return "";
            }
        },

        targetPlaceholder() {
            switch (this.form.goalType) {
                case "CALORIES":
                    return "2000";
                case "DURATION":
                    return "300";
                case "ACTIVITY_COUNT":
                    return "10";
                default:
                    return "";
            }
        },

        targetDescription() {
            switch (this.form.goalType) {
                case "CALORIES":
                    return "Enter the total calories you want to burn.";
                case "DURATION":
                    return "Enter your total exercise duration in minutes.";
                case "ACTIVITY_COUNT":
                    return "Enter the number of activities you want to complete.";
                default:
                    return "";
            }
        },

        minimumTarget() {
            return this.form.goalType === "DURATION" ? 0.01 : 1;
        },

        targetStep() {
            return this.form.goalType === "DURATION" ? 0.01 : 1;
        }
    },

    mounted() {
        this.modal = Vue.markRaw(
            new bootstrap.Modal(this.$refs.goalModal, {
                backdrop: "static",
                keyboard: false
            })
        );

        this.$refs.goalModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.goalModal.removeEventListener("hidden.bs.modal", this.handleClosed);

        if (this.modal) {
            this.modal.hide();
            this.modal.dispose();
        }
    },

    methods: {
        // Open the form for creation or editing
        open(goal = null) {
            this.previousFocusedElement = document.activeElement;
            this.resetForm();

            if (goal) {
                this.originalStartDate = goal.startDate;
                this.originalEndDate = goal.endDate;

                this.form = {
                    title: goal.title,
                    goalType: goal.goalType,
                    targetValue: goal.targetValue,
                    startDate: this.toLocalDateTime(goal.startDate),
                    endDate: this.toLocalDateTime(goal.endDate)
                };
            }

            this.modal.show();
        },

        // Close the modal safely
        close() {
            if (this.saving) return;

            const activeElement = document.activeElement;

            if (this.$refs.goalModal.contains(activeElement)) {
                activeElement.blur();
            }

            this.modal.hide();
        },

        // Reset state and restore focus
        handleClosed() {
            this.resetForm();

            if (this.previousFocusedElement?.isConnected) {
                this.previousFocusedElement.focus();
            }

            this.previousFocusedElement = null;
            this.$emit("closed");
        },

        // Reset form with default dates
        resetForm() {
            this.validationError = "";
            this.originalStartDate = null;
            this.originalEndDate = null;

            const startDate = new Date();
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 7);

            this.form = {
                title: "",
                goalType: "CALORIES",
                targetValue: "",
                startDate: this.toLocalDateTime(startDate),
                endDate: this.toLocalDateTime(endDate)
            };
        },

        // Convert UTC date to local input format
        toLocalDateTime(value) {
            const date = new Date(value);
            const localDate = new Date(
                date.getTime() - date.getTimezoneOffset() * 60000
            );

            return localDate.toISOString().slice(0, 16);
        },

        // Preserve the original timestamp if unchanged
        resolveDate(value, originalValue) {
            if (originalValue && value === this.toLocalDateTime(originalValue)) {
                return originalValue;
            }

            return new Date(value).toISOString();
        },

        // Validate and submit the goal
        submitForm() {
            if (this.saving) return;

            this.validationError = "";

            const title = this.form.title.trim();
            const goalType = this.form.goalType;
            const targetValue = Number(this.form.targetValue);
            const startDate = new Date(this.form.startDate);
            const endDate = new Date(this.form.endDate);

            if (!title || title.length > 150) {
                this.validationError = "Enter a valid goal title.";
                return;
            }

            if (!["CALORIES", "DURATION", "ACTIVITY_COUNT"].includes(goalType)) {
                this.validationError = "Select a valid goal type.";
                return;
            }

            if (!Number.isFinite(targetValue) || targetValue <= 0) {
                this.validationError = "Target value must be greater than zero.";
                return;
            }

            if (goalType !== "DURATION" && !Number.isInteger(targetValue)) {
                this.validationError = "Enter a whole number for the selected goal type.";
                return;
            }

            if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
                this.validationError = "Enter valid start and end dates.";
                return;
            }

            const startValue = this.resolveDate(this.form.startDate, this.originalStartDate);
            const endValue = this.resolveDate(this.form.endDate, this.originalEndDate);

            if (new Date(endValue) <= new Date(startValue)) {
                this.validationError = "End date must be after the start date.";
                return;
            }

            const goal = {
                title,
                goalType,
                targetValue,
                startDate: startValue,
                endDate: endValue
            };

            this.$emit("save", goal);
        }
    }
});