#!/bin/bash

# FocusOS APK Build Script
# Run this script to build the Android APK

set -e

echo "==================================="
echo "FocusOS APK Build Script"
echo "==================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "\n${YELLOW}Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

if ! command -v npx &> /dev/null; then
    echo -e "${RED}npx is not available. Please install Node.js 18+${NC}"
    exit 1
fi

echo -e "${GREEN}Prerequisites check passed!${NC}"

# Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
npm install

# Install Capacitor if not present
if [ ! -d "node_modules/@capacitor/core" ]; then
    echo -e "\n${YELLOW}Installing Capacitor...${NC}"
    npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/haptics @capacitor/status-bar @capacitor/splash-screen
fi

# Build Next.js app
echo -e "\n${YELLOW}Building Next.js app for static export...${NC}"
npm run build

# Initialize Capacitor if not already done
if [ ! -f "capacitor.config.json" ] && [ ! -f "capacitor.config.ts" ]; then
    echo -e "\n${YELLOW}Initializing Capacitor...${NC}"
    npx cap init FocusOS com.focusos.launcher --web-dir=out
fi

# Add Android platform if not present
if [ ! -d "android" ]; then
    echo -e "\n${YELLOW}Adding Android platform...${NC}"
    npx cap add android
fi

# Copy web assets
echo -e "\n${YELLOW}Copying web assets to Android...${NC}"
npx cap copy android
npx cap sync android

echo -e "\n${GREEN}==================================="
echo "Build preparation complete!"
echo "==================================="
echo -e "${NC}"
echo "Next steps:"
echo "1. Open Android Studio: npx cap open android"
echo "2. Wait for Gradle sync to complete"
echo "3. Build > Build Bundle(s) / APK(s) > Build APK(s)"
echo ""
echo "Or build from command line:"
echo "  cd android && ./gradlew assembleDebug"
echo ""
echo "APK will be at: android/app/build/outputs/apk/debug/app-debug.apk"
