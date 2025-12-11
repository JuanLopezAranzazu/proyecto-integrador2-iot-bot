# Proyecto Final (IoT - Monitoreo Ambiental con ESP32-S3, MQTT, EMQX, Node.js y Telegram)

## Integrantes

| Nombre completo                  | Código   |
|----------------------------------|----------|
| Juan Esteban López Aránzazu      | 2313026  |
| Victor Manuel Alzate Morales     | 2313022  |
| Daniel Melendez Ramirez          | 2313024  |
| Joan Sebastian Saavedra Perafan  | 2313025  |
| Diego Alejandro Tolosa Sanchez   | 2313023  |

## Descripción

Este proyecto implementa un sistema IoT completo de monitoreo ambiental. El ESP32-S3 captura datos de temperatura y humedad, publicándolos mediante MQTT hacia un broker EMQX alojado en una instancia EC2. Un servicio backend desarrollado en Node.js se suscribe a estos datos para procesarlos en tiempo real. La integración con Telegram mediante BotFather permite consultar información y recibir alertas automáticas cuando los valores superan umbrales configurados. El sistema mantiene un histórico completo de mediciones y aplica análisis de datos con inteligencia artificial para detectar patrones y proporcionar insights sobre el comportamiento ambiental.

## Arquitectura del Sistema

El sistema se compone de los siguientes componentes principales:

- **ESP32-S3**: Microcontrolador que captura datos de sensores de temperatura y humedad
- **MQTT/EMQX**: Protocolo y broker para comunicación en tiempo real
- **Node.js Backend**: Servicio que procesa datos y gestiona la lógica de la aplicación
- **AWS EC2**: Infraestructura en la nube para alojar EMQX
- **Telegram Bot**: Interfaz para consultas y alertas automáticas
- **ChatGPT API**: Motor de IA para análisis de patrones y generación de insights

## Funcionamiento

El ESP32-S3 captura datos de temperatura y humedad, publicándolos mediante MQTT hacia el broker EMQX. Un servicio backend en Node.js se suscribe a estos datos para procesarlos en tiempo real. La integración con Telegram mediante BotFather permite consultar información y recibir alertas automáticas cuando los valores superan umbrales configurados. El sistema mantiene un histórico completo de mediciones e integra ChatGPT API para análisis de datos con inteligencia artificial, detectando patrones y proporcionando insights sobre el comportamiento ambiental.

