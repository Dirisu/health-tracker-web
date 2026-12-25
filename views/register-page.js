app.component("register-page", {
    template: `
        <div class="auth-container min-vh-100 d-flex flex-column align-items-center justify-content-center">
            <!-- Application branding -->
            <div class="text-center mb-4">
                <h2 class="fw-bold">
                    <i class="fa-solid fa-heart-pulse text-success" aria-hidden="true"></i>
                    Health Tracker
                </h2>
            </div>

            <!-- Registration card -->
            <div class="card auth-card w-100 shadow-sm">
                <div class="card-body p-4">
                    <h3 class="text-center fw-bold mb-2">Create an account</h3>
                    <p class="text-center text-muted mb-4">Start your health and fitness journey.</p>

                    <!-- Feedback messages -->
                    <div v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</div>
                    <div v-if="successMessage" class="alert alert-success" role="status">{{ successMessage }}</div>

                    <form @submit.prevent="register" :aria-busy="loading">
                        <!-- Full name -->
                        <div class="mb-3">
                            <label for="name" class="form-label fw-medium">Full name</label>
                            <input id="name" type="text" class="form-control" v-model.trim="form.name" placeholder="Enter your full name" autocomplete="name" maxlength="100" :disabled="loading" required>
                        </div>

                        <!-- Email address -->
                        <div class="mb-3">
                            <label for="email" class="form-label fw-medium">Email address</label>
                            <input id="email" type="email" class="form-control" v-model.trim="form.email" placeholder="Enter your email address" autocomplete="email" maxlength="255" :disabled="loading" required>
                        </div>

                        <!-- Password -->
                        <div class="mb-3">
                            <label for="password" class="form-label fw-medium">Password</label>
                            <div class="input-group">
                                <input id="password" :type="showPassword ? 'text' : 'password'" class="form-control" v-model="form.password" placeholder="Enter your password" autocomplete="new-password" minlength="8" maxlength="128" aria-describedby="passwordHelp" :disabled="loading" required>
                                <button type="button" class="btn btn-outline-secondary" :aria-label="showPassword ? 'Hide password' : 'Show password'" aria-controls="password" :disabled="loading" @click="showPassword = !showPassword">
                                    <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" aria-hidden="true"></i>
                                </button>
                            </div>
                            <div id="passwordHelp" class="form-text">Password must contain at least 8 characters.</div>
                        </div>

                        <!-- Confirm password -->
                        <div class="mb-4">
                            <label for="confirmPassword" class="form-label fw-medium">Confirm password</label>
                            <div class="input-group">
                                <input id="confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" class="form-control" v-model="form.confirmPassword" placeholder="Confirm your password" autocomplete="new-password" maxlength="128" :disabled="loading" required>
                                <button type="button" class="btn btn-outline-secondary" :aria-label="showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'" aria-controls="confirmPassword" :disabled="loading" @click="showConfirmPassword = !showConfirmPassword">
                                    <i :class="showConfirmPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'" aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>

                        <!-- Submit button -->
                        <button type="submit" class="btn btn-success w-100 py-2 fw-semibold" :disabled="loading">
                            <span v-if="loading" class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                            {{ loading ? "Creating account..." : "Create account" }}
                        </button>
                    </form>

                    <!-- Login navigation -->
                    <div class="text-center mt-4">
                        Already have an account?
                        <button type="button" class="btn btn-link text-success text-decoration-none fw-semibold p-0" :disabled="loading" @click="$emit('navigate', 'login')">Login</button>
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
            showPassword: false,
            showConfirmPassword: false,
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
            this.showPassword = false;
            this.showConfirmPassword = false;
        }
    }
});