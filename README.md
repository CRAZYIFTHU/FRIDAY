# FRIDAY — Personal AI workspace

FRIDAY is an early browser-based desktop assistant shell: a focused home screen for chatting, capturing notes, and opening everyday tools.

## Current features

- Assistant workspace with a local command mode
- Voice dictation where the browser supports the Web Speech API
- Notes stored in the browser on this device
- Quick actions for time/date, notes, help, and app shortcuts
- Responsive dark interface for desktop and mobile

## Run it

Download or clone this repository, then open `index.html` in a recent browser. No build step is needed.

Some browsers restrict microphone access on local files. If voice input does not work, open the page from localhost or use the app shortcuts and text input.

## Current limits

FRIDAY does not yet connect to a language model, control the operating system, sync notes, or connect to user accounts. In local starter mode it only handles a few built-in commands. Do not put API keys in `index.html`; a real model connection needs a small backend that keeps secrets off the client.

## Roadmap

1. Connect a model through a secure backend and add tool calling.
2. Add user-controlled memory and searchable local files.
3. Add permissioned app integrations and an action history.
4. Package the workspace as a desktop app with explicit OS permissions.
5. Add wake-word listening only with clear microphone controls.

## Safety direction

FRIDAY should request approval before consequential actions such as sending messages, deleting files, or making purchases. Keep integrations scoped to the data and actions the user enables.
