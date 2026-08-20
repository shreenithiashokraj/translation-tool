# Lingua Bridge — Language Translation Tool

A full-stack language translation web app built for **CodeAlpha's Artificial Intelligence Internship — Task 1**.

Type text, pick a source and target language, and get an instant translation — powered by a free, keyless translation API by default.

---

## ✨ Features

- Clean, responsive, custom-designed UI (no templates)
- 30+ supported languages, with auto-detect for the source language
- One-click **swap** between source and target language
- **Copy to clipboard** and **text-to-speech (Listen)** for the translated result
- Live character counter with a 500-character request cap
- Backend input validation (empty text, identical languages, over-length text)
- Friendly, specific error messages instead of silent failures
- Rate limiting on the API to prevent abuse
- Live backend connection indicator in the top bar
- Works out of the box with **no API key** (uses the free MyMemory Translation API); can be switched to Google Cloud Translation with one `.env` flag

---

## 🛠 Technology Stack

| Layer     | Technology                                   |
|-----------|-----------------------------------------------|
| Frontend  | HTML5, CSS3, Vanilla JavaScript (no framework needed) |
| Backend   | Node.js, Express.js                          |
| Translation | [MyMemory Translation API](https://mymemory.translated.net/doc/spec.php) (free, no key) — optional Google Cloud Translation API |
| Other     | Axios, CORS, dotenv, express-rate-limit      |

No database is required for this project — translation is a stateless request/response flow.

---

## 📁 Folder Structure

```
translation-tool/
├── backend/
│   ├── routes/
│   │   ├── translate.js       # POST /api/translate
│   │   └── languages.js       # GET /api/languages
│   ├── server.js              # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── package.json                # optional root convenience scripts
├── .gitignore
└── README.md
```

---

## ✅ Prerequisites

Install these on your Windows machine before starting:

1. **Node.js** (v18 or later) — download from [nodejs.org](https://nodejs.org/) and install. This also installs `npm`.
2. **VS Code** (recommended) — [code.visualstudio.com](https://code.visualstudio.com/)
3. A modern browser (Chrome, Edge, Firefox)

Check your install by opening **Command Prompt** or **PowerShell** and running:

```
node -v
npm -v
```

You should see version numbers, not an error.

---

## 🚀 Installation & Running (Windows)

### 1. Extract the ZIP and open in VS Code
Unzip the project, then in VS Code: `File → Open Folder…` → select the `translation-tool` folder.

### 2. Configure environment variables
Inside the `backend` folder, copy `.env.example` to a new file named `.env`:

```
cd backend
copy .env.example .env
```

The defaults work immediately — **no keys are required**. Only edit `.env` if you want to:
- Change the port (`PORT`)
- Use the optional Google Translate API (see [Using Google Translate instead](#-optional-using-google-cloud-translation) below)

### 3. Install and run the backend

Open a terminal in VS Code (`` Ctrl+` ``):

```
TERMINAL 1:
cd backend
npm install
npm start
```

You should see:
```
🚀 Translation API server running at http://localhost:5000
   Health check: http://localhost:5000/api/health
```

Leave this terminal running.

### 4. Run the frontend

Open a **second terminal** (click the `+` icon in VS Code's terminal panel):

**Option A — VS Code Live Server extension (easiest):**
Install the "Live Server" extension in VS Code, right-click `frontend/index.html`, and choose **"Open with Live Server"**.

**Option B — command line, no extension needed:**
```
TERMINAL 2:
cd frontend
npx http-server . -p 5500 -c-1
```
Then open your browser to **http://127.0.0.1:5500**

### 5. Use the app
- Type or paste text in the left box
- Choose source language (or leave on "Detect Language")
- Choose target language
- Click **Translate**
- Use **Copy** or **🔊 Listen** on the result

---

## 🌐 API Endpoints

| Method | Endpoint             | Description                              |
|--------|-----------------------|-------------------------------------------|
| GET    | `/api/health`          | Server health check                       |
| GET    | `/api/languages`        | List of supported languages               |
| POST   | `/api/translate`        | Translate text. Body: `{ "text": "...", "source": "en", "target": "hi" }` |

**Example response from `/api/translate`:**
```json
{
  "success": true,
  "originalText": "Hello, how are you?",
  "translatedText": "नमस्ते, आप कैसे हैं?",
  "source": "en",
  "target": "hi",
  "provider": "mymemory"
}
```

---

## 🔑 Optional: Using Google Cloud Translation

By default the app uses the free MyMemory API and needs no key. If you'd rather use Google's paid Translation API for higher quality/limits:

1. Create a Google Cloud project and enable the **Cloud Translation API**.
2. Create an API key restricted to that API.
3. In `backend/.env`, set:
   ```
   USE_GOOGLE=true
   GOOGLE_TRANSLATE_API_KEY=your_real_key_here
   ```
4. Restart the backend (`npm start`).

Never commit your real `.env` file — it's already excluded via `.gitignore`.

---

## 🔐 No Login Required

This tool has no authentication — it's open to anyone running it locally, so there are no demo credentials.

---

## 🩹 Common Errors & Solutions

| Problem | Solution |
|---|---|
| `EADDRINUSE: address already in use :::5000` | Another process is using port 5000. Change `PORT` in `backend/.env`, or close the other process. |
| Frontend shows "Backend offline — start the server" | Make sure Terminal 1 (backend) is still running and shows the "running at http://localhost:5000" message. |
| `CORS` error in browser console | Confirm `CLIENT_ORIGIN` in `backend/.env` matches the URL your frontend is actually served from (e.g. `http://127.0.0.1:5500`). |
| Translation fails with a provider error | The free MyMemory API has a daily quota. Wait a bit, keep requests under 500 characters, or switch to Google Translate (see above). |
| `npm install` fails | Make sure you're connected to the internet and Node.js is correctly installed (`node -v` works). Delete `node_modules` and `package-lock.json` and retry. |
| Blank page / styles not loading | Make sure you're opening the frontend through a local server (Live Server or `http-server`), not by double-clicking `index.html` directly. |

---

## 📦 Expected Final Output

- A dark navy, gold-accented web page titled **"Lingua Bridge"**
- Two side-by-side text panels connected by a circular swap button
- Typing text and clicking **Translate** returns a real translated result within ~1–2 seconds
- Copy and Listen buttons work on the translated text
- A live green "Server connected" indicator in the top-right when the backend is running

---

## 📝 Notes for Reviewers / Submission

Built for **CodeAlpha AI Internship — Task 1: Language Translation Tool**. Meets all listed requirements:
- ✅ UI to enter text and select source & target languages
- ✅ Uses a translation API (MyMemory, swappable to Google Translate)
- ✅ Sends text to the API and receives the translated response
- ✅ Displays translated text clearly
- ✅ Optional copy button and text-to-speech included
