app.component("stat-card", {

    template: `
        <div class="stat-card">

            <div class="stat-card-header">

                <div class="stat-icon"
                     :class="'stat-icon-' + color">

                    <i :class="icon"></i>

                </div>

                <span class="stat-label">
                    {{ label }}
                </span>

            </div>

            <div class="stat-value">
                {{ formattedValue }}
            </div>

            <div class="stat-description">
                {{ description }}
            </div>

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