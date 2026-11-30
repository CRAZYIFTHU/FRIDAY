# FRIDAY — Personal AI workspace

FRIDAY is a browser-based assistant shell for notes, web shortcuts, and voice-first commands.

## Voice-first prototype

Open `voice.html` in a recent browser. No build step is needed. Select **Start listening** and allow microphone access when the browser asks. FRIDAY speaks replies using the browser's speech synthesis.

Current voice commands include:
- Ask for the time or date.
- Say “remember” followed by a note to save it on this device.
- Open Calendar, Mail, Drive, GitHub, or YouTube.
- Say “help” for the command list.
- Say “stop listening” or press Stop to turn off the microphone.

The animated orb shows when voice recognition is active. The microphone starts off and only listens after you press Start listening. Browser speech recognition is required; support varies by browser and may require opening the page on localhost or HTTPS.

## Scope and safety

This is a local starter prototype, not a connected AI model or a full desktop controller. It cannot operate other desktop apps, inspect files, or run arbitrary commands. Notes stay in this browser's local storage. Web shortcuts open a new tab. There is no backend or external AI service connection.

The original `index.html` remains available as the existing workspace home screen.
