
const activityService = {

    async getAll() {

        const response = await api.get("/activities");

        return response.data;

    },

    async getById(activityId) {

        const response = await api.get(`/activities/${activityId}`);

        return response.data;

    },

    async create(activity) {

        const response = await api.post("/activities", activity);

        return response.data;

    },

    async update(activityId, activity) {

        await api.patch(`/activities/${activityId}`, activity);

    },

    async delete(activityId) {

        await api.delete(`/activities/${activityId}`);

    },

    async exportCsv() {

        const response = await api.get("/activities/export", {
            responseType: "blob"
        });

        return response;

    }

};
