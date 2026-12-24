const challengeService = {
    async getAll() {
        const response = await api.get("/challenges");
        return response.data;
    },
    async getJoined() {
        const response = await api.get("/challenges/joined");
        return response.data;
    },
    async getById(challengeId) {
        const response = await api.get(`/challenges/${challengeId}`);
        return response.data;
    },
    async create(challenge) {
        const response = await api.post("/challenges", challenge);
        return response.data;
    },
    async update(challengeId, challenge) {
        await api.patch(`/challenges/${challengeId}`, challenge);
    },
    async delete(challengeId) {
        await api.delete(`/challenges/${challengeId}`);
    },
    async join(challengeId) {
        const response = await api.post(`/challenges/${challengeId}/join`);
        return response.data;
    },
    async leave(challengeId) {
        await api.delete(`/challenges/${challengeId}/leave`);
    },
    async getParticipants(challengeId) {
        const response = await api.get(`/challenges/${challengeId}/participants`);
        return response.data;
    },
    async getProgress(challengeId) {
        const response = await api.get(`/challenges/${challengeId}/progress`);
        return response.data;
    },
    async getLeaderboard(challengeId) {
        const response = await api.get(`/challenges/${challengeId}/leaderboard`);
        return response.data;
    }
};