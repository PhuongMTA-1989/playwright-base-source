module.exports = {
    default: {
        paths: [
            "tests/features"
        ], 
        dryRun: false,
        format: [
            "progress-bar",
            "summary",
            "json:reports/cucumber-report.json", // Generates a JSON report
            "html:reports/cucumber-report.html"
        ],
        formatOptions: {
            colorsEnabled: true,
            snippetInterface: "async-await"
        },
        require: [
            "tests/step-definitions/*.ts"
        ],
        requireModule: [
            "tsconfig-paths/register",
            "ts-node/register"
        ],
        worldParameters: {
            timeout: 60000 // 60 second timeout for each step
        }
    }
}