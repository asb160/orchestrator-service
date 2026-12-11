const express = require("express");
const router = express.Router();
const orchestratorController = require("../controllers/orchestrator.controller");

router.get("/health", orchestratorController.health);
router.post("/executions", orchestratorController.execute);

module.exports = router;
