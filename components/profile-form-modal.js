app.component("profile-form-modal", {
    template: `
        <Teleport to="body">
            <div class="modal fade" ref="profileModal" tabindex="-1" aria-labelledby="profile-modal-title" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 rounded-3 shadow-lg">
                        <!-- Modal header -->
                        <div class="modal-header">
                            <h5 class="modal-title fw-bold" id="profile-modal-title">Edit profile</h5>
                            <button type="button" class="btn-close" aria-label="Close" :disabled="processing" @click="close"></button>
                        </div>

                        <form novalidate @submit.prevent="submit">
                            <!-- Modal body -->
                            <div class="modal-body p-4">
                                <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>

                                <!-- Full name -->
                                <div class="mb-3">
                                    <label for="profile-name" class="form-label fw-medium">Full name</label>
                                    <input type="text" id="profile-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" maxlength="100" placeholder="Enter your full name" autocomplete="name" :disabled="processing" :aria-invalid="!!errors.name" aria-describedby="profile-name-error" @input="errors.name = ''" required>
                                    <div id="profile-name-error" class="invalid-feedback">{{ errors.name }}</div>
                                </div>

                                <!-- Email address -->
                                <div class="mb-3">
                                    <label for="profile-email" class="form-label fw-medium">Email address</label>
                                    <input type="email" id="profile-email" class="form-control" :class="{ 'is-invalid': errors.email }" v-model="form.email" maxlength="255" placeholder="Enter your email address" autocomplete="email" :disabled="processing" :aria-invalid="!!errors.email" aria-describedby="profile-email-error" @input="errors.email = ''" required>
                                    <div id="profile-email-error" class="invalid-feedback">{{ errors.email }}</div>
                                </div>
                            </div>

                            <!-- Modal footer -->
                            <div class="modal-footer">
                                <button type="button" class="btn btn-outline-secondary" :disabled="processing" @click="close">Cancel</button>
                                <button type="submit" class="btn btn-success" :disabled="processing || !hasChanges">
                                    <span v-if="processing" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                                    <i v-else class="fa-solid fa-check me-1"></i>
                                    {{ processing ? "Saving..." : "Save changes" }}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Teleport>
    `,

    props: {
        processing: {
            type: Boolean,
            default: false
        },
        errorMessage: {
            type: String,
            default: ""
        }
    },

    emits: ["submit", "closed"],

    data() {
        return {
            modal: Vue.shallowRef(null),
            previousFocusedElement: null,
            form: {
                name: "",
                email: ""
            },
            originalForm: {
                name: "",
                email: ""
            },
            errors: {
                name: "",
                email: ""
            }
        };
    },

    computed: {
        hasChanges() {
            return this.form.name.trim() !== this.originalForm.name ||
                this.form.email.trim() !== this.originalForm.email;
        }
    },

    mounted() {
        this.modal = new bootstrap.Modal(this.$refs.profileModal, {
            backdrop: "static",
            keyboard: false
        });

        this.$refs.profileModal.addEventListener("shown.bs.modal", this.handleShown);
        this.$refs.profileModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.profileModal.removeEventListener("shown.bs.modal", this.handleShown);
        this.$refs.profileModal.removeEventListener("hidden.bs.modal", this.handleClosed);
        this.modal?.hide();
        this.modal?.dispose();
        this.modal = null;
    },

    methods: {
        open(profile) {
            this.form = {
                name: profile.name,
                email: profile.email
            };

            this.originalForm = {
                name: profile.name.trim(),
                email: profile.email.trim()
            };

            this.resetErrors();
            this.previousFocusedElement = document.activeElement;
            this.modal.show();
        },
        close() {
            if (this.processing) {
                return;
            }

            if (this.$refs.profileModal.contains(document.activeElement)) {
                document.activeElement.blur();
            }

            this.modal.hide();
        },
        resetErrors() {
            this.errors = {
                name: "",
                email: ""
            };
        },
        validateForm() {
            this.resetErrors();

            const name = this.form.name.trim();
            const email = this.form.email.trim();
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!name) {
                this.errors.name = "Full name is required.";
            } else if (name.length > 100) {
                this.errors.name = "Full name must not exceed 100 characters.";
            }

            if (!email) {
                this.errors.email = "Email address is required.";
            } else if (email.length > 255) {
                this.errors.email = "Email address must not exceed 255 characters.";
            } else if (!emailPattern.test(email)) {
                this.errors.email = "Please enter a valid email address.";
            }

            return !this.errors.name && !this.errors.email;
        },
        submit() {
            if (this.processing || !this.hasChanges) {
                return;
            }

            if (!this.validateForm()) {
                this.$nextTick(() => {
                    this.$refs.profileModal.querySelector(".is-invalid")?.focus();
                });
                return;
            }

            this.$emit("submit", {
                name: this.form.name.trim(),
                email: this.form.email.trim()
            });
        },
        handleShown() {
            this.$refs.profileModal.querySelector("#profile-name")?.focus();
        },
        handleClosed() {
            this.resetErrors();

            if (this.previousFocusedElement?.isConnected) {
                this.previousFocusedElement.focus();
            }

            this.previousFocusedElement = null;
            this.$emit("closed");
        }
    }
});