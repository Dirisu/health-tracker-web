const dashboardService = {

    async getSummary() {

        const response = await api.get("/dashboard/summary");

        return response.data;
    },

    async getWeeklyActivity() {

        const response = await api.get("/dashboard/weekly");

        return response.data;
    },

    async getMonthlyActivity() {

        const response = await api.get("/dashboard/monthly");

        return response.data;
    },

    async getGoalProgress() {

        const response = await api.get("/dashboard/goals");

        return response.data;
    }

};