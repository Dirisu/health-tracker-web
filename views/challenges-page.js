
app.component("challenges-page", {
    template: `
        <div class="challenges-page">
            <!-- Page heading -->
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <div class="dashboard-heading">
                    <h2 class="fw-bold">Community Challenges</h2>
                    <p class="text-muted mb-0">Challenge yourself, compete with others and achieve your fitness targets.</p>
                </div>
                <button type="button" ref="createChallengeButton" class="btn btn-success" :disabled="isProcessing || !!errorMessage" @click="openCreateChallenge"><i class="fa-solid fa-plus me-2"></i> Create challenge</button>
            </div>

            <!-- Success message -->
            <div v-if="successMessage" class="alert alert-success alert-dismissible" role="alert">
                <i class="fa-solid fa-circle-check me-2"></i> {{ successMessage }}
                <button type="button" class="btn-close" aria-label="Close" @click="successMessage = ''"></button>
            </div>

            <!-- Participation error message -->
            <div v-if="participationError" class="alert alert-danger alert-dismissible" role="alert">
                <i class="fa-solid fa-circle-exclamation me-2"></i> {{ participationError }}
                <button type="button" class="btn-close" aria-label="Close" @click="participationError = ''"></button>
            </div>

            <!-- Loading state -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-success" role="status"></div>
                <p class="text-muted mt-3">Loading challenges...</p>
            </div>

            <!-- Error state -->
            <div v-else-if="errorMessage" class="alert alert-danger" role="alert">
                <p>{{ errorMessage }}</p>
                <button type="button" class="btn btn-outline-danger btn-sm" @click="loadChallenges"><i class="fa-solid fa-rotate-right me-2"></i> Try again</button>
            </div>

            <!-- Challenges content -->
            <div v-else>
                <!-- Summary cards -->
                <div class="row g-3">
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Total challenges" :value="totalChallenges" description="Community challenges" icon="fa-solid fa-trophy" color="green"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Joined challenges" :value="totalJoinedChallenges" description="Your participation" icon="fa-solid fa-users" color="blue"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="Active challenges" :value="activeChallenges" description="Currently running" icon="fa-solid fa-chart-line" color="green"></stat-card>
                    </div>
                    <div class="col-12 col-sm-6 col-xl-3">
                        <stat-card label="My challenges" :value="myChallenges" description="Challenges you created" icon="fa-solid fa-flag" color="orange"></stat-card>
                    </div>
                </div>

                <!-- Challenges overview -->
                <div class="dashboard-panel mt-4">
                    <div class="dashboard-panel-header">
                        <div>
                            <h5 class="dashboard-panel-title">Community fitness challenges</h5>
                            <p class="dashboard-panel-description">Discover challenges and track your participation.</p>
                        </div>
                    </div>

                    <!-- Challenge tabs -->
                    <ul class="nav nav-pills flex-wrap gap-2 border-bottom pb-3 mb-4">
                        <li class="nav-item">
                            <button type="button" class="btn btn-sm" :class="activeTab === 'all' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'all'" @click="activeTab = 'all'"><i class="fa-solid fa-trophy me-1"></i> All Challenges ({{ totalChallenges }})</button>
                        </li>
                        <li class="nav-item">
                            <button type="button" class="btn btn-sm" :class="activeTab === 'joined' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'joined'" @click="activeTab = 'joined'"><i class="fa-solid fa-users me-1"></i> Joined Challenges ({{ totalJoinedChallenges }})</button>
                        </li>
                        <li class="nav-item">
                            <button type="button" class="btn btn-sm" :class="activeTab === 'created' ? 'btn-success' : 'btn-light'" :aria-pressed="activeTab === 'created'" @click="activeTab = 'created'"><i class="fa-solid fa-flag me-1"></i> My Challenges ({{ myChallenges }})</button>
                        </li>
                    </ul>

                    <!-- Search, filter and sort toolbar -->
                    <div class="row g-3 align-items-end mb-4">
                        <div class="col-12 col-xl-4">
                            <label for="challengeSearch" class="form-label small fw-medium">Search challenges</label>
                            <div class="input-group">
                                <span class="input-group-text bg-white"><i class="fa-solid fa-magnifying-glass text-muted"></i></span>
                                <input type="search" id="challengeSearch" class="form-control" placeholder="Search challenges..." v-model="searchQuery">
                            </div>
                        </div>
                        <div class="col-6 col-xl-2">
                            <label for="challengeStatus" class="form-label small fw-medium">Status</label>
                            <select id="challengeStatus" class="form-select" v-model="statusFilter">
                                <option value="all">All statuses</option>
                                <option value="Upcoming">Upcoming</option>
                                <option value="Active">Active</option>
                                <option value="Ended">Ended</option>
                            </select>
                        </div>
                        <div class="col-6 col-xl-2">
                            <label for="challengeTypeFilter" class="form-label small fw-medium">Challenge type</label>
                            <select id="challengeTypeFilter" class="form-select" v-model="typeFilter">
                                <option value="all">All types</option>
                                <option value="CALORIES">Calories</option>
                                <option value="DURATION">Duration</option>
                                <option value="ACTIVITY_COUNT">Activity count</option>
                            </select>
                        </div>
                        <div class="col-8 col-xl-2">
                            <label for="challengeSort" class="form-label small fw-medium">Sort by</label>
                            <select id="challengeSort" class="form-select" v-model="sortBy">
                                <option value="newest">Newest start date</option>
                                <option value="oldest">Oldest start date</option>
                                <option value="end-date">Earliest end date</option>
                                <option value="title">Title (A-Z)</option>
                            </select>
                        </div>
                        <div class="col-4 col-xl-2">
                            <button type="button" class="btn btn-outline-secondary w-100" :disabled="!hasActiveFilters" @click="clearFilters"><i class="fa-solid fa-filter-circle-xmark me-1"></i> Clear</button>
                        </div>
                    </div>

                    <!-- Empty tab state -->
                    <div v-if="visibleChallenges.length === 0" class="text-center py-5">
                        <i class="fa-solid fa-trophy text-success fs-1 mb-3"></i>
                        <h6 class="fw-semibold">{{ emptyStateTitle }}</h6>
                        <p class="text-muted small">{{ emptyStateDescription }}</p>
                        <button v-if="activeTab !== 'all'" type="button" class="btn btn-outline-success btn-sm" @click="activeTab = 'all'; clearFilters()">Browse all challenges</button>
                    </div>

                    <!-- No matching challenges -->
                    <div v-else-if="sortedChallenges.length === 0" class="text-center py-5">
                        <i class="fa-solid fa-magnifying-glass text-muted fs-1 mb-3"></i>
                        <h6 class="fw-semibold">No matching challenges</h6>
                        <p class="text-muted small">Try adjusting your search or filters.</p>
                        <button type="button" class="btn btn-outline-success btn-sm" @click="clearFilters">Clear filters</button>
                    </div>

                    <!-- Responsive challenge cards -->
                    <div v-else class="row g-3">
                        <div v-for="challenge in sortedChallenges" :key="challenge.id" class="col-12 col-lg-6 col-xxl-4">
                            <challenge-card :challenge="challenge" :joined="isJoined(challenge.id)" :is-owner="challenge.createdBy === currentUserId" :status-label="getChallengeStatus(challenge)" :processing="isProcessing" @join="joinChallenge" @leave="openLeaveChallenge" @edit="openEditChallenge" @delete="openDeleteChallenge" @details="openChallengeDetails"></challenge-card>
                        </div>
                    </div>

                    <!-- Challenge count -->
                    <div class="border-top pt-3 mt-4 text-muted small">
                        Showing {{ sortedChallenges.length }} of {{ visibleChallenges.length }} {{ visibleChallenges.length === 1 ? 'challenge' : 'challenges' }}
                    </div>
                </div>
            </div>

            <!-- Challenge form modal -->
            <challenge-form-modal
                ref="challengeFormModal"
                :title="selectedChallenge ? 'Edit challenge' : 'Create challenge'"
                :submit-label="selectedChallenge ? 'Save changes' : 'Create challenge'"
                :saving="saving"
                :error-message="formError"
                @save="saveChallenge"
                @closed="handleFormClosed">
            </challenge-form-modal>

            <!-- Delete challenge confirmation modal -->
            <confirmation-modal
                ref="deleteChallengeModal"
                modal-id="delete-challenge-modal"
                title="Delete challenge"
                heading="Are you sure?"
                :message="deleteConfirmationMessage"
                confirm-label="Delete challenge"
                processing-label="Deleting..."
                icon="fa-solid fa-trash"
                :processing="deleting"
                :error-message="deleteError"
                @confirm="deleteChallenge"
                @closed="handleDeleteClosed">
            </confirmation-modal>

            <!-- Leave challenge confirmation modal -->
            <confirmation-modal
                ref="leaveChallengeModal"
                modal-id="leave-challenge-modal"
                title="Leave challenge"
                heading="Are you sure?"
                :message="leaveConfirmationMessage"
                confirm-label="Leave challenge"
                processing-label="Leaving..."
                icon="fa-solid fa-right-from-bracket"
                :processing="leaving"
                :error-message="leaveError"
                @confirm="leaveChallenge"
                @closed="handleLeaveClosed">
            </confirmation-modal>

            <!-- Challenge details modal -->
            <challenge-details-modal
                ref="challengeDetailsModal"
                :challenge="selectedChallengeDetails"
                :progress="challengeProgress"
                :joined="detailsJoined"
                :is-owner="detailsIsOwner"
                :status-label="detailsStatus"
                :loading="detailsLoading"
                :error-message="detailsError"
                :current-user-id="currentUserId"
                :participants="namedParticipants"
                :participants-loading="participantsLoading"
                :participants-error="participantsError"
                :leaderboard="challengeLeaderboard"
                :leaderboard-loading="leaderboardLoading"
                :leaderboard-error="leaderboardError"
                @retry="loadChallengeDetails"
                @tab-changed="handleDetailsTabChanged"
                @retry-participants="loadChallengeParticipants"
                @retry-leaderboard="loadChallengeLeaderboard"
                @closed="handleDetailsClosed">
            </challenge-details-modal>
        </div>
    `,

    data() {
        return {
            // Challenges
            challenges: [],
            joinedChallenges: [],
            loading: true,
            saving: false,
            deleting: false,
            joining: false,
            leaving: false,
            selectedChallenge: null,
            challengeToDelete: null,
            challengeToLeave: null,
            // Feedback messages
            errorMessage: "",
            formError: "",
            deleteError: "",
            participationError: "",
            leaveError: "",
            successMessage: "",
            // Search, filter and sort
            activeTab: "all",
            searchQuery: "",
            statusFilter: "all",
            typeFilter: "all",
            sortBy: "newest",
            // Challenge details
            selectedChallengeDetails: null,
            challengeProgress: null,
            detailsLoading: false,
            detailsError: "",
            detailsRequestId: 0,
            // Challenge participants
            challengeParticipants: [],
            participantsLoading: false,
            participantsError: "",
            participantsLoaded: false,
            // Challenge leaderboard
            challengeLeaderboard: [],
            leaderboardLoading: false,
            leaderboardError: "",
            leaderboardLoaded: false
        };
    },

    computed: {
        // Current authenticated user
        currentUserId() {
            return authState.user?.id;
        },

        // Check whether a challenge operation is in progress
        isProcessing() {
            return this.loading || this.saving || this.deleting ||
                this.joining || this.leaving;
        },

        // Summary statistics
        totalChallenges() {
            return this.challenges.length;
        },
        totalJoinedChallenges() {
            return this.joinedChallenges.length;
        },
        activeChallenges() {
            return this.challenges.filter(challenge => this.getChallengeStatus(challenge) === "Active").length;
        },
        myChallenges() {
            return this.challenges.filter(challenge => challenge.createdBy === this.currentUserId).length;
        },
        joinedChallengeIds() {
            return new Set(this.joinedChallenges.map(challenge => challenge.id));
        },

        // Filter challenges by selected tab
        visibleChallenges() {
            switch (this.activeTab) {
                case "joined":
                    return this.challenges.filter(challenge => this.isJoined(challenge.id));
                case "created":
                    return this.challenges.filter(challenge => challenge.createdBy === this.currentUserId);
                default:
                    return this.challenges;
            }
        },

        // Search and filter challenges within the selected tab
        filteredChallenges() {
            const query = this.searchQuery.trim().toLowerCase();
            return this.visibleChallenges.filter(challenge => {
                const matchesSearch = !query ||
                    challenge.title.toLowerCase().includes(query) ||
                    (challenge.description || "").toLowerCase().includes(query);
                const matchesStatus = this.statusFilter === "all" ||
                    this.getChallengeStatus(challenge) === this.statusFilter;
                const matchesType = this.typeFilter === "all" ||
                    challenge.challengeType === this.typeFilter;
                return matchesSearch && matchesStatus && matchesType;
            });
        },

        // Sort filtered challenges
        sortedChallenges() {
            const challenges = [...this.filteredChallenges];
            switch (this.sortBy) {
                case "oldest":
                    return challenges.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
                case "end-date":
                    return challenges.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
                case "title":
                    return challenges.sort((a, b) => a.title.localeCompare(b.title));
                default:
                    return challenges.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
            }
        },

        // Check whether any filters are applied
        hasActiveFilters() {
            return this.searchQuery.trim() !== "" ||
                this.statusFilter !== "all" ||
                this.typeFilter !== "all" ||
                this.sortBy !== "newest";
        },

        // Empty state configuration
        emptyStateTitle() {
            switch (this.activeTab) {
                case "joined": return "No joined challenges";
                case "created": return "No challenges created";
                default: return "No challenges yet";
            }
        },
        emptyStateDescription() {
            switch (this.activeTab) {
                case "joined": return "Join a community challenge to start tracking your progress.";
                case "created": return "Challenges you create will appear here.";
                default: return "Community fitness challenges will appear here.";
            }
        },

        // Delete confirmation message
        deleteConfirmationMessage() {
            if (!this.challengeToDelete) return "";
            return `Are you sure you want to delete "${this.challengeToDelete.title}"? This action cannot be undone.`;
        },

        // Leave confirmation message
        leaveConfirmationMessage() {
            if (!this.challengeToLeave) return "";
            return `Are you sure you want to leave "${this.challengeToLeave.title}"? Your participation in this challenge will end.`;
        },

        // Challenge details information
        detailsJoined() {
            return this.selectedChallengeDetails !== null &&
                this.isJoined(this.selectedChallengeDetails.id);
        },
        detailsIsOwner() {
            return this.selectedChallengeDetails !== null &&
                this.selectedChallengeDetails.createdBy === this.currentUserId;
        },
        detailsStatus() {
            return this.selectedChallengeDetails ?
                this.getChallengeStatus(this.selectedChallengeDetails) : "";
        },

        // Resolve participant names using leaderboard information
        namedParticipants() {
            const participantNames = new Map(
                this.challengeLeaderboard.map(entry => [entry.userId, entry.name])
            );
            return this.challengeParticipants.map(participant => ({
                ...participant,
                name: participantNames.get(participant.userId) ||
                    participant.name ||
                    `Participant #${participant.userId}`
            }));
        }
    },

    async mounted() {
        await this.loadChallenges();
    },

    beforeUnmount() {
        this.detailsRequestId++;
    },

    methods: {
        // Load available and joined challenges
        async loadChallenges() {
            this.loading = true;
            this.errorMessage = "";
            try {
                const [challenges, joinedChallenges] = await Promise.all([
                    challengeService.getAll(),
                    challengeService.getJoined()
                ]);
                this.challenges = challenges;
                this.joinedChallenges = joinedChallenges;
            } catch (error) {
                this.errorMessage = error.response?.data?.message ||
                    "Unable to load challenges. Please try again.";
            } finally {
                this.loading = false;
            }
        },

        // Open challenge creation modal
        openCreateChallenge() {
            if (this.isProcessing) return;
            this.selectedChallenge = null;
            this.formError = "";
            this.successMessage = "";
            this.$refs.challengeFormModal.open();
        },

        // Open challenge editing modal
        openEditChallenge(challenge) {
            if (this.isProcessing) return;
            if (challenge.createdBy !== this.currentUserId ||
                this.getChallengeStatus(challenge) !== "Upcoming") return;
            this.selectedChallenge = challenge;
            this.formError = "";
            this.successMessage = "";
            this.$refs.challengeFormModal.open(challenge);
        },

        // Create or update a community challenge
        async saveChallenge(challenge) {
            if (this.isProcessing) return;
            this.saving = true;
            this.formError = "";
            this.successMessage = "";
            const isEditing = this.selectedChallenge !== null;
            const challengeId = this.selectedChallenge?.id;
            try {
                if (isEditing) {
                    await challengeService.update(challengeId, challenge);
                } else {
                    const createdChallenge = await challengeService.create(challenge);
                    this.challenges.push(createdChallenge);
                }
            } catch (error) {
                this.formError = error.response?.data?.message ||
                    (isEditing ? "Unable to update challenge. Please try again." :
                        "Unable to create challenge. Please try again.");
                this.saving = false;
                return;
            }

            // Refresh updated challenge after successful API request
            try {
                if (isEditing) {
                    const updatedChallenge = await challengeService.getById(challengeId);
                    this.challenges = this.challenges.map(item =>
                        item.id === challengeId ? updatedChallenge : item
                    );
                    this.joinedChallenges = this.joinedChallenges.map(item =>
                        item.id === challengeId ? updatedChallenge : item
                    );
                }
            } catch (error) {
                await this.loadChallenges();
            } finally {
                this.saving = false;
            }
            this.activeTab = "created";
            this.clearFilters();
            this.successMessage = isEditing ?
                "Challenge updated successfully." :
                "Challenge created successfully.";
            await this.$nextTick();
            this.$refs.challengeFormModal.close();
        },

        // Reset form state after closing
        handleFormClosed() {
            this.selectedChallenge = null;
            this.formError = "";
        },

        // Open challenge deletion confirmation
        openDeleteChallenge(challenge) {
            if (this.isProcessing) return;
            if (challenge.createdBy !== this.currentUserId ||
                this.getChallengeStatus(challenge) !== "Upcoming") return;
            this.challengeToDelete = challenge;
            this.deleteError = "";
            this.successMessage = "";
            this.$refs.deleteChallengeModal.open();
        },

        // Delete a community challenge
        async deleteChallenge() {
            if (this.isProcessing || !this.challengeToDelete) return;
            this.deleting = true;
            this.deleteError = "";
            this.successMessage = "";
            const challengeId = this.challengeToDelete.id;
            try {
                await challengeService.delete(challengeId);
                this.challenges = this.challenges.filter(challenge => challenge.id !== challengeId);
                this.joinedChallenges = this.joinedChallenges.filter(challenge => challenge.id !== challengeId);
                if (this.visibleChallenges.length === 0) {
                    this.clearFilters();
                }
                this.successMessage = "Challenge deleted successfully.";
            } catch (error) {
                this.deleteError = error.response?.data?.message ||
                    "Unable to delete challenge. Please try again.";
                return;
            } finally {
                this.deleting = false;
            }
            await this.$nextTick();
            this.$refs.deleteChallengeModal.close();
            this.$refs.createChallengeButton?.focus();
        },

        // Reset deletion state after closing
        handleDeleteClosed() {
            this.challengeToDelete = null;
            this.deleteError = "";
        },

        // Join a community challenge
        async joinChallenge(challenge) {
            if (this.isProcessing || this.isJoined(challenge.id)) return;
            if (this.getChallengeStatus(challenge) === "Ended") return;
            this.joining = true;
            this.participationError = "";
            this.successMessage = "";
            try {
                await challengeService.join(challenge.id);
                this.joinedChallenges.push(challenge);
                this.successMessage = "Challenge joined successfully.";
            } catch (error) {
                this.participationError = error.response?.data?.message ||
                    "Unable to join challenge. Please try again.";
            } finally {
                this.joining = false;
            }
        },

        // Open leave challenge confirmation
        openLeaveChallenge(challenge) {
            if (this.isProcessing || !this.isJoined(challenge.id)) return;
            if (this.getChallengeStatus(challenge) === "Ended") return;
            this.challengeToLeave = challenge;
            this.leaveError = "";
            this.participationError = "";
            this.successMessage = "";
            this.$refs.leaveChallengeModal.open();
        },

        // Leave a community challenge
        async leaveChallenge() {
            if (this.isProcessing || !this.challengeToLeave) return;
            this.leaving = true;
            this.leaveError = "";
            this.successMessage = "";
            const challengeId = this.challengeToLeave.id;
            try {
                await challengeService.leave(challengeId);
                this.joinedChallenges = this.joinedChallenges.filter(challenge => challenge.id !== challengeId);
                if (this.visibleChallenges.length === 0) {
                    this.clearFilters();
                }
                this.successMessage = "Challenge left successfully.";
            } catch (error) {
                this.leaveError = error.response?.data?.message ||
                    "Unable to leave challenge. Please try again.";
                return;
            } finally {
                this.leaving = false;
            }
            await this.$nextTick();
            this.$refs.leaveChallengeModal.close();
            this.$refs.createChallengeButton?.focus();
        },

        // Reset leave confirmation state
        handleLeaveClosed() {
            this.challengeToLeave = null;
            this.leaveError = "";
        },

        // Open challenge details modal
        openChallengeDetails(challenge) {
            if (this.isProcessing) return;
            this.resetChallengeDetails();
            this.selectedChallengeDetails = challenge;
            this.detailsLoading = true;
            this.$refs.challengeDetailsModal.open();
            this.loadChallengeDetails();
        },

        // Load challenge information and personal progress
        async loadChallengeDetails() {
            if (!this.selectedChallengeDetails) return;
            const challengeId = this.selectedChallengeDetails.id;
            const requestId = ++this.detailsRequestId;
            this.detailsLoading = true;
            this.detailsError = "";
            this.challengeProgress = null;
            try {
                const challenge = await challengeService.getById(challengeId);
                if (requestId !== this.detailsRequestId) return;
                this.selectedChallengeDetails = challenge;
                if (this.isJoined(challengeId)) {
                    const progress = await challengeService.getProgress(challengeId);
                    if (requestId !== this.detailsRequestId) return;
                    this.challengeProgress = progress;
                }
            } catch (error) {
                if (requestId !== this.detailsRequestId) return;
                this.detailsError = error.response?.data?.message ||
                    "Unable to load challenge details. Please try again.";
            } finally {
                if (requestId === this.detailsRequestId) {
                    this.detailsLoading = false;
                }
            }
        },

        // Handle challenge details tab navigation
        async handleDetailsTabChanged(tab) {
            if (!this.selectedChallengeDetails) return;
            switch (tab) {
                case "participants":
                    await Promise.all([
                        this.loadChallengeParticipants(),
                        this.loadChallengeLeaderboard()
                    ]);
                    break;
                case "leaderboard":
                    await this.loadChallengeLeaderboard();
                    break;
            }
        },

        // Load challenge participants
        async loadChallengeParticipants() {
            if (!this.selectedChallengeDetails ||
                this.participantsLoading ||
                this.participantsLoaded) return;
            const challengeId = this.selectedChallengeDetails.id;
            const requestId = this.detailsRequestId;
            this.participantsLoading = true;
            this.participantsError = "";
            try {
                const participants = await challengeService.getParticipants(challengeId);
                if (requestId !== this.detailsRequestId) return;
                this.challengeParticipants = participants;
                this.participantsLoaded = true;
            } catch (error) {
                if (requestId !== this.detailsRequestId) return;
                this.participantsError = error.response?.data?.message ||
                    "Unable to load challenge participants. Please try again.";
            } finally {
                if (requestId === this.detailsRequestId) {
                    this.participantsLoading = false;
                }
            }
        },

        // Load challenge leaderboard
        async loadChallengeLeaderboard() {
            if (!this.selectedChallengeDetails ||
                this.leaderboardLoading ||
                this.leaderboardLoaded) return;
            const challengeId = this.selectedChallengeDetails.id;
            const requestId = this.detailsRequestId;
            this.leaderboardLoading = true;
            this.leaderboardError = "";
            try {
                const leaderboard = await challengeService.getLeaderboard(challengeId);
                if (requestId !== this.detailsRequestId) return;
                this.challengeLeaderboard = leaderboard;
                this.leaderboardLoaded = true;
            } catch (error) {
                if (requestId !== this.detailsRequestId) return;
                this.leaderboardError = error.response?.data?.message ||
                    "Unable to load challenge leaderboard. Please try again.";
            } finally {
                if (requestId === this.detailsRequestId) {
                    this.leaderboardLoading = false;
                }
            }
        },

        // Reset challenge details after closing
        handleDetailsClosed() {
            this.resetChallengeDetails();
        },

        // Reset challenge details and community participation state
        resetChallengeDetails() {
            this.detailsRequestId++;
            this.selectedChallengeDetails = null;
            this.challengeProgress = null;
            this.detailsLoading = false;
            this.detailsError = "";
            this.challengeParticipants = [];
            this.participantsLoading = false;
            this.participantsError = "";
            this.participantsLoaded = false;
            this.challengeLeaderboard = [];
            this.leaderboardLoading = false;
            this.leaderboardError = "";
            this.leaderboardLoaded = false;
        },

        // Determine challenge lifecycle status
        getChallengeStatus(challenge) {
            const now = new Date();
            const startDate = new Date(challenge.startDate);
            const endDate = new Date(challenge.endDate);
            if (now < startDate) return "Upcoming";
            if (now > endDate) return "Ended";
            return "Active";
        },

        // Check challenge membership
        isJoined(challengeId) {
            return this.joinedChallengeIds.has(challengeId);
        },

        // Reset search, filters and sorting
        clearFilters() {
            this.searchQuery = "";
            this.statusFilter = "all";
            this.typeFilter = "all";
            this.sortBy = "newest";
        }
    }
});
