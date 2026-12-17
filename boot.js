// Startup: bring down progress synced from the player's other Chrome browsers, then load the game. Modules read
// localStorage as they load, so the pull has to land first; it never blocks for long (local cache) or throws.
import { pullSynced } from './cloud.js';

await pullSynced();
await import('./game.js');
