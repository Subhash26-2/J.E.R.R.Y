# J.E.R.R.Y — Next-Gen AI Executive Assistant by SR

> *"Just an Efficient Responsive Robotic Yielder"*

**J.E.R.R.Y** (Just an Efficient Responsive Robotic Yielder) is an advanced personal executive AI assistant built by **SR** using **Google AI Studio**, **Node.js/Express**, and **React**.

It operates as an interactive holographic AI command center featuring real-time conversational voice interaction, multi-step deep reasoning, live optical vision scanning, global satellite news feeds, financial market monitors, GPS geolocation weather telemetry, and persistent cross-device neural memory synchronization.

---

## 🌟 Key Features & Capabilities

- 🗣️ **Conversational AI Voice & Speech HUD**
  - Natural voice interaction powered by Google AI Studio (Gemini 2.5 & 3.6 Flash models).
  - Integrated Browser Web Speech API for real-time speech recognition and text-to-speech synthesis.
  - Custom Web Audio API sound synthesizer producing tactile HUD chimes and sound effects.

- ⚙️ **Task Automation & Real-Time Data Telemetry**
  - **Global Satellite News Monitor**: Live RSS feed aggregation covering technology, world news, business, and science.
  - **Financial Markets Monitor**: Real-time ticker metrics tracking S&P 500, NASDAQ, Dow Jones, Bitcoin, Ethereum, and Crude Oil.
  - **GPS Geolocation & Weather Briefing**: Automated reverse geocoding (City & Country) combined with Open-Meteo weather telemetry (temperature, wind speed, atmospheric conditions).

- 🧠 **Neural Long-Term Memory & Cloud Vault**
  - Key-value neural directive slots stored locally with JSON import/export capability.
  - Cross-device Cloud Vault sync endpoint for storing and retrieving executive memories remotely.

- 📷 **Multimodal Optical Vision Scanner**
  - Instant live camera capture and visual file upload directly to Gemini multimodal vision models.

- 🎭 **Executive AI Personas & Deep Reasoning**
  - Seamlessly toggle between **J.E.R.R.Y** (Executive Assistant), **Tactical Commander**, **Socratic Analyst**, and **Cyberpunk Operator** modes.
  - Optional Deep Reasoning toggle showing step-by-step chain-of-thought analysis.

- 📱 **Mobile & Tactile Haptic Support**
  - Full mobile viewport optimization with device frame permissions configured for microphone, camera, geolocation, and display-capture.
  - Haptic feedback integration (`navigator.vibrate`) on touch interactions.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Frontend HUD** | React 18, Vite, Tailwind CSS v4, Lucide Icons, Web Audio API, Web Speech API |
| **Backend Service** | Node.js, Express, `tsx` TypeScript runner, `esbuild` |
| **AI SDK & Models** | `@google/genai` SDK, Gemini 2.5 Flash, Gemini 3.6 Flash |
| **Data & Telemetry** | Open-Meteo Weather API, BigDataCloud Geolocation API, World RSS Feeds, LocalStorage, Cloud Vault API |

---

## 📁 Project Structure

```
JERRY/
├── src/                          # React Frontend Application
│   ├── components/               # UI Panels & Controls
│   │   ├── ChatPanel.tsx         # Executive Chat HUD & Multimodal Input
│   │   ├── NewsBriefingCard.tsx  # Satellite News Cards
│   │   ├── NeuralMemoryModal.tsx # Long-Term Directive Memory Manager
│   │   ├── SystemDiagnostics.tsx # System Telemetry HUD (CPU, Latency, RAM)
│   │   └── WorldMonitorModal.tsx # News & Market Monitor Overlay
│   ├── utils/                    # Audio Synthesizer & Sound Effects
│   │   └── audioEffects.ts       # Web Audio API Sound Generator & Haptics
│   ├── App.tsx                   # Master HUD Layout & State Engine
│   ├── main.tsx                  # React Application Entry Point
│   └── types.ts                  # Shared TypeScript Interfaces
├── server.ts                     # Express Server & Google AI Studio Backend Proxy
├── metadata.json                 # Frame Permissions & App Capabilities
├── package.json                  # Dependencies & npm scripts
├── .env.example                  # Environment Variables Template
└── README.md                     # Documentation
```

---

## 🔑 Obtaining & Configuring Your Google AI Studio API Key

J.E.R.R.Y requires a **Google AI Studio API Key** to power its Gemini reasoning models and multimodal features.

### Step 1: Get Your API Key
1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google Account.
3. Click on **"Get API Key"** in the top navigation bar.
4. Select or create a Google Cloud Project and click **"Create API Key in new project"**.
5. Copy your generated API Key string (`AIzaSy...`).

### Step 2: Configure Environment Variables
Create a `.env` file in the root directory of the project (refer to `.env.example`):

```bash
cp .env.example .env
```

Open `.env` and insert your API key:

```env
# Google AI Studio API Key (Server-side only — never exposed to client)
GEMINI_API_KEY="AIzaSyYourActualGoogleAIStudioKeyHere"

# Application Server Port (Default: 3000)
PORT=3000
```

> ⚠️ **Security Note**: `GEMINI_API_KEY` is loaded on the server side (`server.ts`) to proxy requests safely. Never prefix it with `VITE_` or hardcode it in frontend code.

---

## 🚀 Getting Started & Setup Guide

### 1. System Requirements
- **Node.js**: `v20.0.0` or higher
- **Package Manager**: `npm` (v10+), `yarn`, or `bun`

### 2. Installation Steps

```bash
# Clone the repository
git clone https://github.com/SR/JERRY.git
cd JERRY

# Install project dependencies
npm install
```

### 3. Running in Development Mode

Run the Express backend with Vite HMR middleware on port `3000`:

```bash
npm run dev
```

Open your browser and navigate to:
```
http://localhost:3000
```

### 4. Production Build & Execution

To test or deploy the production CommonJS bundle:

```bash
# Build Vite client assets and compile server.ts via esbuild
npm run build

# Start production server
npm start
```

---

## 📱 Android App Installation Options

J.E.R.R.Y is built as a Progressive Web Application (PWA) and WebAPK ready for native Android deployment.

### Option 1: 1-Tap PWA Android Install (Recommended)
1. Open the J.E.R.R.Y web application on your Android phone using **Google Chrome**, **Brave**, **Edge**, or **Samsung Internet**.
2. Tap the **"Android App"** button in the top header or bottom navigation bar.
3. Click **"INSTALL ANDROID APP NOW"** to trigger the native Android app installation prompt.
4. J.E.R.R.Y will be added to your Android home screen and app drawer as an independent, fullscreen app with offline shell support and vibration haptics.

### Option 2: Manual Chrome / Edge / Brave "Add to Home Screen"
1. Open J.E.R.R.Y in Chrome on your Android device.
2. Tap the 3 dots menu button (**⋮**) at the top right corner.
3. Tap **"Install app"** or **"Add to Home screen"**.
4. Confirm installation. The app will launch in full HUD mode without address bars.

### Option 3: Build a Standalone Signed Android `.APK` File
You can compile J.E.R.R.Y into a native signed Android APK using Google's **Bubblewrap CLI** (Trusted Web Activity):

```bash
# 1. Install Google Bubblewrap CLI globally
npm install -g @bubblewrap/cli

# 2. Initialize Android APK project from your deployed URL manifest
bubblewrap init --manifest=https://<YOUR-JERRY-HOST>/manifest.json

# 3. Build standalone signed APK for Android distribution
bubblewrap build
```

---

## 📡 API Endpoints Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/chat` | `POST` | Sends prompt, image payload, persona, and memory context to Gemini via `@google/genai` |
| `/api/tools/news` | `GET` | Fetches and parses global satellite news RSS feeds by topic (World, Tech, Business, Science) |
| `/api/tools/finance` | `GET` | Returns live financial market tickers, index quotes, and cryptocurrency prices |
| `/api/tools/geolocation-weather` | `GET` | Accepts `lat` & `lon` query params; returns reverse-geocoded location, weather, and local news |
| `/api/vault/sync` | `POST` | Saves neural memory slots to the server's in-memory cloud vault |
| `/api/vault/fetch` | `GET` | Retrieves saved cloud memory directives by vault ID |

---

## 📱 Permissions & Device Compatibility

J.E.R.R.Y is configured in `metadata.json` with permissions for desktop and mobile devices:

- 🎙️ `microphone` — Required for voice input & live speech recognition
- 📷 `camera` — Required for optical vision frame scanning
- 📍 `geolocation` — Required for localized weather & regional telemetry
- 🖥️ `display-capture` — Required for optical screen capture scanning

---

## 🗺️ Development Roadmap

- [x] Full-Stack Express + React HUD architecture
- [x] Integration with Google AI Studio Gemini SDK
- [x] Web Audio Synthesizer & Tactile Mobile Haptics
- [x] Multimodal Optical Camera & Image Analysis
- [x] GPS Geolocation & Weather Briefings
- [x] Cross-Device Neural Memory & Cloud Vault
- [ ] Smart-Home / IoT Automation Controller Integration
- [ ] Multi-user encrypted workspace vaults

---

## 👤 Author

Built with passion by **SR** — ECE undergraduate exploring artificial intelligence, robotics, and digital assistant design.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
