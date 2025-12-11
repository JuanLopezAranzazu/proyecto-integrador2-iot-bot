class SensorDataModel {
  constructor() {
    this.devices = new Map(); // Map<deviceId, deviceData>
    this.maxReadings = 100; // Guardar últimas 100 lecturas por dispositivo
  }

  _initDevice(deviceId) {
    if (!this.devices.has(deviceId)) {
      this.devices.set(deviceId, {
        deviceId: deviceId,
        readings: [],
        latestData: {
          temperature: null,
          humidity: null,
          timestamp: null,
        },
      });
    }
  }

  addTemperature(value, deviceId) {
    this._initDevice(deviceId);
    const device = this.devices.get(deviceId);
    device.latestData.temperature = value;
    device.latestData.timestamp = Date.now();
    this._addReading(deviceId);
  }

  addHumidity(value, deviceId) {
    this._initDevice(deviceId);
    const device = this.devices.get(deviceId);
    device.latestData.humidity = value;
    device.latestData.timestamp = Date.now();
    this._addReading(deviceId);
  }

  _addReading(deviceId) {
    const device = this.devices.get(deviceId);
    const reading = {
      deviceId: deviceId,
      temperature: device.latestData.temperature,
      humidity: device.latestData.humidity,
      timestamp: device.latestData.timestamp,
      time: new Date(device.latestData.timestamp).toLocaleString(),
    };

    device.readings.unshift(reading);

    // Mantener solo las últimas N lecturas
    if (device.readings.length > this.maxReadings) {
      device.readings = device.readings.slice(0, this.maxReadings);
    }
  }

  getLatestByDevice(deviceId) {
    this._initDevice(deviceId);
    return this.devices.get(deviceId).latestData;
  }

  getHistoryByDevice(deviceId, limit = 10) {
    this._initDevice(deviceId);
    return this.devices.get(deviceId).readings.slice(0, limit);
  }

  getLatest() {
    // Retorna los datos más recientes de todos los dispositivos
    let latestTimestamp = 0;
    let latestData = { temperature: null, humidity: null, timestamp: null };

    this.devices.forEach((device) => {
      if (device.latestData.timestamp > latestTimestamp) {
        latestTimestamp = device.latestData.timestamp;
        latestData = device.latestData;
      }
    });

    return latestData;
  }

  getHistory(limit = 10) {
    // Combinar todas las lecturas de todos los dispositivos y ordenar por timestamp
    const allReadings = [];
    this.devices.forEach((device) => {
      allReadings.push(...device.readings);
    });

    return allReadings
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  getAllDevices() {
    return Array.from(this.devices.keys());
  }

  getDeviceData(deviceId) {
    return this.devices.get(deviceId);
  }
}

module.exports = new SensorDataModel();
