const TelegramBot = require("node-telegram-bot-api");
const sensorController = require("../controllers/sensor.controller");
const aiService = require("./ai.service");

const token = process.env.TELEGRAM_BOT_TOKEN;

class TelegramService {
  constructor() {
    this.bot = null;
    this.userSubscriptions = new Map(); // userId -> {alerts: boolean}
  }

  start() {
    if (!token) {
      console.error("❌ TELEGRAM_BOT_TOKEN no configurado");
      return;
    }

    this.bot = new TelegramBot(token, { polling: true });
    console.log("🤖 Bot de Telegram iniciado");

    this.setupCommands();
  }

  setupCommands() {
    // Comando /start
    this.bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      const welcomeMsg = `
🌡️ *Bot de Monitoreo ESP32-S3*

¡Bienvenido! Puedo ayudarte a monitorear temperatura y humedad.

*Comandos disponibles:*
/temp - Ver temperatura actual
/humidity - Ver humedad actual
/status - Ver estado completo
/alerts_on - Activar alertas
/alerts_off - Desactivar alertas
/history - Ver histórico (últimas 10 lecturas)
/analyze - Análisis con IA
/help - Ayuda
      `;
      this.bot.sendMessage(chatId, welcomeMsg, { parse_mode: "Markdown" });
    });

    // Comando /temp
    this.bot.onText(/\/temp/, (msg) => {
      const chatId = msg.chat.id;
      const temp = sensorController.getLatestTemperature();
      this.bot.sendMessage(chatId, `🌡️ Temperatura: *${temp}°C*`, {
        parse_mode: "Markdown",
      });
    });

    // Comando /humidity
    this.bot.onText(/\/humidity/, (msg) => {
      const chatId = msg.chat.id;
      const humidity = sensorController.getLatestHumidity();
      this.bot.sendMessage(chatId, `💧 Humedad: *${humidity}%*`, {
        parse_mode: "Markdown",
      });
    });

    // Comando /status
    this.bot.onText(/\/status/, (msg) => {
      const chatId = msg.chat.id;

      // Obtener dispositivos conectados
      const devices = sensorController.getAllDevices();

      if (devices.length === 0) {
        this.bot.sendMessage(chatId, "⚠️ No hay dispositivos conectados", {
          parse_mode: "Markdown",
        });
        return;
      }

      let statusMsg = "📊 *Estado del Sistema*\n\n";
      statusMsg += `🔌 Dispositivos configurados: ${devices.length}\n\n`;

      devices.forEach((device, index) => {
        const status = sensorController.getStatus(device.deviceId);
        const lastSeenMinutes = device.lastSeen
          ? Math.floor((Date.now() - device.lastSeen) / 60000)
          : "N/A";
        const connectionStatus = device.connected
          ? "🟢 Conectado"
          : "🔴 Desconectado";

        statusMsg += `*Dispositivo ${index + 1}: ${device.deviceId}*\n`;
        statusMsg += `${connectionStatus}\n`;
        statusMsg += `🌡️ Temperatura: *${status.temperature}°C*\n`;
        statusMsg += `💧 Humedad: *${status.humidity}%*\n`;
        statusMsg += `⏰ Última actualización: ${
          lastSeenMinutes !== "N/A" ? `hace ${lastSeenMinutes}min` : "N/A"
        }\n`;
        statusMsg += `📈 Lecturas: ${status.totalReadings}\n`;
        statusMsg += `📍 ${device.city}, ${device.state}, ${device.country}\n\n`;
      });

      this.bot.sendMessage(chatId, statusMsg, { parse_mode: "Markdown" });
    });

    // Comando /history
    this.bot.onText(/\/history/, (msg) => {
      const chatId = msg.chat.id;
      const history = sensorController.getHistory();

      let historyMsg = "📜 *Histórico (últimas 10 lecturas):*\n\n";
      history.forEach((reading, index) => {
        historyMsg += `${index + 1}. 🌡️ ${reading.temperature}°C | 💧 ${
          reading.humidity
        }% | ${reading.time}\n`;
      });

      this.bot.sendMessage(chatId, historyMsg, { parse_mode: "Markdown" });
    });

    // Comando /analyze
    this.bot.onText(/\/analyze/, async (msg) => {
      const chatId = msg.chat.id;

      this.bot.sendMessage(chatId, "🤖 Analizando datos con IA...");

      const history = sensorController.getHistory();
      const analysis = await aiService.analyzeSensorData(history);

      this.bot.sendMessage(chatId, `🔍 *Análisis IA:*\n\n${analysis}`, {
        parse_mode: "Markdown",
      });
    });

    // Comando /devices
    this.bot.onText(/\/devices/, (msg) => {
      const chatId = msg.chat.id;
      const devices = sensorController.getAllDevices();

      if (devices.length === 0) {
        this.bot.sendMessage(chatId, "⚠️ No hay dispositivos configurados");
        return;
      }

      let devicesMsg = "📱 *Dispositivos Configurados*\n\n";
      devices.forEach((device, index) => {
        const lastSeenMinutes = device.lastSeen
          ? Math.floor((Date.now() - device.lastSeen) / 60000)
          : "N/A";
        const connectionStatus = device.connected ? "🟢" : "🔴";

        devicesMsg += `${index + 1}. ${connectionStatus} *${
          device.deviceId
        }*\n`;
        devicesMsg += `   📡 Tópico: \`${device.topic}\`\n`;
        devicesMsg += `   📍 ${device.city}, ${device.state}\n`;
        devicesMsg += `   ⏰ ${
          lastSeenMinutes !== "N/A"
            ? `Visto hace ${lastSeenMinutes} min`
            : "Sin datos"
        }\n\n`;
      });

      this.bot.sendMessage(chatId, devicesMsg, { parse_mode: "Markdown" });
    });

    // Comando /alerts_on
    this.bot.onText(/\/alerts_on/, (msg) => {
      const chatId = msg.chat.id;
      this.userSubscriptions.set(chatId, { alerts: true });
      this.bot.sendMessage(chatId, "🔔 Alertas activadas");
    });

    // Comando /alerts_off
    this.bot.onText(/\/alerts_off/, (msg) => {
      const chatId = msg.chat.id;
      this.userSubscriptions.set(chatId, { alerts: false });
      this.bot.sendMessage(chatId, "🔕 Alertas desactivadas");
    });

    // Comando /help
    this.bot.onText(/\/help/, (msg) => {
      const chatId = msg.chat.id;
      const helpMsg = `
📖 *Guía de Comandos*

/temp - Temperatura actual (todos los dispositivos)
/humidity - Humedad actual (todos los dispositivos)
/status - Estado completo del sistema
/devices - Lista de dispositivos configurados
/history - Histórico de lecturas
/analyze - Análisis inteligente con IA
/alerts_on - Activar notificaciones
/alerts_off - Desactivar notificaciones
/help - Esta ayuda

*Umbrales configurados:*
🌡️ Temperatura: ${process.env.TEMP_MIN}°C - ${process.env.TEMP_MAX}°C
💧 Humedad: ${process.env.HUMIDITY_MIN}% - ${process.env.HUMIDITY_MAX}%

*Usuario MQTT:* ${process.env.MQTT_USERNAME}
      `;
      this.bot.sendMessage(chatId, helpMsg, { parse_mode: "Markdown" });
    });
  }

  sendAlert(message) {
    this.userSubscriptions.forEach((subscription, chatId) => {
      if (subscription.alerts) {
        this.bot.sendMessage(chatId, `⚠️ *ALERTA*\n\n${message}`, {
          parse_mode: "Markdown",
        });
      }
    });
  }

  sendMessage(chatId, message) {
    if (this.bot) {
      this.bot.sendMessage(chatId, message);
    }
  }
}

module.exports = new TelegramService();
