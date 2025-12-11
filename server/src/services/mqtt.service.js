const mqtt = require("mqtt");
const config = require("../config/mqtt.config");

class MQTTService {
  constructor() {
    this.client = null;
    this.messageCallback = null;
    this.devices = new Map(); // Almacenar dispositivos conectados
  }

  connect() {
    const { brokerUrl, username, password, options, topics } = config;

    if (!topics || topics.length === 0) {
      console.error("❌ No se ha configurado MQTT_TOPIC en .env");
      return;
    }

    console.log(`📡 Conectando a MQTT Broker seguro (TLS): ${brokerUrl}:8883`);

    this.client = mqtt.connect(brokerUrl, {
      ...options,
      username,
      password,
    });

    this.client.on("connect", () => {
      console.log("✅ Conectado a MQTT Broker");

      // Suscribirse a cada tópico configurado
      topics.forEach((topic) => {
        this.client.subscribe(topic, (err) => {
          if (!err) {
            console.log(`📬 Suscrito a: ${topic}`);

            // Extraer info del dispositivo
            const info = config.parseTopicInfo(topic);
            console.log(`   📱 Dispositivo: ${info.deviceId}`);

            // Inicializar dispositivo
            if (!this.devices.has(info.deviceId)) {
              this.devices.set(info.deviceId, {
                deviceId: info.deviceId,
                topic: topic,
                inTopic: config.getInTopic(topic),
                country: info.country,
                state: info.state,
                city: info.city,
                username: info.username,
                lastSeen: null,
                connected: false,
              });
            }
          } else {
            console.error(`❌ Error suscribiéndose a ${topic}:`, err);
          }
        });
      });
    });

    this.client.on("message", (topic, message) => {
      const data = message.toString();
      console.log(`📨 Mensaje recibido [${topic}]: ${data}`);

      // Extraer deviceId del tópico
      const info = config.parseTopicInfo(topic);
      const deviceId = info.deviceId;

      // Actualizar dispositivo
      if (this.devices.has(deviceId)) {
        const device = this.devices.get(deviceId);
        device.lastSeen = Date.now();
        device.connected = true;
      }

      if (this.messageCallback) {
        this.messageCallback(topic, data, deviceId);
      }
    });

    this.client.on("error", (error) => {
      console.error("❌ Error MQTT:", error);
    });

    this.client.on("offline", () => {
      console.log("⚠️  Cliente MQTT offline");
      // Marcar todos los dispositivos como desconectados
      this.devices.forEach((device) => {
        device.connected = false;
      });
    });

    this.client.on("reconnect", () => {
      console.log("🔄 Reconectando a MQTT...");
    });
  }

  onMessage(callback) {
    this.messageCallback = callback;
  }

  publish(deviceId, message) {
    if (this.client && this.client.connected) {
      const device = this.devices.get(deviceId);

      if (!device) {
        console.error(`❌ Dispositivo ${deviceId} no encontrado`);
        return;
      }

      // Publicar en el tópico de entrada (/in) del dispositivo
      const topic = device.inTopic;
      this.client.publish(topic, message);
      console.log(`📤 Mensaje publicado en ${topic}: ${message}`);
    } else {
      console.error("❌ Cliente MQTT no conectado");
    }
  }

  getDevices() {
    return Array.from(this.devices.values());
  }

  getDevice(deviceId) {
    return this.devices.get(deviceId);
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      console.log("🔌 Desconectado de MQTT Broker");
    }
  }
}

module.exports = new MQTTService();
