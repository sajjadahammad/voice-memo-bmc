import { state } from './state.js';
import { dom } from './dom.js';
import { drawRecordingWaveform } from './waveform.js';
import { getRecordings, saveRecordings } from './storage.js';
import { generateRecordingTitle, getAudioDuration } from './utils.js';
import { loadRecordings } from './ui.js';

// Recording functions
export async function toggleRecording() {
    if (!state.isRecording) {
        await startRecording();
    } else {
        stopRecording();
    }
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Setup MediaRecorder
        state.mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'audio/webm'
        });
        
        state.audioChunks = [];
        
        state.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                state.audioChunks.push(event.data);
            }
        };
        
        state.mediaRecorder.onstop = () => {
            saveRecording();
            stream.getTracks().forEach(track => track.stop());
        };
        
        // Setup Web Audio API for waveform visualization
        state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = state.audioContext.createMediaStreamSource(stream);
        state.analyser = state.audioContext.createAnalyser();
        state.analyser.fftSize = 256;
        source.connect(state.analyser);
        
        state.dataArray = new Uint8Array(state.analyser.frequencyBinCount);
        
        // Start recording
        state.mediaRecorder.start();
        state.isRecording = true;
        state.recordingStartTime = Date.now();
        state.currentRecordingDuration = 0;
        
        // Update UI
        if (dom.recordButton) {
            dom.recordButton.classList.add('recording');
            const recordIcon = dom.recordButton.querySelector('.record-icon');
            const stopIcon = dom.recordButton.querySelector('.stop-icon');
            if (recordIcon) recordIcon.style.display = 'none';
            if (stopIcon) stopIcon.style.display = 'block';
        }
        dom.recordingUI.style.display = 'flex';
        if (document.querySelector('.record-hint')) {
            document.querySelector('.record-hint').textContent = 'Tap to stop recording';
        }
        // Hide recordings list and empty state during recording
        if (dom.recordingsContainer) dom.recordingsContainer.style.display = 'none';
        if (dom.emptyState) dom.emptyState.style.display = 'none';
        
        // Start waveform animation
        drawRecordingWaveform();
        
        // Start timer
        updateRecordingTime();
    } catch (error) {
        console.error('Error starting recording:', error);
        alert('Could not access microphone. Please check permissions.');
    }
}

export function stopRecording() {
    if (state.mediaRecorder && state.isRecording) {
        state.mediaRecorder.stop();
        state.isRecording = false;
        
        // Stop waveform animation
        if (state.animationFrameId) {
            cancelAnimationFrame(state.animationFrameId);
            state.animationFrameId = null;
        }
        
        // Close audio context
        if (state.audioContext) {
            state.audioContext.close();
            state.audioContext = null;
        }
        
        // Clear canvas
        const ctx = dom.waveformCanvas.getContext('2d');
        ctx.clearRect(0, 0, dom.waveformCanvas.width, dom.waveformCanvas.height);
        
        // Reset UI
        if (dom.recordButton) {
            dom.recordButton.classList.remove('recording');
            const recordIcon = dom.recordButton.querySelector('.record-icon');
            const stopIcon = dom.recordButton.querySelector('.stop-icon');
            if (recordIcon) recordIcon.style.display = 'block';
            if (stopIcon) stopIcon.style.display = 'none';
        }
        dom.recordingUI.style.display = 'none';
        if (document.querySelector('.record-hint')) {
            document.querySelector('.record-hint').textContent = 'Tap to start recording';
        }
        dom.recordingTime.textContent = '00:00';
        // Restore recordings list visibility
        import('./ui.js').then(({ loadRecordings }) => {
            loadRecordings();
        });
    }
}

function updateRecordingTime() {
    if (!state.isRecording) return;
    
    state.currentRecordingDuration = Math.floor((Date.now() - state.recordingStartTime) / 1000);
    const minutes = Math.floor(state.currentRecordingDuration / 60);
    const seconds = state.currentRecordingDuration % 60;
    dom.recordingTime.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    setTimeout(updateRecordingTime, 1000);
}

async function saveRecording() {
    if (state.audioChunks.length === 0) return;
    
    const blob = new Blob(state.audioChunks, { type: 'audio/webm' });
    const audioUrl = URL.createObjectURL(blob);
    
    // Get audio duration
    const duration = await getAudioDuration(audioUrl);
    
    // Create recording object
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
        const base64Audio = reader.result;
        const recording = {
            id: Date.now().toString(),
            audio: base64Audio,
            timestamp: Date.now(),
            duration: duration,
            title: generateRecordingTitle()
        };
        
        // Save to local storage - ensure we're adding to array, not overwriting
        const recordings = getRecordings();
        // Make sure recordings is an array
        const recordingsArray = Array.isArray(recordings) ? recordings : [];
        recordingsArray.unshift(recording);
        saveRecordings(recordingsArray);
        
        // Refresh UI
        loadRecordings();
    };
}
