const toastState = Vue.reactive({
    messages: [],
    nextId: 0,

    show(message, type = "success", duration = 5000) {
        const id = ++this.nextId;

        this.messages.push({
            id,
            message,
            type,
            duration
        });
    },

    success(message) {
        this.show(message, "success");
    },

    error(message) {
        this.show(message, "danger", 0);
    },

    info(message) {
        this.show(message, "info");
    },

    warning(message) {
        this.show(message, "warning", 0);
    },

    remove(id) {
        this.messages = this.messages.filter(item => item.id !== id);
    },

    clear() {
        this.messages = [];
    }
});