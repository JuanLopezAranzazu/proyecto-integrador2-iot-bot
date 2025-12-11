const sensorData = require("../models/sensorData.model");
const { checkAlerts } = require("../utils/alerts.util");
const telegramService = require("../services/telegram.service");
const mqttService = require("../services/mqtt.service");

class SensorController {
  processSensorData(topic, data, deviceId) {
    try {
      // Intentar parsear como JSON
      let parsedData;
      try {
        parsedData = JSON.parse(data);
      } catch (e) {
        // Si no es JSON, intentar parsear como valor simple
        const value = parseFloat(data);
        if (!isNaN(value)) {
          // Determinar tipo basado en el tópico o contexto
          parsedData = { value: value };
        } else {
          console.error("❌ Formato de datos no reconocido:", data);
          return;
        }
      }

      // Procesar datos del sensor
      if (parsedData.temperature !== undefined) {
        sensorData.addTemperature(parsedData.temperature, deviceId);
        console.log(
          `🌡️  Nueva temperatura de ${deviceId}: ${parsedData.temperature}°C`
        );
      }

      if (parsedData.humidity !== undefined) {
        sensorData.addHumidity(parsedData.humidity, deviceId);
        console.log(`💧 Nueva humedad de ${deviceId}: ${parsedData.humidity}%`);
      }

      // Si solo hay un valor sin especificar, asumirlo como temperatura
      if (
        parsedData.value !== undefined &&
        parsedData.temperature === undefined &&
        parsedData.humidity === undefined
      ) {
        sensorData.addTemperature(parsedData.value, deviceId);
        console.log(`🌡️  Nueva lectura de ${deviceId}: ${parsedData.value}°C`);
      }

      // Verificar alertas
      const latest = sensorData.getLatestByDevice(deviceId);
      const alerts = checkAlerts(latest, deviceId);
      if (alerts.length > 0) {
        alerts.forEach((alert) => {
          telegramService.sendAlert(alert);
        });
      }
    } catch (error) {
      console.error("❌ Error procesando datos del sensor:", error);
    }
  }

  getLatestTemperature(deviceId = null) {
    if (deviceId) {
      const device = sensorData.getLatestByDevice(deviceId);
      return device.temperature || "N/A";
    }
    return sensorData.getLatest().temperature || "N/A";
  }

  getLatestHumidity(deviceId = null) {
    if (deviceId) {
      const device = sensorData.getLatestByDevice(deviceId);
      return device.humidity || "N/A";
    }
    return sensorData.getLatest().humidity || "N/A";
  }

  getStatus(deviceId = null) {
    const latest = deviceId
      ? sensorData.getLatestByDevice(deviceId)
      : sensorData.getLatest();

    return {
      deviceId: deviceId || "Todos",
      temperature: latest.temperature || "N/A",
      humidity: latest.humidity || "N/A",
      lastUpdate: latest.timestamp
        ? new Date(latest.timestamp).toLocaleString()
        : "N/A",
      totalReadings: deviceId
        ? sensorData.getHistoryByDevice(deviceId).length
        : sensorData.getHistory().length,
    };
  }

  getHistory(deviceId = null, limit = 10) {
    return deviceId
      ? sensorData.getHistoryByDevice(deviceId, limit)
      : sensorData.getHistory(limit);
  }

  getAllDevices() {
    return mqttService.getDevices();
  }

  sendCommandToDevice(deviceId, command) {
    mqttService.publish(deviceId, JSON.stringify(command));
  }
}

module.exports = new SensorController();
