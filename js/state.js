// Global application state
export const state = {
    mediaRecorder: null,
    audioChunks: [],
    audioContext: null,
    analyser: null,
    dataArray: null,
    animationFrameId: null,
    isRecording: false,
    recordingStartTime: null,
    currentRecordingDuration: 0,
    currentAudio: null,
    currentAudioSource: null,
    currentPlayingId: null,
    currentAudioBuffer: null
};
