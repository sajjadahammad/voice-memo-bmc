import { initDOM, dom } from './dom.js';
import { loadRecordings, handleSearch } from './ui.js';
import { toggleRecording } from './recording.js';
import { togglePlayback, closePlayer } from './playback.js';

// Main initialization
document.addEventListener('DOMContentLoaded', () => {
    initDOM();
    loadRecordings();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Record button (in empty state)
    if (dom.recordButton) {
        dom.recordButton.addEventListener('click', toggleRecording);
    }
    
    // Add button in header (triggers recording)
    if (dom.addBtn) {
        dom.addBtn.addEventListener('click', toggleRecording);
    }
    
    // Stop recording button (visible during recording)
    if (dom.stopRecordingBtn) {
        dom.stopRecordingBtn.addEventListener('click', () => {
            toggleRecording();
        });
    }
    
    // Player controls
    dom.playerPlayBtn.addEventListener('click', togglePlayback);
    dom.doneButton.addEventListener('click', closePlayer);
    dom.playerToggle.addEventListener('click', () => {
        dom.audioPlayer.style.display = 'none';
    });
    
    // Search
    dom.searchInput.addEventListener('input', handleSearch);
    
    // Filter tabs (mobile)
    if (dom.filterTabs) {
        const filterButtons = dom.filterTabs.querySelectorAll('.filter-tab');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                // Filter functionality can be added here if needed
                loadRecordings();
            });
        });
    }
}
