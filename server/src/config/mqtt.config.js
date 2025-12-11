const fs = require("fs");
const path = require("path");

// Función para parsear el tópico y extraer información
function parseTopicInfo(topic) {
  // Formato esperado: <country>/<state>/<city>/<deviceId>/<username>/<direction>
  const parts = topic.split("/");

  return {
    country: parts[0] || "",
    state: parts[1] || "",
    city: parts[2] || "",
    deviceId: parts[3] || "",
    username: parts[4] || "",
    direction: parts[5] || "out",
  };
}

// Función para obtener tópico de suscripción (cambiar /out por /in para comandos)
function getInTopic(outTopic) {
  return outTopic.replace(/\/out$/, "/in");
}

// Parsear tópicos desde .env
const topics = process.env.MQTT_TOPIC
  ? process.env.MQTT_TOPIC.split(",").map((t) => t.trim())
  : [];

const topicsInfo = topics.map((topic) => ({
  topic: topic,
  inTopic: getInTopic(topic),
  info: parseTopicInfo(topic),
}));

module.exports = {
  brokerUrl: process.env.MQTT_BROKER_URL || "mqtts://localhost",
  port: parseInt(process.env.MQTT_PORT) || 8883,
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  topics: topics,
  topicsInfo: topicsInfo,
  parseTopicInfo: parseTopicInfo,
  getInTopic: getInTopic,
  options: {
    clientId:
      process.env.MQTT_CLIENT_ID ||
      "mqtt_client_" + Math.random().toString(16).substr(2, 8),
    clean: true,
    connectTimeout: 4000,
    reconnectPeriod: 1000,
    // Configuración SSL/TLS
    protocol: "mqtts",
    rejectUnauthorized: true,
    ca: process.env.MQTT_ROOT_CA_PATH
      ? fs.readFileSync(path.resolve(process.env.MQTT_ROOT_CA_PATH))
      : null,
  },
};
