app.component("login-page", {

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
                        Welcome back
                    </h3>

                    <p class="text-center text-muted mb-4">
                        Log in to continue your fitness journey.
                    </p>

                    <div v-if="errorMessage"
                         class="alert alert-danger"
                         role="alert">
                        {{ errorMessage }}
                    </div>

                    <form @submit.prevent="login">

                        <div class="mb-3">

                            <label for="loginEmail" class="form-label">
                                Email address
                            </label>

                            <input id="loginEmail"
                                   type="email"
                                   class="form-control"
                                   v-model.trim="form.email"
                                   placeholder="Enter your email address"
                                   autocomplete="email"
                                   maxlength="255"
                                   required>

                        </div>

                        <div class="mb-4">

                            <label for="loginPassword" class="form-label">
                                Password
                            </label>

                            <div class="input-group">

                                <input id="loginPassword"
                                       :type="showPassword ? 'text' : 'password'"
                                       class="form-control"
                                       v-model="form.password"
                                       placeholder="Enter your password"
                                       autocomplete="current-password"
                                       maxlength="128"
                                       required>

                                <button type="button"
                                        class="btn btn-outline-secondary"
                                        :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                        @click="showPassword = !showPassword">

                                    <i :class="showPassword
                                        ? 'fa-solid fa-eye-slash'
                                        : 'fa-solid fa-eye'">
                                    </i>

                                </button>

                            </div>

                        </div>

                        <button type="submit"
                                class="btn btn-success w-100"
                                :disabled="loading">

                            <span v-if="loading"
                                  class="spinner-border spinner-border-sm me-2">
                            </span>

                            {{ loading ? "Logging in..." : "Login" }}

                        </button>

                    </form>

                    <div class="text-center mt-4">

                        Don't have an account?

                        <a href="#register"
                           class="text-success text-decoration-none fw-semibold"
                           @click.prevent="$emit('navigate', 'register')">
                            Register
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
                email: "",
                password: ""
            },

            showPassword: false,
            loading: false,
            errorMessage: ""
        };
    },

    methods: {

        async login() {

            if (this.loading) {
                return;
            }

            this.errorMessage = "";
            this.loading = true;

            try {

                await authState.login(
                    this.form.email,
                    this.form.password
                );

                this.form.password = "";

                this.$emit("navigate", "dashboard");

            } catch (error) {

                this.errorMessage =
                    error.response?.data?.message ||
                    "Unable to log in. Please try again.";

            } finally {

                this.loading = false;

            }
        }

    }

});