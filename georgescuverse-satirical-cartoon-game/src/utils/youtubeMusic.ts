// YouTube background soundtrack for „CĂLINE, CĂLINE!”
// Uses the official YouTube IFrame Player API (streams directly from YouTube;
// no audio is downloaded, ripped or re-hosted). Detects embedding restrictions
// (error codes 100/101/150) and autoplay blocks honestly instead of faking playback.

export type SoundtrackStatus =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'needs-gesture'
  | 'restricted'
  | 'unavailable';

export type SoundtrackStatusCallback = (status: SoundtrackStatus, errorCode?: number) => void;

export const SOUNDTRACK_VIDEO_ID = '_tCYakYT93Q'; // „Căline, Căline”
export const SOUNDTRACK_VIDEO_URL = 'https://www.youtube.com/watch?v=_tCYakYT93Q';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let player: any = null;
let apiPromise: Promise<void> | null = null;
let statusCallback: SoundtrackStatusCallback | null = null;
let pendingAutostart = false;
let soundtrackMuted = false;
let stallTimer: number | null = null;
let containerCreated = false;

function loadYouTubeApi(): Promise<void> {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<void>((resolve, reject) => {
    let settled = false;
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => {
      if (!settled) {
        settled = true;
        reject(new Error('yt-api-load-failed'));
      }
    };
    document.head.appendChild(script);
    window.setTimeout(() => {
      if (!settled) {
        settled = true;
        if (window.YT && window.YT.Player) resolve();
        else reject(new Error('yt-api-timeout'));
      }
    }, 9000);
  });
  return apiPromise;
}

function armStallTimer() {
  if (stallTimer !== null) window.clearTimeout(stallTimer);
  stallTimer = window.setTimeout(() => {
    try {
      const state = player?.getPlayerState?.();
      // 1 = PLAYING; if the browser blocked audible autoplay we ask honestly
      // for one explicit user tap instead of pretending it works.
      if (state !== 1) statusCallback?.('needs-gesture');
    } catch {
      statusCallback?.('needs-gesture');
    }
  }, 4200);
}

function attemptPlay() {
  if (!player || typeof player.playVideo !== 'function') return;
  try {
    if (soundtrackMuted) player.mute();
    else player.unMute();
    player.playVideo();
    armStallTimer();
  } catch {
    statusCallback?.('needs-gesture');
  }
}

function createPlayer() {
  if (containerCreated) return;
  containerCreated = true;
  const container = document.createElement('div');
  container.setAttribute('aria-hidden', 'true');
  container.style.cssText =
    'position:fixed;left:-9999px;top:0;width:2px;height:2px;overflow:hidden;pointer-events:none;opacity:0.01;';
  const inner = document.createElement('div');
  inner.id = 'yt-soundtrack-player';
  container.appendChild(inner);
  document.body.appendChild(container);

  player = new window.YT.Player('yt-soundtrack-player', {
    width: 200,
    height: 113,
    videoId: SOUNDTRACK_VIDEO_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      playlist: SOUNDTRACK_VIDEO_ID, // required for seamless looping
    },
    events: {
      onReady: () => {
        statusCallback?.('ready');
        try {
          if (soundtrackMuted) player.mute();
          else player.unMute();
        } catch {
          // ignore
        }
        if (pendingAutostart) attemptPlay();
      },
      onStateChange: (event: { data: number }) => {
        const YT = window.YT;
        if (!YT) return;
        if (event.data === YT.PlayerState.PLAYING) {
          if (stallTimer !== null) window.clearTimeout(stallTimer);
          pendingAutostart = false;
          statusCallback?.('playing');
        } else if (event.data === YT.PlayerState.PAUSED) {
          statusCallback?.('paused');
        } else if (event.data === YT.PlayerState.ENDED) {
          try {
            player.seekTo(0, true);
            player.playVideo();
          } catch {
            // loop=1 + playlist should already handle this
          }
        }
      },
      onError: (event: { data: number }) => {
        const code = event?.data;
        pendingAutostart = false;
        if (code === 100 || code === 101 || code === 150) {
          // Video owner/region restriction: embedding playback is blocked.
          statusCallback?.('restricted', code);
        } else {
          statusCallback?.('unavailable', code);
        }
      },
    },
  });
}

/**
 * Starts (or resumes) the YouTube background soundtrack.
 * Must be called from a user gesture for audible autoplay to be allowed.
 * Safe to call multiple times — it is idempotent.
 */
export function startSoundtrack(onStatus: SoundtrackStatusCallback): void {
  statusCallback = onStatus;
  if (player) {
    attemptPlay();
    return;
  }
  pendingAutostart = true;
  onStatus('loading');
  loadYouTubeApi()
    .then(() => {
      if (player) {
        attemptPlay();
        return;
      }
      createPlayer();
    })
    .catch(() => {
      pendingAutostart = false;
      onStatus('unavailable');
    });
}

/** Mute/unmute the soundtrack without pausing it (keeps playing in the background). */
export function setSoundtrackMuted(muted: boolean): void {
  soundtrackMuted = muted;
  if (!player) return;
  try {
    if (muted) player.mute();
    else player.unMute();
  } catch {
    // ignore — player not ready yet; state applied on ready/play
  }
}
