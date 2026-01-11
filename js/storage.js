// Local storage management
export function getRecordings() {
    const stored = localStorage.getItem('voicenotes_recordings');
    return stored ? JSON.parse(stored) : [];
}

export function saveRecordings(recordings) {
    localStorage.setItem('voicenotes_recordings', JSON.stringify(recordings));
}

export function getRecordingById(id) {
    const recordings = getRecordings();
    return recordings.find(r => r.id === id);
}
