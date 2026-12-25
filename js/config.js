const isLocal = ["localhost", "127.0.0.1"].includes(
    window.location.hostname
);

const config = {
    apiBaseUrl: isLocal
        ? "http://localhost:8080/api"
        : "https://health-tracker-rest-agile-26-marvellous-dirisu.apps.ocp-rh-ai.waltoninstitute.ie/api"
};