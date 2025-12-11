const thresholds = {
  tempMin: parseFloat(process.env.TEMP_MIN) || 15,
  tempMax: parseFloat(process.env.TEMP_MAX) || 30,
  humidityMin: parseFloat(process.env.HUMIDITY_MIN) || 30,
  humidityMax: parseFloat(process.env.HUMIDITY_MAX) || 70,
};

function checkAlerts(latestData, macAddress) {
  const alerts = [];
  const { temperature, humidity } = latestData;
  const deviceInfo = macAddress
    ? ` (Dispositivo: ${macAddress.substring(0, 8)}...)`
    : "";

  if (temperature !== null) {
    if (temperature < thresholds.tempMin) {
      alerts.push(
        `🥶 Temperatura muy baja${deviceInfo}: ${temperature}°C (mínimo: ${thresholds.tempMin}°C)`
      );
    } else if (temperature > thresholds.tempMax) {
      alerts.push(
        `🔥 Temperatura muy alta${deviceInfo}: ${temperature}°C (máximo: ${thresholds.tempMax}°C)`
      );
    }
  }

  if (humidity !== null) {
    if (humidity < thresholds.humidityMin) {
      alerts.push(
        `🏜️ Humedad muy baja${deviceInfo}: ${humidity}% (mínimo: ${thresholds.humidityMin}%)`
      );
    } else if (humidity > thresholds.humidityMax) {
      alerts.push(
        `💦 Humedad muy alta${deviceInfo}: ${humidity}% (máximo: ${thresholds.humidityMax}%)`
      );
    }
  }

  return alerts;
}

module.exports = { checkAlerts };
