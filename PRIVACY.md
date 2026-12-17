# Checkmate · Voice Chess — Privacy policy

_Last updated: 17 December 2026_

Checkmate has no server and no account. The developer receives no data from you, ever.

## What stays on your device
- **Games, settings and progress** (ladder, skills, puzzle rating, achievements) are stored in your browser.
- **Progress sync:** settings and progress (not your games) are also stored in `chrome.storage.sync`. If you are signed in to Chrome with sync turned on, Google syncs them between your own browsers, under Google's privacy policy. The developer can't read them.
- **TURN relay details and your import username** are stored on this device only and are never synced.

## Microphone
When you press **Speak**, Chrome's speech recognition turns your voice into text. Chrome may send the audio to Google's
speech service to do this (see Google's privacy policy). Checkmate receives only the text, uses it to find a move or
command, and keeps neither audio nor text.

## Chrome built-in AI
If you choose it, Gemini Nano runs on your device through Chrome. Nothing is sent anywhere by Checkmate.

## Network connections Checkmate makes
- **Online play:** a direct, encrypted WebRTC connection to the friend you exchange codes with. To find a route,
  Chrome contacts Google's public STUN server (`stun.l.google.com`). If you add your own TURN relay, Chrome uses it.
  Moves, offers and emotes go only to your opponent.
- **Fetching your games:** only when you click **Fetch games**, and only after you allow access to that one site,
  Checkmate requests your recent public games from `lichess.org` or `api.chess.com` using the username you type.
- Nothing else. There's no analytics, no ads and no tracking.

## Permissions
- `storage`: saving and syncing your settings and progress.
- Optional `https://lichess.org/*` and `https://api.chess.com/*`: asked for only when you fetch games from that site.
  You can remove them at any time in `chrome://extensions`.

## Deleting your data
Remove the extension, or clear its data in `chrome://extensions` → Checkmate → Details → Site settings. Synced data
is cleared when you remove the extension from every synced browser, or by resetting sync in your Google account.

## Contact
Open an issue in this project's repository.
