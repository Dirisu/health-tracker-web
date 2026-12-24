app.component("register-page", {

    template: `
        <div class="auth-container">

            <div class="text-center mb-4">
                <h2 class="fw-bold">
                    <i class="fa-solid fa-heart-pulse text-success"></i>
                    Health Tracker
                </h2>
            </div>

            <div class="card auth-card shadow-sm">

                <div class="card-body p-4">

                    <h3 class="text-center fw-bold mb-2">
                        Create an account
                    </h3>

                    <p class="text-center text-muted mb-4">
                        Start your health and fitness journey.
                    </p>

                    <div v-if="errorMessage"
                         class="alert alert-danger">
                        {{ errorMessage }}
                    </div>

                    <div v-if="successMessage"
                         class="alert alert-success">
                        {{ successMessage }}
                    </div>

                    <form @submit.prevent="register">

                        <div class="mb-3">
                            <label for="name" class="form-label">
                                Full name
                            </label>

                            <input id="name"
                                   type="text"
                                   class="form-control"
                                   v-model.trim="form.name"
                                   placeholder="Enter your full name"
                                   autocomplete="name"
                                   maxlength="100"
                                   required>
                        </div>

                        <div class="mb-3">
                            <label for="email" class="form-label">
                                Email address
                            </label>

                            <input id="email"
                                   type="email"
                                   class="form-control"
                                   v-model.trim="form.email"
                                   placeholder="Enter your email address"
                                   autocomplete="email"
                                   maxlength="255"
                                   required>
                        </div>

                        <div class="mb-3">
                            <label for="password" class="form-label">
                                Password
                            </label>

                            <input id="password"
                                   type="password"
                                   class="form-control"
                                   v-model="form.password"
                                   placeholder="Enter your password"
                                   autocomplete="new-password"
                                   minlength="8"
                                   maxlength="128"
                                   required>

                            <div class="form-text">
                                Password must contain at least 8 characters.
                            </div>
                        </div>

                        <div class="mb-4">
                            <label for="confirmPassword" class="form-label">
                                Confirm password
                            </label>

                            <input id="confirmPassword"
                                   type="password"
                                   class="form-control"
                                   v-model="form.confirmPassword"
                                   placeholder="Confirm your password"
                                   autocomplete="new-password"
                                   required>
                        </div>

                        <button type="submit"
                                class="btn btn-success w-100"
                                :disabled="loading">

                            <span v-if="loading"
                                  class="spinner-border spinner-border-sm me-2">
                            </span>

                            {{ loading ? "Creating account..." : "Create account" }}

                        </button>

                    </form>

                    <div class="text-center mt-4">
                        Already have an account?

                        <a href="#login"
                           class="text-success text-decoration-none fw-semibold"
                           @click.prevent="$emit('navigate', 'login')">
                            Login
                        </a>
                    </div>

                </div>

            </div>

        </div>
    `,

    emits: ["navigate"],

    data() {
        return {
            form: {
                name: "",
                email: "",
                password: "",
                confirmPassword: ""
            },

            loading: false,
            errorMessage: "",
            successMessage: ""
        };
    },

    methods: {

        async register() {

            if (this.loading) {
                return;
            }

            this.errorMessage = "";
            this.successMessage = "";

            if (this.form.password !== this.form.confirmPassword) {
                this.errorMessage = "Passwords do not match.";
                return;
            }

            if (this.form.password.length < 8) {
                this.errorMessage = "Password must contain at least 8 characters.";
                return;
            }

            this.loading = true;

            try {

                await authService.register(
                    this.form.name,
                    this.form.email,
                    this.form.password
                );

                this.successMessage =
                    "Account created successfully. You can now log in.";

                this.resetForm();

            } catch (error) {

                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to create account. Please try again.";

            } finally {

                this.loading = false;

            }
        },

        resetForm() {
            this.form = {
                name: "",
                email: "",
                password: "",
                confirmPassword: ""
            };
        }

    }

});