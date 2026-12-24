app.component("confirmation-modal", {
    template: `
        <Teleport to="body">
            <div class="modal"
                 ref="confirmationModal"
                 tabindex="-1"
                 :aria-labelledby="modalId + '-title'"
                 :aria-describedby="modalId + '-message'"
                 aria-hidden="true">

                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 rounded-3 shadow-lg">

                        <!-- Modal header -->
                        <div class="modal-header p-4">
                            <h5 class="modal-title fw-bold" :id="modalId + '-title'">{{ title }}</h5>
                            <button type="button"
                                    class="btn-close"
                                    aria-label="Close"
                                    :disabled="processing"
                                    @click="close">
                            </button>
                        </div>

                        <!-- Modal body -->
                        <div class="modal-body text-center p-4">
                            <div v-if="errorMessage" class="alert alert-danger text-start" role="alert">
                                {{ errorMessage }}
                            </div>

                            <div class="d-inline-flex align-items-center justify-content-center bg-danger-subtle text-danger rounded-circle p-4 mb-3">
                                <i :class="icon" class="fs-3"></i>
                            </div>

                            <h5 v-if="heading" class="fw-semibold">{{ heading }}</h5>
                            <p class="text-muted mb-0" :id="modalId + '-message'">{{ message }}</p>
                        </div>

                        <!-- Modal footer -->
                        <div class="modal-footer px-4 py-3">
                            <button type="button"
                                    ref="cancelButton"
                                    class="btn btn-outline-secondary"
                                    :disabled="processing"
                                    @click="close">
                                Cancel
                            </button>

                            <button type="button"
                                    class="btn btn-danger"
                                    :disabled="processing"
                                    @click="confirm">
                                <span v-if="processing" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                                <i v-else :class="icon" class="me-2"></i>
                                {{ processing ? processingLabel : confirmLabel }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Teleport>
    `,

    props: {
        modalId: {
            type: String,
            default: "confirmation-modal"
        },
        title: {
            type: String,
            default: "Confirm action"
        },
        heading: {
            type: String,
            default: ""
        },
        message: {
            type: String,
            default: "Are you sure you want to proceed?"
        },
        confirmLabel: {
            type: String,
            default: "Confirm"
        },
        processingLabel: {
            type: String,
            default: "Processing..."
        },
        icon: {
            type: String,
            default: "fa-solid fa-trash"
        },
        processing: {
            type: Boolean,
            default: false
        },
        errorMessage: {
            type: String,
            default: ""
        }
    },

    emits: ["confirm", "closed"],

    data() {
        return {
            modal: null,
            previousFocusedElement: null
        };
    },

    mounted() {
        this.modal = Vue.markRaw(
            new bootstrap.Modal(this.$refs.confirmationModal, {
                backdrop: "static",
                keyboard: false
            })
        );

        this.$refs.confirmationModal.addEventListener("shown.bs.modal", this.handleShown);
        this.$refs.confirmationModal.addEventListener("hidden.bs.modal", this.handleClosed);
    },

    beforeUnmount() {
        this.$refs.confirmationModal.removeEventListener("shown.bs.modal", this.handleShown);
        this.$refs.confirmationModal.removeEventListener("hidden.bs.modal", this.handleClosed);

        if (this.modal) {
            this.modal.hide();
            this.modal.dispose();
        }
    },

    methods: {
        open() {
            this.previousFocusedElement = document.activeElement;
            this.modal.show();
        },

        close() {
            if (this.processing) return;

            const activeElement = document.activeElement;

            if (this.$refs.confirmationModal.contains(activeElement)) {
                activeElement.blur();
            }

            this.modal.hide();
        },

        confirm() {
            if (this.processing) return;

            this.$emit("confirm");
        },

        handleShown() {
            this.$refs.cancelButton?.focus();
        },

        handleClosed() {
            if (this.previousFocusedElement?.isConnected) {
                this.previousFocusedElement.focus();
            }

            this.previousFocusedElement = null;
            this.$emit("closed");
        }
    }
});