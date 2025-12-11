const OpenAI = require("openai");

class AIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = process.env.OPENAI_MODEL || "gpt-5-nano";
  }

  async analyzeSensorData(sensorHistory) {
    if (!process.env.OPENAI_API_KEY) {
      return "IA no configurada. Por favor, configura OPENAI_API_KEY en .env";
    }

    try {
      const dataStr = sensorHistory
        .map(
          (d) =>
            `Temp: ${d.temperature}°C, Humedad: ${d.humidity}%, Hora: ${d.time}`
        )
        .join("\n");

      const prompt = `Analiza estos datos de temperatura y humedad de un sensor ESP32-S3. Proporciona un análisis conciso sobre:
1. Tendencias observadas
2. Condiciones generales
3. Recomendaciones si algo está fuera de lo normal

Datos:
${dataStr}

Umbrales configurados:
- Temperatura: ${process.env.TEMP_MIN}°C - ${process.env.TEMP_MAX}°C
- Humedad: ${process.env.HUMIDITY_MIN}% - ${process.env.HUMIDITY_MAX}%`;

      const response = await this.client.responses.create({
        model: this.model,
        input: prompt,
        max_output_tokens: 300,
        store: false,
      });

      // Extraer texto
      let outputText = "";
      if (response.output && response.output.length > 0) {
        // Iterar sobre cada bloque de contenido
        response.output.forEach((block) => {
          if (block.content) {
            block.content.forEach((c) => {
              if (c.text) outputText += c.text;
            });
          }
        });
      }

      console.log("Respuesta de IA extraída:", outputText);
      return outputText || "IA no generó respuesta.";
    } catch (error) {
      console.error("Error al analizar con IA:", error);
      return "Error al realizar el análisis. Intenta nuevamente.";
    }
  }
}

module.exports = new AIService();
