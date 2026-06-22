# SmartHome Control Frontend

A Vue 3 + TypeScript responsive web control panel for the SmartHome embedded system, communicating via Huawei Cloud IoTDA.

## Architecture

```
[Vue 3 Frontend] ←→ [Express Backend Proxy] ←→ [Huawei Cloud IoTDA] ←→ [ESP8266] ←→ [Hardware MCU]
     :5173                  :3001                    REST API                MQTT            UART
```

The backend proxy handles AK/SK signing for IoTDA API calls — credentials never leave the server.

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Dashboard | Overview of all sensors and device controls |
| `/light` | Light Control | Light switch, auto/manual mode, lux trend chart |
| `/fan` | Fan Control | 5-speed slider, temperature/humidity, trend charts |
| `/alarm` | Alarm | Gyroscope monitor, alarm trigger/reset, axis gauges |

## Getting Started

### Prerequisites

- Node.js 18+
- Huawei Cloud IoTDA with a registered device

### 1. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your Huawei Cloud credentials:

```env
IOTDA_ENDPOINT=https://iotda.cn-north-4.myhuaweicloud.com
IOTDA_PROJECT_ID=your_project_id
IOTDA_DEVICE_ID=your_device_id
IOTDA_REGION=cn-north-4
IOTDA_EDITION=basic
IOTDA_AK=your_access_key
IOTDA_SK=your_secret_key
```

### 2. Install & Run

```bash
# Backend
cd backend
npm install
npm run dev          # Starts on http://localhost:3001

# Frontend (in another terminal)
cd frontend
npm install
npm run dev          # Starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

### 3. Production Build

```bash
# Build frontend
cd frontend
npm run build        # Outputs to frontend/dist/

# Build backend
cd backend
npm run build        # Outputs to backend/dist/
node dist/index.js
```

## API Endpoints (Backend)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/device/shadow` | Full device shadow |
| GET | `/api/device/light` | Light state only |
| POST | `/api/device/light` | Control light `{ switch, mode? }` |
| GET | `/api/device/fan` | Fan state only |
| POST | `/api/device/fan` | Control fan `{ speed: 0-4 }` |
| GET | `/api/device/alarm` | Alarm state only |
| POST | `/api/device/alarm/reset` | Reset alarm |
| GET | `/api/sensors/current` | Current sensor readings |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vue 3, TypeScript, Vite, Pinia, Vue Router |
| UI | Element Plus, ECharts, vue-echarts |
| Backend | Node.js, Express, TypeScript |
| Auth | Huawei Cloud SDK-HMAC-SHA256 (crypto module) |
