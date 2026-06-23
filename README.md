# TiKozeLakay Mobile

React Native app built with Expo SDK 55.

## Prerequisites

- Node.js 18+
- [Expo Go](https://expo.dev/go) on your phone (for QR code testing), or Android/iOS emulator
- The [TiKozeLakay backend](https://github.com/OxxAIDupuyRony/TiKozeLakayBackend) running locally

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env` file at the project root:

```env
EXPO_PUBLIC_API_URL=http://YOUR_MACHINE_IP:8000/api
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your_google_web_client_id
```

Replace `YOUR_MACHINE_IP` with your local IP address:

```bash
# Mac
ipconfig getifaddr en0
```

### 3. Start the backend

See the [backend repo](https://github.com/OxxAIDupuyRony/TiKozeLakayBackend) for setup instructions. It must be running on port `8000` before launching the app.

### 4. Start the app

```bash
npx expo start
```

Then:
- Press `a` to open on Android emulator
- Press `i` to open on iOS simulator
- Scan the QR code with Expo Go on a physical device (must be on the same Wi-Fi as your machine)

## Building an APK for testing

```bash
eas build --profile preview --platform android
```

Before building, update `eas.json` → `build.preview.env.EXPO_PUBLIC_API_URL` to point to your backend.

The build runs on Expo's servers and produces a shareable download link.

## Project structure

```
src/
  app/          # Screens (file-based routing via expo-router)
  components/   # Reusable UI components
  contexts/     # Auth context
  services/     # API calls
  constants/    # Theme, colors, config
  utils/        # Token storage
```

## Demo credentials (local backend only)

```
Username: super
Password: admin@pass
```
