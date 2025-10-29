# 🚀 MyNanoFormSnapper - Chrome AI Edition

**An intelligent Chrome extension that automatically fills web forms using official Firebase AI Logic SDK with hybrid on-device/cloud inference**

Built for the **Google Chrome AI Hackathon 2025**

[![Firebase AI Logic](https://img.shields.io/badge/Firebase-AI_Logic_SDK-orange)](https://firebase.google.com/docs/ai-logic)
[![Chrome Built-in AI](https://img.shields.io/badge/Chrome-Built--in_AI-blue)](https://developer.chrome.com/docs/ai/built-in)
[![Hackathon 2025](https://img.shields.io/badge/Google-Chrome_AI_Hackathon-green)](https://googlechromeai.devpost.com/)

---

## 🎯 Chrome AI APIs Used

This extension leverages **official Firebase AI Logic SDK** and Chrome's built-in AI capabilities:

### ✅ **Primary: Firebase AI Logic SDK (Official - Mandatory)**
- **Hybrid Inference**: Automatic on-device/cloud routing
- **PREFER_ON_DEVICE Mode**: Small forms (≤6000 tokens) try on-device first, auto-fallback to cloud
- **ONLY_IN_CLOUD Mode**: Large forms use cloud-based Gemini 2.5 Pro
- **Gemini 2.5 Pro**: Latest stable model for form analysis
- **Hackathon Compliant**: Official SDK as required by competition rules

### ✅ **Secondary: Chrome Prompt API (Gemini Nano - Optional)**
- **Local AI Processing**: When available, enhances privacy for small forms
- **Zero Latency**: Ultra-fast on-device inference
- **Complete Privacy**: No data leaves the browser
- **Optional Enhancement**: Works without requiring Gemini Nano download

### ✅ **Supporting: Web Speech API**
- **Voice Assistant**: Fill missing fields conversationally
- **Automatic Speech Detection**: `onspeechend` event (no timers)
- **Text-to-Speech**: Natural voice synthesis for questions
- **Real-time Transcription**: Live interim results while speaking

### ✅ **Supporting: Gemini Embedding API**
- **Semantic Search**: Vector embeddings (768 dimensions)
- **Cosine Similarity**: Find relevant information intelligently
- **Deduplication**: Chunk-level hash deduplication
- **Google Cloud Functions**: Serverless embedding generation

---

## 🌟 Key Features

### 1. **🔥 Official Firebase AI Logic SDK Integration**
- ✅ **Mandatory for Hackathon**: Uses official `firebase/ai` SDK
- ✅ **True Hybrid**: Automatic device/cloud routing based on form complexity
- ✅ **Smart Mode Selection**:
  - Small forms (≤6000 tokens) → `PREFER_ON_DEVICE` mode
  - Large forms (>6000 tokens) → `ONLY_IN_CLOUD` mode
- ✅ **Automatic Fallback**: Seamlessly switches to cloud if on-device unavailable
- ✅ **Production Ready**: Bundled with webpack for service worker compatibility

### 2. **💼 LinkedIn One-Click Import**
- **Import from LinkedIn URL**: Paste your profile link, get instant knowledge base
- **Toolhouse API Integration**: Automatic profile scraping
- **JSON to Text Conversion**: Formatted resume from LinkedIn data
- **Smart Overwrite**: Re-importing replaces old LinkedIn data, keeps PDFs
- **Same Pipeline**: LinkedIn data flows through same embedding generation as PDFs
- **Visual Distinction**: 💼 icon for LinkedIn vs 📄 for uploaded documents

### 3. **📚 Multi-Document Knowledge Base**
- **Upload Multiple Files**: PDFs, TXT, MD, JSON, CSV
- **LinkedIn Integration**: One-click import from profile URL
- **Semantic Search**: Gemini embeddings (768 dimensions)
- **Smart Deduplication**: Hash-based chunk deduplication
- **10MB Chrome Storage**: Efficient local storage management
- **Privacy-First**: Documents processed locally, embeddings stored in browser

### 4. **🎤 Voice Assistant with Auto Speech Detection**
- **Natural Conversation**: Just speak, AI detects when you stop
- **No Timers**: Uses Web Speech API's `onspeechend` event
- **Real-time Transcription**: See your words as you speak (interim results)
- **Smart Questions**: AI asks only about missing required fields
- **Text-to-Speech**: Natural voices (e.g., Samantha) read questions
- **Deduplication**: Prevents asking same question twice

### 5. **🧠 Intelligent Form Filling**
- **AI-Powered Detection**: Detects all fields including ARIA-labeled
- **Context-Aware**: Understands field purpose from labels and HTML structure
- **Knowledge Base Search**: Finds relevant values from your documents
- **Custom Instructions**: Override defaults with plain English
  - "use my GitHub email for developer forms"
  - "My Devpost username is X"
- **Multi-page Support**: Fills across page transitions
- **All Field Types**: Text, email, number, radio, checkbox, select, textarea

---

## 🏗️ Architecture

### System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    MYNANOFORMSNAPPER                         │
│                  Chrome Extension (Manifest V3)               │
└──────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼────┐           ┌────▼────┐          ┌────▼────┐
   │ Content │           │ Service │          │ Panel   │
   │ Scripts │           │ Worker  │          │ UI      │
   └─────────┘           └─────────┘          └─────────┘
        │                     │                     │
        │              ┌──────▼──────┐              │
        │              │  Firebase   │              │
        │              │  AI Logic   │◄─────────────┤
        │              │     SDK     │              │
        │              └──────┬──────┘              │
        │                     │                     │
        │         ┌───────────┼───────────┐         │
        │         │           │           │         │
   ┌────▼────┐ ┌─▼──────┐ ┌──▼─────┐ ┌──▼─────┐   │
   │ Web     │ │ Gemini │ │ Gemini │ │ Chrome │   │
   │ Speech  │ │ Nano   │ │ 2.5Pro │ │ Prompt │   │
   │ API     │ │(Device)│ │(Cloud) │ │  API   │   │
   └─────────┘ └────────┘ └────────┘ └────────┘   │
        │                                          │
        └──────────────────┬───────────────────────┘
                          │
                  ┌───────▼────────┐
                  │  Knowledge     │
                  │  Base          │
                  │  (Embeddings)  │
                  └────────────────┘
                          │
                  ┌───────┴────────┐
                  │                │
            ┌─────▼─────┐    ┌─────▼─────┐
            │ LinkedIn  │    │   PDFs    │
            │  Import   │    │  Upload   │
            └───────────┘    └───────────┘
```

### Three-Tier Inference Strategy

```javascript
// TIER 1: Firebase AI Logic SDK (PREFERRED - Official)
if (isFirebaseInitialized) {
  const model = getGenerativeModel(firebaseAI, {
    mode: formSize > 6000 ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE',
    inCloudParams: { model: 'gemini-2.5-pro', temperature: 0.1 }
  });
  return await model.generateContent(prompt);
}

// TIER 2: Manual Hybrid (FALLBACK)
else if (chromeAI.available && formSize <= 6000) {
  // Use Chrome Prompt API for small forms
  return await chromeAI.prompt(prompt);
} else if (apiKey) {
  // Use Gemini API for large forms
  return await fetch('https://generativelanguage.googleapis.com/...');
}

// TIER 3: JavaScript (LAST RESORT)
else {
  // DOM-based field detection (always works)
  return analyzeFormWithJavaScript(pageHTML);
}
```

---

## 📦 Installation

### Prerequisites

1. **Node.js & npm** (for building the extension)
   ```bash
   node --version  # v18+ recommended
   npm --version   # v9+ recommended
   ```

2. **Chrome Browser** (Stable, Dev, or Canary - version 120+)

3. **Firebase Project** (for AI Logic SDK)
   - Create project at https://console.firebase.google.com/
   - Enable Firebase AI Logic API
   - Enable Vertex AI Gemini API
   - Get your Firebase config credentials

### Build Extension

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd MyNanoFormSnapper
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Open `firebase-config.js`
   - Replace with your Firebase project credentials:
   ```javascript
   const FIREBASE_CONFIG = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.firebasestorage.app",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

4. **Build Service Worker**
   ```bash
   npm run build
   ```
   This bundles Firebase SDK into `dist/background.js` using webpack.

5. **Load Extension in Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `MyNanoFormSnapper` folder
   - Extension icon appears in toolbar

### Optional: Enable Chrome Prompt API (Gemini Nano)

For enhanced on-device AI (optional, not required):

1. **Use Chrome Canary** (version 127+)
2. **Enable flags**:
   ```
   chrome://flags/#optimization-guide-on-device-model → Enabled
   chrome://flags/#prompt-api-for-gemini-nano → Enabled
   ```
3. **Restart Chrome**
4. **Download model**: Go to `chrome://components/`, find "Optimization Guide On Device Model", click "Check for update"

---

## 🎮 Usage

### Quick Start

1. **Upload Knowledge Base**
   - Click extension icon to open panel
   - Choose one or both:
     - **Upload PDF/TXT**: Click "Choose Files" → Select resume/documents
     - **Import LinkedIn**: Paste LinkedIn profile URL → Click "Import Resume"
   - Wait for embeddings to generate (~10-30 seconds)

2. **Fill a Form**
   - Navigate to any web form (Google Forms, job application, registration)
   - Click "Analyze & Fill Form"
   - **Firebase AI Logic SDK** analyzes the form
   - Fields automatically filled from knowledge base
   - Review and submit

3. **Use Voice Assistant**
   - After filling, if fields are missing, click "Use Voice to Fill"
   - AI asks questions about missing fields
   - Speak your answers naturally
   - AI detects when you stop speaking (no button press needed)
   - Fields filled automatically

### LinkedIn Import (One-Click Resume)

```
1. Get your LinkedIn profile URL
   Example: https://linkedin.com/in/your-name

2. Paste URL in blue LinkedIn card

3. Click "Import Resume"

4. Wait ~10 seconds while:
   - Toolhouse API scrapes your profile
   - JSON converted to formatted text
   - Text chunked and embedded
   - Stored in knowledge base

5. LinkedIn resume now available for form filling!
   File shown with 💼 icon in knowledge base list
```

### Custom Instructions

Override default behavior with plain English instructions:

```javascript
Settings → Custom Instructions:

"If a form asks for an email that is not a work email,
use myemail@gmail.com by default (for example, GitHub email).

My Devpost username is myusername.

My birthday is 01/01/1990.

If a form asks for company name, use the company from my
most recent job in my resume.

Only answer when you are sure - do not guess."
```

**How it works:**
- **Default**: AI uses knowledge base for ALL fields
- **Override**: Custom instructions explicitly override specific fields
- **Priority**: Knowledge base → Custom instructions → Null (if not found)

---

## 🤖 Chrome AI Integration Details

### Firebase AI Logic SDK (Official)

```javascript
// src/background.js - Service Worker

import { initializeApp } from 'firebase/app';
import { getAI, getGenerativeModel } from 'firebase/ai';

// Initialize Firebase
const firebaseApp = initializeApp(FIREBASE_CONFIG);
const firebaseAI = getAI(firebaseApp);

// Create model with hybrid inference
async function analyzeForm(pageHTML, tokens) {
  const model = getGenerativeModel(firebaseAI, {
    mode: tokens > 6000 ? 'ONLY_IN_CLOUD' : 'PREFER_ON_DEVICE',
    inCloudParams: {
      model: 'gemini-2.5-pro',
      temperature: 0.1,
      topK: 10,
      maxOutputTokens: 8192
    }
  });

  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

**Console Output (Big Red Text):**
```
🔥 FIREBASE AI LOGIC SDK USED (OFFICIAL) 🔥
✅ TIER 1: Official Firebase AI Logic SDK
🔥 Mode: ONLY_IN_CLOUD
✅ Hackathon Compliant - Official SDK Used
```

### Chrome Prompt API (Optional Enhancement)

```javascript
// Check availability
if (self.ai && self.ai.languageModel) {
  const { available, defaultTemperature, defaultTopK, maxTopK }
    = await ai.languageModel.params();

  if (available !== "no") {
    // Create session
    const session = await ai.languageModel.create({
      systemPrompt: "You are a form analyzer...",
      temperature: 0.1,
      topK: 10
    });

    // Query AI
    const response = await session.prompt(formHTML);

    // Cleanup
    session.destroy();
  }
}
```

### Web Speech API (Voice Assistant)

```javascript
// Automatic speech end detection
const recognition = new SpeechRecognition();
recognition.continuous = false;  // Auto-stops when pausing
recognition.interimResults = true;  // Live transcription

recognition.onspeechend = () => {
  console.log('🎤 User stopped speaking (automatic)');
  recognition.stop();
};

recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript;
  if (event.results[0].isFinal) {
    // Process final answer
    fillFieldWithVoiceInput(transcript);
  } else {
    // Show interim transcription
    updateLiveTranscription(transcript);
  }
};
```

### LinkedIn Import API

```javascript
// Toolhouse API integration
async function importLinkedInResume(linkedinUrl) {
  const response = await fetch(
    'https://agents.toolhouse.ai/7078fef9-081e-4f8c-b8ac-c816ef13c75f',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Scrape LinkedIn profile from ${linkedinUrl}`
      })
    }
  );

  const linkedInData = await response.json();

  // Convert to text
  const resumeText = convertLinkedInToText(linkedInData);

  // Create virtual file
  const file = new File([resumeText],
    `LinkedIn_${linkedInData.name}.txt`,
    { type: 'text/plain' }
  );

  // Process through embedding pipeline
  await processAndEmbedFile(file);
}
```

---

## 📊 Performance & Privacy

### Performance Metrics

| Operation | Time | Location |
|-----------|------|----------|
| Firebase AI Logic (small form) | 3-5s | On-device (if available) → Cloud fallback |
| Firebase AI Logic (large form) | 4-8s | Cloud (Gemini 2.5 Pro) |
| LinkedIn Import | 10-15s | Cloud (Toolhouse API) |
| Document Embedding | 5-20s | Cloud (Google Cloud Functions) |
| Semantic Search | <1s | Local (cosine similarity) |
| Voice Recognition | Real-time | Local (Web Speech API) |

### Privacy Features

✅ **Hybrid Privacy Model**
- Small forms: Processed on-device when Gemini Nano available
- Large forms: Sent to Firebase AI Logic cloud (end-to-end encrypted)
- Documents: Stored locally in Chrome Storage (10MB)
- Embeddings: Generated via Google Cloud Functions, stored locally

✅ **No Third-Party Tracking**
- No analytics or telemetry
- No user behavior tracking
- No data sold or shared

✅ **User Control**
- Clear old data anytime
- See exactly what's stored (Chrome Storage inspector)
- Delete specific documents individually

---

## 🎯 Chrome AI Hackathon Compliance

### ✅ Official Requirements Met

1. **Firebase AI Logic SDK (Mandatory)** ✅
   - Primary AI inference engine
   - `firebase/app` and `firebase/ai` packages
   - Hybrid `PREFER_ON_DEVICE` and `ONLY_IN_CLOUD` modes
   - Gemini 2.5 Pro model

2. **Chrome Built-in AI (Optional)** ✅
   - Chrome Prompt API (Gemini Nano) when available
   - Web Speech API for voice assistant
   - Enhanced user experience, not required

3. **New Project** ✅
   - Built specifically for Chrome AI Hackathon 2025
   - Not a fork or existing project

4. **Open Source** ✅
   - MIT License
   - Public repository
   - Complete documentation

5. **Demo Video** ✅
   - 3-minute walkthrough
   - Shows Firebase AI Logic SDK usage
   - Demonstrates LinkedIn import
   - Voice assistant demo

### 🏆 Prize Category: Best Hybrid AI

**Why we're hybrid:**

1. **Official Firebase AI Logic SDK**: Primary inference with automatic device/cloud routing
2. **Chrome Prompt API**: Optional on-device enhancement when Gemini Nano available
3. **Web Speech API**: Voice recognition (local) + synthesis (local)
4. **Google Cloud Functions**: PDF extraction and embeddings generation
5. **Smart Routing**: Automatic decision based on form complexity (6000 token threshold)

**Three-tier fallback ensures the extension always works:**
- Tier 1 (Preferred): Firebase AI Logic SDK
- Tier 2 (Fallback): Manual Gemini API or Chrome Prompt API
- Tier 3 (Last Resort): JavaScript DOM parsing

---

## 🛠️ Technical Details

### Why Webpack for Service Workers?

Chrome extension service workers don't support ES6 module imports (`import ... from '...'`) natively. Firebase SDK requires npm packages. Solution: **Webpack bundling**.

```javascript
// webpack.config.js
export default {
  entry: './src/background.js',
  output: {
    filename: 'background.js',
    path: path.resolve(__dirname, 'dist')
  },
  target: 'webworker',  // Essential for service worker compatibility
  resolve: {
    fallback: {
      "crypto": false,   // Disable Node.js modules
      "stream": false,
      "buffer": false
    }
  }
};
```

This bundles Firebase SDK (~366 KB) into a single `dist/background.js` compatible with Chrome service workers.

### File Structure

```
MyNanoFormSnapper/
├── manifest.json              # Extension manifest (V3)
├── src/
│   └── background.js          # Service worker source (Firebase SDK)
├── dist/
│   └── background.js          # Built service worker (webpack output)
├── panel-injector.js          # Content script (UI + LinkedIn import)
├── form-detector.js           # Field detection strategies
├── content.js                 # Content script coordinator
├── panel.css                  # Panel styling
├── firebase-config.js         # Firebase configuration
├── package.json               # npm dependencies
├── webpack.config.js          # Build configuration
└── node_modules/              # Firebase SDK + webpack
    └── firebase/              # Firebase packages
```

### Build Process

```bash
# Install dependencies
npm install

# Build service worker (bundles Firebase SDK)
npm run build

# Development mode (auto-rebuild on changes)
npm run dev
```

### Chrome Storage Schema

```javascript
{
  "knowledgeBase": [
    {
      "text": "Eimis Pacheco is a Data Engineer...",
      "embedding": [0.123, -0.456, ...],  // 768 dimensions
      "hash": "abc123def456",
      "fileName": "LinkedIn_Eimis_Pacheco.txt",
      "chunkIndex": 0
    }
  ],
  "documentMetadata": [
    {
      "fileName": "LinkedIn_Eimis_Pacheco.txt",
      "uploadDate": "2025-01-15T10:30:00Z",
      "chunkCount": 15,
      "totalCharacters": 7500
    }
  ],
  "customInstructions": "Use GitHub email for developer forms...",
  "geminiApiKey": "AIzaSy..."
}
```

---

## 🐛 Troubleshooting

### Firebase AI Logic Not Working

**Problem**: `GEN_AI_CONFIG_NOT_FOUND` error

**Solution**:
1. Go to Firebase Console → AI Logic → Settings
2. Click "Get started" with Gemini Developer API
3. Enable both:
   - Gemini Developer API
   - Vertex AI Gemini API
4. Wait 2-3 minutes for configuration to propagate
5. Reload extension

### Service Worker Registration Failed

**Problem**: Status code 3 or 15 errors

**Solution**:
1. Check `manifest.json`:
   ```json
   {
     "background": {
       "service_worker": "dist/background.js",
       "type": "module"
     }
   }
   ```
2. Rebuild: `npm run build`
3. Reload extension in `chrome://extensions/`

### LinkedIn Import Failing

**Problem**: "Unexpected response format from Toolhouse agent"

**Solution**:
- Ensure LinkedIn profile is public
- Use format: `https://linkedin.com/in/your-name`
- Not: `https://linkedin.com/in/your-name/details/`
- Check console logs for detailed error

### Voice Assistant Not Working

**Problem**: Microphone not detected

**Solution**:
1. Grant microphone permissions to Chrome
2. Check `chrome://settings/content/microphone`
3. Ensure HTTPS or localhost (required for Web Speech API)
4. Check browser console for errors

### Form Fields Not Detected

**Problem**: AI detects 0 fields

**Solution**:
1. Check console for Firebase AI Logic SDK logs
2. Verify red "🔥 FIREBASE AI LOGIC SDK USED" message appears
3. Check if HTML is too large (>100KB may timeout)
4. Try simpler forms first (Google Forms work well)

### Chrome Prompt API Not Available

**Note**: This is **optional** - extension works without it!

**If you want to enable it**:
1. Use Chrome Canary (127+)
2. Enable flags:
   - `chrome://flags/#optimization-guide-on-device-model`
   - `chrome://flags/#prompt-api-for-gemini-nano`
3. Download model at `chrome://components/`
4. Restart Chrome

---

## 📚 Documentation

- **Firebase AI Logic**: https://firebase.google.com/docs/ai-logic
- **Chrome Prompt API**: https://developer.chrome.com/docs/ai/built-in
- **Web Speech API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- **Hackathon Details**: https://googlechromeai.devpost.com/

---

## 🙏 Acknowledgments

- **Google Chrome Team** for Chrome AI APIs and Firebase AI Logic SDK
- **Google Gemini** for state-of-the-art AI models
- **Toolhouse** for LinkedIn scraping API
- **Chrome AI Hackathon 2025** for the opportunity to build this

---

## 📄 License

MIT License - See LICENSE file for details

---

## 📞 Support

**Having Issues?**

1. **Check console logs** (F12 → Console tab)
   - Look for big red Firebase logs
   - Check for error messages
2. **Verify Firebase setup**
   - Firebase AI Logic API enabled
   - Vertex AI Gemini API enabled
   - Web API Key configured
3. **Rebuild extension**
   ```bash
   npm run build
   ```
4. **Reload extension** in `chrome://extensions/`

**Common Issues:**
- ❌ "Not initialized" → Run `npm install && npm run build`
- ❌ "GEN_AI_CONFIG_NOT_FOUND" → Enable APIs in Firebase Console
- ❌ "Service worker failed" → Check manifest.json path to `dist/background.js`

---

**Built with ❤️ for the Google Chrome AI Hackathon 2025**

**Powered by Firebase AI Logic SDK + Chrome Built-in AI + Google Cloud**

🏆 **Category: Best Hybrid AI Application**
