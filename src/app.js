const express = require("express");
const orchestratorRoutes = require("./routes/orchestrator.routes");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());
app.use("/", orchestratorRoutes);

module.exports = app;
