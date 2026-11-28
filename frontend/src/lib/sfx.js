// One tiny sound for the dopamine moments — a correct phish pick, skill-check
// taps, and the walk into the Home. Cloned per play so fast repeats don't cut
// each other off; any failure (blocked autoplay, missing file) stays silent
// and never breaks the flow.
let cached = null;

export function playPing() {
  try {
    if (!cached) cached = new Audio('/sfx/ping.wav');
    const a = cached.cloneNode();
    a.volume = 0.22;
    a.play().catch(() => {});
  } catch {
    /* sound is garnish — the flow never depends on it */
  }
}
