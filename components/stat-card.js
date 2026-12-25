app.component("stat-card", {
    template: `
        <div class="stat-card h-100">
            <!-- Statistic heading -->
            <div class="stat-card-header d-flex align-items-center gap-3">
                <div class="stat-icon d-flex align-items-center justify-content-center flex-shrink-0" :class="'stat-icon-' + color">
                    <i :class="icon" aria-hidden="true"></i>
                </div>
                <span class="stat-label fw-medium">{{ label }}</span>
            </div>

            <!-- Statistic value -->
            <div class="stat-value fw-bold mb-2">{{ formattedValue }}</div>
            <div class="stat-description">{{ description }}</div>
        </div>
    `,
    props: {
        label: {
            type: String,
            required: true
        },
        value: {
            type: Number,
            required: true
        },
        description: {
            type: String,
            default: ""
        },
        icon: {
            type: String,
            required: true
        },
        color: {
            type: String,
            default: "green"
        }
    },
    computed: {
        formattedValue() {
            return this.value.toLocaleString("en-IE", {
                maximumFractionDigits: 2
            });
        }
    }
});