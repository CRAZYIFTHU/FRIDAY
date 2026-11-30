# FRIDAY — Personal AI workspace

FRIDAY is a voice-first browser assistant prototype with a small local server for Gemini replies.

## Start FRIDAY with Gemini

You need Node.js 18.17 or newer and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

1. Download or clone this branch, then open a terminal in the project folder.
2. Copy `.env.example` to a new file named `.env`.
3. Open `.env` and replace `replace_with_your_key` with your Gemini API key. Keep the key private; do not paste it into chat or commit `.env`.
4. Run `npm start`.
5. Open [http://localhost:3000](http://localhost:3000) in a recent browser, select **Start listening**, and allow microphone access.

The server reads the key from `.env` (Node does not load that file automatically) — so use this PowerShell command before starting FRIDAY if you want to keep the key in `.env`:

```powershell
$env:GEMINI_API_KEY = (Get-Content .env | Where-Object { $_ -match '^GEMINI_API_KEY=' } | Select-Object -First 1) -replace '^GEMINI_API_KEY=', ''
npm start
```

Keep that terminal open while using FRIDAY. To stop it, press Ctrl+C in the terminal. The app uses the Gemini REST API from the local server; the key is never sent to the browser. You can optionally choose a different supported model by setting `GEMINI_MODEL` in your terminal before `npm start`. The default is `gemini-flash-latest`.

## Voice commands

- Ask for the time or date.
- Say “remember” followed by a note to save it on this device.
- Open Calendar, Mail, Drive, GitHub, or YouTube.
- Ask other questions for Gemini to answer.
- Say “help” for the command list.
- Say “stop listening” or press Stop to turn off the microphone.

Speech recognition support varies by browser. If microphone access is blocked for a local file, use the localhost address above.

## Scope and safety

FRIDAY can open the listed web shortcuts and save notes in this browser. Gemini replies to questions, but it cannot operate other desktop apps, inspect files, or run arbitrary commands. Voice recognition may use the browser's speech service. Your Gemini usage follows the limits and billing settings on your Google AI Studio project.

The original `index.html` remains available as the original workspace home screen. The voice-first app is `voice.html`, served by `server.js`.
