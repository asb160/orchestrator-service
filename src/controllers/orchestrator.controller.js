const orchestratorService = require("../services/orchestrator.service");

function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "orchestrator-service"
    });
}

async function execute(req, res) {
    try {
        const result = await orchestratorService.runExecution();
        res.status(200).json(result);
    } catch (error) {
        console.error("Error en orchestrator:", error.message);
        const status = error.statusCode || 500;
        res.status(status).json({ error: error.message });
    }
}

module.exports = { health, execute };
