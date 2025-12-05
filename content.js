// content.js

let soundEnabled = true;
let visualEnabled = true;
let statusIndicator = null;
let blinkInterval = null;
let originalTitle = document.title;

// Initialize settings
chrome.storage.local.get(['soundEnabled', 'visualEnabled'], (result) => {
  soundEnabled = result.soundEnabled !== false;
  visualEnabled = result.visualEnabled !== false;
  updateIndicatorVisibility();
});

// Listen for changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.soundEnabled) {
      soundEnabled = changes.soundEnabled.newValue;
    }
    if (changes.visualEnabled) {
      visualEnabled = changes.visualEnabled.newValue;
      updateIndicatorVisibility();
    }
  }
});

function createStatusIndicator() {
  if (statusIndicator) return;

  statusIndicator = document.createElement('div');
  statusIndicator.id = 'ai-studio-monitor-badge';
  statusIndicator.style.position = 'fixed';
  statusIndicator.style.bottom = '20px';
  statusIndicator.style.right = '20px';
  statusIndicator.style.padding = '10px 15px';
  statusIndicator.style.borderRadius = '8px';
  statusIndicator.style.backgroundColor = '#333';
  statusIndicator.style.color = '#fff';
  statusIndicator.style.fontFamily = 'Google Sans, Roboto, sans-serif';
  statusIndicator.style.fontSize = '14px';
  statusIndicator.style.zIndex = '9999';
  statusIndicator.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
  statusIndicator.style.transition = 'all 0.3s ease';
  statusIndicator.style.display = 'none'; // Hidden by default until initialized
  statusIndicator.textContent = 'AI Monitor: Ready';

  document.body.appendChild(statusIndicator);
  updateIndicatorVisibility();
}

function updateIndicatorVisibility() {
  if (statusIndicator) {
    statusIndicator.style.display = visualEnabled ? 'block' : 'none';
  }
}

function startTabBlinking() {
  if (blinkInterval) return;

  originalTitle = document.title;
  let isOriginal = false;

  blinkInterval = setInterval(() => {
    document.title = isOriginal ? originalTitle : "🔔 DONE! " + originalTitle;
    isOriginal = !isOriginal;
  }, 1000);
}

function stopTabBlinking() {
  if (blinkInterval) {
    clearInterval(blinkInterval);
    blinkInterval = null;
    document.title = originalTitle;
  }
}

function updateStatus(status) {
  if (!statusIndicator) createStatusIndicator();

  switch (status) {
    case 'processing':
      stopTabBlinking(); // Ensure we stop blinking if a new task starts
      statusIndicator.style.backgroundColor = '#e6c200'; // Yellow/Gold
      statusIndicator.style.color = '#000';
      statusIndicator.textContent = 'AI Monitor: Generating...';
      break;
    case 'finished':
      startTabBlinking(); // Start blinking title
      statusIndicator.style.backgroundColor = '#1e8e3e'; // Green
      statusIndicator.style.color = '#fff';
      statusIndicator.textContent = 'AI Monitor: Finished!';
      setTimeout(() => {
        if (statusIndicator.textContent === 'AI Monitor: Finished!') {
          updateStatus('ready');
        }
      }, 5000);
      break;
    case 'ready':
    default:
      statusIndicator.style.backgroundColor = '#333'; // Dark
      statusIndicator.style.color = '#fff';
      statusIndicator.textContent = 'AI Monitor: Ready';
      break;
  }
}

// Function to play a notification sound using Web Audio API
// Audio Context Singleton
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Function to play a notification sound using Web Audio API
async function playNotificationSound() {
  if (!soundEnabled) return;

  try {
    const ctx = getAudioContext();

    // Ensure context is running (fix for autoplay policy)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const playNote = (freq, startTime, duration) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = freq;

      gainNode.gain.setValueAtTime(0.1, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration - 0.05);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    // Victory Arpeggio: C5, E5, G5, C6
    playNote(523.25, now, 0.2);       // C5
    playNote(659.25, now + 0.2, 0.2); // E5
    playNote(783.99, now + 0.4, 0.2); // G5
    playNote(1046.50, now + 0.6, 0.6);// C6 (Longer)

    console.log("AI Studio Monitor: Task finished - Melody played.");
  } catch (e) {
    console.error("AI Studio Monitor: Could not play sound", e);
  }
}

let wasRunning = false;

function checkButtonState(button) {
  // Check if button is running (generating)
  // Based on user input: class contains 'running' when executing
  const isRunning = button.classList.contains('running');

  if (isRunning && !wasRunning) {
    // Transitioned to running -> Processing
    updateStatus('processing');
  } else if (wasRunning && !isRunning) {
    // Transitioned from running to not running -> Finished
    updateStatus('finished');
    playNotificationSound();
    chrome.runtime.sendMessage({ type: 'TASK_FINISHED' });
  }

  wasRunning = isRunning;
}

function init() {
  console.log("AI Studio Monitor: Initializing...");
  createStatusIndicator();

  // Observer to handle dynamic content loading (SPA)
  const bodyObserver = new MutationObserver((mutations) => {
    const button = document.querySelector('.send-button');

    if (button) {
      if (!button.dataset.monitorAttached) {
        console.log("AI Studio Monitor: Send button found. Attaching observer.");
        button.dataset.monitorAttached = "true";

        // Add click listener to unlock AudioContext
        button.addEventListener('click', async () => {
          console.log("AI Studio Monitor: Send button clicked. Resuming AudioContext...");
          const ctx = getAudioContext();
          if (ctx.state === 'suspended') {
            await ctx.resume();
            console.log("AI Studio Monitor: AudioContext resumed.");
          }
        });

        // Initialize state
        wasRunning = button.classList.contains('running');
        if (wasRunning) {
          updateStatus('processing');
        } else {
          updateStatus('ready');
        }

        const buttonObserver = new MutationObserver((btnMutations) => {
          checkButtonState(button);
        });

        buttonObserver.observe(button, { attributes: true, attributeFilter: ['class'] });
      }
    }
  });

  bodyObserver.observe(document.body, { childList: true, subtree: true });

  // Stop blinking when user focuses or clicks
  window.addEventListener('focus', stopTabBlinking);
  document.addEventListener('click', stopTabBlinking);
}

// Run init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
