# Building FocusOS APK for Android

This guide will help you build a fully functional Android APK from this project.

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Android Studio** (latest version)
3. **Java JDK 17**
4. **npm or yarn**

## Step 1: Install Dependencies

\`\`\`bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/haptics @capacitor/status-bar @capacitor/splash-screen
\`\`\`

## Step 2: Build the Next.js App for Static Export

Add this to your `next.config.mjs`:

\`\`\`javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true
  }
}
export default nextConfig
\`\`\`

Then build:

\`\`\`bash
npm run build
\`\`\`

## Step 3: Initialize Capacitor

\`\`\`bash
npx cap init FocusOS com.focusos.launcher --web-dir=out
npx cap add android
\`\`\`

## Step 4: Copy Web Assets to Android

\`\`\`bash
npx cap copy android
npx cap sync android
\`\`\`

## Step 5: Copy Native Plugin Files

Copy the following files to their respective locations in `android/app/src/main/java/com/focusos/launcher/`:

- `FocusOSPlugin.java`
- `FocusOSAccessibilityService.java`
- `MainActivity.java`

Copy `AndroidManifest.xml` to `android/app/src/main/`

Copy `accessibility_service_config.xml` to `android/app/src/main/res/xml/`

## Step 6: Open in Android Studio

\`\`\`bash
npx cap open android
\`\`\`

## Step 7: Configure App Icon

1. In Android Studio, right-click `app/res` folder
2. Select **New > Image Asset**
3. Choose your FocusOS icon (recommended: 1024x1024 PNG)
4. Generate icons for all densities

## Step 8: Build APK

### Debug APK (for testing):
\`\`\`bash
cd android
./gradlew assembleDebug
\`\`\`

APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

### Release APK (for distribution):

1. Generate a signing key:
\`\`\`bash
keytool -genkey -v -keystore focusos-release-key.keystore -alias focusos -keyalg RSA -keysize 2048 -validity 10000
\`\`\`

2. Create `android/key.properties`:
\`\`\`
storePassword=your_store_password
keyPassword=your_key_password
keyAlias=focusos
storeFile=../focusos-release-key.keystore
\`\`\`

3. Build release APK:
\`\`\`bash
cd android
./gradlew assembleRelease
\`\`\`

APK location: `android/app/build/outputs/apk/release/app-release.apk`

## Step 9: Install on Device

### Via ADB:
\`\`\`bash
adb install app-debug.apk
\`\`\`

### Via Device:
1. Transfer APK to your phone
2. Enable "Install from unknown sources" in Settings
3. Open the APK file to install

## Step 10: Grant Permissions

After installation, you'll need to grant these permissions manually:

1. **Usage Access**: Settings > Apps > Special access > Usage access > FocusOS
2. **Accessibility**: Settings > Accessibility > FocusOS > Enable
3. **Default Launcher**: Press Home button > Select FocusOS > Always

## Features Working in APK

- [x] Fetch all installed apps from device
- [x] Display real app icons
- [x] Launch apps
- [x] Track app usage time (requires Usage Access permission)
- [x] Block apps during focus mode (requires Accessibility permission)
- [x] Work as home launcher (requires Default Launcher permission)
- [x] Haptic feedback
- [x] Persist settings locally

## Troubleshooting

### Apps not showing?
- Ensure Usage Access permission is granted

### App blocking not working?
- Ensure Accessibility service is enabled
- Check that FocusOS appears in Accessibility settings

### Not set as default launcher?
- Long press Home button and select FocusOS
- Or go to Settings > Apps > Default apps > Home app

### Build errors?
- Ensure Java JDK 17 is installed
- Run `./gradlew clean` before building
- Check Android Studio for SDK updates

## Updating the App

After making changes to the web code:

\`\`\`bash
npm run build
npx cap copy android
npx cap sync android
# Then rebuild in Android Studio
\`\`\`
\`\`\`

```json file="" isHidden
