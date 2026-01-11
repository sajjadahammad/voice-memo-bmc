import { state } from './state.js';
import { dom } from './dom.js';
import { getRecordings } from './storage.js';
import { drawPlaybackWaveform, drawEmptyWaveform, drawWaveformProgress } from './waveform.js';
import { formatTime } from './utils.js';

// Playback functions
export function playRecording(id) {
    const recordings = getRecordings();
    const recording = recordings.find(r => r.id === id);
    
    if (!recording) return;
    
    // Stop current playback if playing
    if (state.currentAudio) {
        state.currentAudio.pause();
        state.currentAudio = null;
    }
    
    // Create audio element
    const audio = new Audio(recording.audio);
    state.currentAudio = audio;
    state.currentPlayingId = id;
    
    // Setup audio context for waveform
    if (state.audioContext && state.audioContext.state !== 'closed') {
        state.audioContext.close();
    }
    state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Convert base64 to ArrayBuffer and create audio buffer
    fetch(recording.audio)
        .then(response => response.arrayBuffer())
        .then(arrayBuffer => state.audioContext.decodeAudioData(arrayBuffer))
        .then(audioBuffer => {
            state.currentAudioBuffer = audioBuffer;
            drawPlaybackWaveform(audioBuffer);
        })
        .catch(err => {
            console.error('Error decoding audio:', err);
            state.currentAudioBuffer = null;
            // Fallback: draw empty waveform
            drawEmptyWaveform();
        });
    
    // Update UI
    dom.audioPlayer.style.display = 'block';
    dom.playerPlayBtn.querySelector('.play-icon').style.display = 'none';
    dom.playerPlayBtn.querySelector('.pause-icon').style.display = 'block';
    
    // Playback event listeners
    audio.addEventListener('timeupdate', async () => {
        updatePlayerTime(audio.currentTime, audio.duration);
        const { updateRecordingProgress } = await import('./ui.js');
        updateRecordingProgress(id, audio.currentTime, audio.duration);
    });
    
    audio.addEventListener('ended', async () => {
        dom.playerPlayBtn.querySelector('.play-icon').style.display = 'block';
        dom.playerPlayBtn.querySelector('.pause-icon').style.display = 'none';
        dom.playerTime.textContent = '00:00';
        const { updateRecordingProgress } = await import('./ui.js');
        updateRecordingProgress(id, 0, audio.duration);
        state.currentAudio = null;
        state.currentPlayingId = null;
    });
    
    audio.addEventListener('loadedmetadata', () => {
        updatePlayerTime(0, audio.duration);
    });
    
    audio.play();
}

export function updatePlayerTime(current, duration) {
    dom.playerTime.textContent = formatTime(Math.floor(current));
    
    // Update waveform progress visualization
    if (duration > 0 && state.currentAudio && state.currentAudioBuffer) {
        drawWaveformProgress(current / duration);
    }
}

export function togglePlayback() {
    if (!state.currentAudio) return;
    
    if (state.currentAudio.paused) {
        state.currentAudio.play();
        dom.playerPlayBtn.querySelector('.play-icon').style.display = 'none';
        dom.playerPlayBtn.querySelector('.pause-icon').style.display = 'block';
    } else {
        state.currentAudio.pause();
        dom.playerPlayBtn.querySelector('.play-icon').style.display = 'block';
        dom.playerPlayBtn.querySelector('.pause-icon').style.display = 'none';
    }
}

export async function closePlayer() {
    if (state.currentAudio) {
        state.currentAudio.pause();
        state.currentAudio.currentTime = 0;
        state.currentAudio = null;
    }
    
    if (state.currentPlayingId) {
        const { updateRecordingProgress } = await import('./ui.js');
        updateRecordingProgress(state.currentPlayingId, 0, 1);
        state.currentPlayingId = null;
    }
    
    state.currentAudioBuffer = null;
    dom.audioPlayer.style.display = 'none';
    dom.playerPlayBtn.querySelector('.play-icon').style.display = 'block';
    dom.playerPlayBtn.querySelector('.pause-icon').style.display = 'none';
    dom.playerTime.textContent = '00:00';
}
