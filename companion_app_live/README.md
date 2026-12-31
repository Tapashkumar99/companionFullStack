# Companion Project - React Native

## 🌟 Project Overview
This is a React Native project bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

## 📝 Development Workflow

### Important Notes
⚠️ **Repository Guidelines:**
- All development work should be based on `companion_live` branch
- Never make direct changes to `companion_live` branch
- Always create a new branch for your work
- Pull from `companion_live` before starting new work
- Contact project owner before merging (email: your.companions.co@gmail.com)

## 🚀 Getting Started

>**Note**: Complete the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions before proceeding.

### Step 1: Start Metro Server
First, start **Metro**, the JavaScript bundler:
```bash
# using npm
npm start
# OR using Yarn
yarn start
```

### Step 2: Start Application
In a new terminal, run:

#### For Android
```bash
# using npm
npm run android
# OR using Yarn
yarn android
```

#### For iOS
```bash
# using npm
npm run ios
# OR using Yarn
yarn ios
```

You should see your app running in your Android Emulator or iOS Simulator if everything is configured correctly.

### Step 3: Modifying the App
1. Open `App.tsx` in your editor
2. For **Android**: 
   - Press <kbd>R</kbd> twice or
   - Select **"Reload"** from Developer Menu (<kbd>Ctrl</kbd> + <kbd>M</kbd> on Window/Linux, <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> on macOS)
3. For **iOS**: 
   - Press <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in iOS Simulator

## 🔄 Development Process
1. Clone the repository:
```bash
git clone [repository-url]
cd [project-name]
```

2. Create feature branch:
```bash
git checkout companion_live
git pull origin companion_live
git checkout -b feature/your-feature-name
```

3. Install dependencies:
```bash
npm install
# OR
yarn install
```

4. Make your changes and test thoroughly

5. Create pull request for review

## 🛠️ Troubleshooting
If you encounter issues:
1. Check the [Troubleshooting Guide](https://reactnative.dev/docs/troubleshooting)
2. Clean and rebuild:
```bash
# For Android
cd android && ./gradlew clean
cd .. && npm run android

# For iOS
cd ios && pod install
cd .. && npm run ios
```

## 📚 Learn More
- [React Native Website](https://reactnative.dev)
- [Getting Started](https://reactnative.dev/docs/environment-setup)
- [Learn the Basics](https://reactnative.dev/docs/getting-started)
- [Blog](https://reactnative.dev/blog)
- [`@facebook/react-native`](https://github.com/facebook/react-native)

## 🤝 Contributing
1. Follow branch naming conventions:
   - Features: `feature/name`
   - Bugfixes: `bugfix/description`
   - Hotfixes: `hotfix/description`
2. Write clear commit messages
3. Test thoroughly before creating PR
4. Request review from appropriate team members

## 📞 Support
- Technical issues: Create a GitHub issue
- Project questions: your.companions.co@gmail.com

---
✨ **Happy Coding!** Remember to always pull from `companion_live` before starting new work.
