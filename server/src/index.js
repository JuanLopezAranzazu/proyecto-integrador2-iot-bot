require("dotenv").config();
const mqttService = require("./services/mqtt.service");
const telegramService = require("./services/telegram.service");
const sensorController = require("./controllers/sensor.controller");

console.log("🚀 Iniciando servidor...");

// Inicializar servicios
mqttService.connect();
telegramService.start();

// Manejar datos del sensor
mqttService.onMessage((topic, data, deviceId) => {
  sensorController.processSensorData(topic, data, deviceId);
});

// Manejo de cierre graceful
process.on("SIGINT", () => {
  console.log("\n⚠️  Cerrando conexiones...");
  mqttService.disconnect();
  process.exit(0);
});

console.log("✅ Servidor iniciado correctamente");
