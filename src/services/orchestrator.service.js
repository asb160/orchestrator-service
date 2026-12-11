const crypto = require("crypto");

const ACQUISITION_URL = process.env.ACQUISITION_URL || "http://localhost:3001/samples";
const PREDICTION_URL = process.env.PREDICTION_URL || "http://localhost:3002/predictions";
const TIMEOUT_MS = 10000;

async function postJson(url, body, serviceName) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: controller.signal
        });

        if (!response.ok) {
            const detail = await response.text();
            const err = new Error(`Error desde ${serviceName} (${response.status}): ${detail}`);
            err.statusCode = 502;
            throw err;
        }

        return await response.json();
    } catch (error) {
        if (error.name === "AbortError") {
            const err = new Error(`Timeout llamando a ${serviceName}`);
            err.statusCode = 504;
            throw err;
        }
        if (!error.statusCode) {
            const err = new Error(`No se pudo conectar con ${serviceName}: ${error.message}`);
            err.statusCode = 502;
            throw err;
        }
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

async function runExecution() {
    const correlationId = crypto.randomUUID();

    // 1. Obtener muestras y features desde acquisition-service
    const sampleData = await postJson(ACQUISITION_URL, {}, "acquisition-service");

    if (!sampleData.dataId || !Array.isArray(sampleData.features)) {
        const err = new Error("Respuesta inválida desde acquisition-service");
        err.statusCode = 502;
        throw err;
    }

    // 2. Enviar features + metadatos a prediction-service
    const predictionData = await postJson(
        PREDICTION_URL,
        {
            features: sampleData.features,
            meta: {
                dataId: sampleData.dataId,
                source: "orchestrator",
                correlationId
            }
        },
        "prediction-service"
    );

    // 3. Devolver respuesta compacta al cliente
    return {
        dataId: sampleData.dataId,
        predictionId: predictionData.predictionId,
        prediction: predictionData.prediction,
        timestamp: predictionData.timestamp || new Date().toISOString()
    };
}

module.exports = { runExecution };
