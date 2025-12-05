document.addEventListener('DOMContentLoaded', () => {
    const soundToggle = document.getElementById('soundToggle');
    const visualToggle = document.getElementById('visualToggle');

    // Load saved settings
    chrome.storage.local.get(['soundEnabled', 'visualEnabled'], (result) => {
        soundToggle.checked = result.soundEnabled !== false; // Default to true
        visualToggle.checked = result.visualEnabled !== false; // Default to true
    });

    // Save settings on change
    soundToggle.addEventListener('change', () => {
        chrome.storage.local.set({ soundEnabled: soundToggle.checked });
    });

    visualToggle.addEventListener('change', () => {
        chrome.storage.local.set({ visualEnabled: visualToggle.checked });
    });

    document.getElementById('testSound').addEventListener('click', () => {
        playNotificationSound();
    });
});

// Audio Context Singleton for Popup
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

async function playNotificationSound() {
    try {
        const ctx = getAudioContext();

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

    } catch (e) {
        console.error("Could not play sound", e);
    }
}
