app.component("login-page", {
    template: `
        <div class="auth-container min-vh-100 d-flex flex-column align-items-center justify-content-center">
            <!-- Application branding -->
            <div class="text-center mb-4">
                <h2 class="fw-bold">
                    <i class="fa-solid fa-heart-pulse text-success" aria-hidden="true"></i>
                    Health Tracker
                </h2>
            </div>

            <!-- Login card -->
            <div class="card auth-card w-100 shadow-sm">
                <div class="card-body p-4">
                    <h3 class="text-center fw-bold mb-2">Welcome back</h3>
                    <p class="text-center text-muted mb-4">Log in to continue your fitness journey.</p>

                    <!-- Error message -->
                    <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>

                    <form @submit.prevent="login" :aria-busy="loading">
                        <!-- Email address -->
                        <div class="mb-3">
                            <label for="loginEmail" class="form-label fw-medium">Email address</label>
                            <input id="loginEmail" type="email" class="form-control" v-model.trim="form.email" placeholder="Enter your email address" autocomplete="email" maxlength="255" :disabled="loading" required>
                        </div>

                        <!-- Password -->
                        <div class="mb-4">
                            <label for="loginPassword" class="form-label fw-medium">Password</label>
                            <div class="input-group">
                                <input id="loginPassword" :type="showPassword ? 'text' : 'password'" class="form-control" v-model="form.password" placeholder="Enter your password" autocomplete="current-password" maxlength="128" :disabled="loading" required>
                                <button type="button" class="btn btn-outline-secondary" :aria-label="showPassword ? 'Hide password' : 'Show password'" aria-controls="loginPassword" :disabled="loading" @click="showPassword = !showPassword">
                                    <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>

                        <!-- Submit button -->
                        <button type="submit" class="btn btn-success w-100 py-2 fw-semibold" :disabled="loading">
                            <span v-if="loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                            {{ loading ? "Logging in..." : "Login" }}
                        </button>
                    </form>

                    <!-- Registration navigation -->
                    <div class="text-center mt-4">
                        Don't have an account?
                        <button type="button" class="btn btn-link text-success text-decoration-none fw-semibold p-0" :disabled="loading" @click="$emit('navigate', 'register')">Register</button>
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