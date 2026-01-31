# AquaSense TN 🌊  
Real-Time River Water Quality Monitoring & Alert System

AquaSense TN is an IoT-based platform for continuous river water quality monitoring using multi-parameter sensors, edge computing, and real-time visualization to enable proactive pollution control.

---

## Hardware Overview

A multi-parameter sensor node is deployed near riverbanks to monitor water quality in real time.

**Sensors Used**
- pH Sensor (Electrochemical Probe)
- TDS / Electrical Conductivity Sensor
- Turbidity Sensor (Optical / IR-based)
- Temperature Sensor (DS18B20 / Thermistor)

Sensors are partially submerged in the river and collect raw analog/digital signals.

---

## Edge Processing Unit

- Microcontroller: **ESP32 / ARM Cortex**
- Functions:
  - Sensor data acquisition
  - Signal conditioning & calibration
  - Water Quality Index (WQI) computation
  - Threshold-based anomaly detection

Edge processing reduces latency and cloud dependency.

---

## Communication Layer

- GSM / LTE (remote locations)
- LoRaWAN (long-range, low power)
- Wi-Fi (urban deployment)

Processed data is transmitted securely to the cloud.

---

## Cloud & Visualization

- Time-series data storage
- Real-time dashboards
- Geographical river maps (OpenStreetMap)
- Automated alerts
- Report export for compliance

---

## Power Supply

- Solar panel + battery (remote areas)
- DC adapter (urban areas)
- Designed for 24×7 low-power operation

---

## System Flow
Sensors → Signal Conditioning → ESP32 Edge Processing
→ Wireless Communication → Cloud Analytics
→ Dashboards & Alerts

---

---

## Tech Stack

**Hardware**
- pH, TDS, Turbidity, Temperature Sensors
- ESP32 / ARM Microcontroller
- GSM / LoRa / Wi-Fi Module
- Solar Power Unit

**Software**
- React + Vite
- Tailwind CSS
- Leaflet (OpenStreetMap)

---

## SDGs Addressed

- SDG 6: Clean Water & Sanitation  
- SDG 11: Sustainable Cities  
- SDG 13: Climate Action  
- SDG 14: Life Below Water  
- SDG 9: Industry & Innovation  

---

AquaSense TN transforms river monitoring from manual testing to real-time environmental intelligence.

By Team VIP, Thiagarajar College of Engineering, Madurai.