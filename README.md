# Lingua

Lingua is an Expo / React Native language-learning app with Auth0 email-code and Google sign-in.

## Current features

- Six learning languages: Spanish, French, Japanese, Korean, German, and Mandarin Chinese.
- Home dashboard with the selected language, current lesson, daily XP, and streak.
- Lesson and practice lists, lesson details, and locally saved completion state. Every lesson can be opened; the lock icon is visual only.
- Animated bottom navigation for Home, Learn, AI Teacher, Chat, and Profile.
- PostHog screen and language-selection events.

AI Teacher and Chat are placeholder screens. Lesson activities and audio teaching prompts are defined in the data, but the activity player and live AI sessions are not implemented yet. Progress is stored on the device and scoped to the Auth0 user ID; it does not sync across devices.

If local learning data cannot be read, the app offers a retry and an explicit reset of the affected store. Because a corrupted store cannot be separated by user, resetting it removes that store's language selections or lesson progress for every account on the device.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/app/` | Expo Router screens and navigation |
| `src/components/` | Shared screen UI |
| `data/` and `types/` | Typed languages, units, lessons, activities, and AI prompts |
| `store/` | Zustand state persisted through AsyncStorage |
| `constants/images.ts` | Centralized image sources |
| `prompt_material/` | Original design references |

## Auth0 setup

The Auth0 application must be **Native**. The public Domain and Client ID are configured in `app.json` and `src/lib/auth0.ts`. Never add the Client Secret to the mobile app.

In Auth0 **Applications → Applications → Duolingo → URLs** (or **Settings → Application URIs** in the older dashboard), add both URLs below, separated by commas, to **Allowed Callback URLs** and **Allowed Logout URLs**, then save. Keep any existing URLs already listed there:

```text
com.inzhener83.lingua.auth0://dev-wexjge2j4y5ro6m6.us.auth0.com/ios/com.inzhener83.lingua/callback
com.inzhener83.lingua.auth0://dev-wexjge2j4y5ro6m6.us.auth0.com/android/com.inzhener83.lingua/callback
```

For email codes, enable **Authentication → Passwordless → Email** for this application and enable **Passwordless OTP** under the application's **Advanced Settings → Grant Types**. The app requests codes rather than links. Enable the Google connection for this application before using its button. If its connection name differs from Auth0's default, update `src/lib/auth0.ts`.

Auth0 SDK 6 requires Android 8.0 (API 26) or newer. The local Expo config plugin in `plugins/withAuth0AndroidMinSdk.js` sets that minimum during prebuild.

## Run on a device

1. Install dependencies: `npm ci`.
2. Create an Android development build: `npx eas-cli@latest build --platform android --profile development`. EAS may first ask you to log in and link the project. A local Android emulator with the Android SDK installed can also use `npx expo run:android`.
3. If you used EAS Build, install the resulting APK on your device.
4. Start Metro: `npx expo start --dev-client`.
5. Open the installed Lingua development build and connect it to Metro.

`react-native-auth0` contains native code, so Expo Go cannot run this version of the app. Rebuild the development client whenever native packages or app configuration change.

## Analytics

`src/lib/posthog.ts` contains the public PostHog project token and US ingestion host. To use another project, set `EXPO_PUBLIC_POSTHOG_TOKEN` and `EXPO_PUBLIC_POSTHOG_HOST` in `.env.local` (see `.env.example`). Set `EXPO_PUBLIC_POSTHOG_ENABLED=false` to disable analytics for an isolated build. These variables are embedded in the app; do not put private API keys in them.

## Stream setup

The API route `POST /api/stream-token` verifies the signed-in user with Auth0, creates their Stream user if needed, and issues a one-hour Stream user token. Set `STREAM_API_KEY` and `STREAM_API_SECRET` in `.env.local` for local development. Keep the secret on the API server. Never prefix it with `EXPO_PUBLIC_` or put it in `app.json`.

In the mobile development build, open **Learn → a lesson → Start AI call**. Choose **Stream only** to call without the AI teacher. The API allocates the call ID before creating the audio-only call, so the app can clean up even if the create response is lost. The screen identifies the active call mode before you unmute. Local phrase practice is available outside the call.

Deploy the API routes and set `EXPO_PUBLIC_STREAM_API_ORIGIN` to their HTTPS origin when building the production app. Leave it empty to use Metro's API routes during local development. Set the Stream credentials as server environment secrets on the API host. The Stream Video SDK and its native WebRTC dependencies require a development build for local testing.

## Run the AI teacher locally

The Python service in `vision-agent/` joins the Stream call created for the selected lesson. It uses OpenAI Realtime for voice, speaks English for directions and feedback, gives Russian translations and explanations, and demonstrates phrases in the target language.

1. Keep the existing Stream credentials in the repository's `.env.local` or `.env`. Add `OPENAI_API_KEY` and `VISION_AGENT_SERVICE_TOKEN` to the same file. Generate a service token with `openssl rand -hex 32`. The app server and Python service use the same service token to authenticate session requests.
2. From the repository root, start the teacher with `uv run --project vision-agent --locked vision-agent/agent.py serve --host 127.0.0.1 --port 8000`. The first run may download the SDK's speech detection model. Check `http://127.0.0.1:8000/ready`.
3. Add `VISION_AGENT_URL=http://127.0.0.1:8000` to the same environment file and restart Metro. In Lingua, select a lesson and tap **Start AI call**. The Expo server sends the new call ID to the teacher service. Tap **Unmute** to answer the teacher.

Without `VISION_AGENT_URL`, Lingua reports a Stream-only call. When hosting the services separately, use an HTTPS Python service URL reachable by the Expo server and set the service token on both servers. The Python service limits each learner to one active AI call per process. Keep `OPENAI_API_KEY` on the Python server.

## Android emulator DNS troubleshooting

If an Android emulator cannot resolve Auth0 and requests fail with `Fetch request has been canceled`, restart it with explicit DNS servers:

```bash
"$ANDROID_HOME/emulator/emulator" -avd Pixel_10 -dns-server 1.1.1.1,8.8.8.8
```

Set `ANDROID_HOME` to your installed Android SDK path and replace `Pixel_10` with your emulator name. If Metro runs on port 8081 but the emulator cannot connect, run `"$ANDROID_HOME/platform-tools/adb" reverse tcp:8081 tcp:8081`. See the [Android emulator DNS guide](https://developer.android.com/studio/run/emulator-networking-dns).

## Checks

- `npm run lint`
- `npm run typecheck`
