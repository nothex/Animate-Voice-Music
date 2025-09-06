class Microphone {
    /**
     * @param {number} fftSize The desired FFT size for the analyser node.
     * @param {string} fileInputId The ID of the HTML <input type="file"> element.
     * @param {string} audioPlayerId The ID of the HTML <audio> element for playback.
     */
    constructor(fftSize, fileInputId, audioPlayerId) {
        this.initialized = false;
        this.fftSize = fftSize;

        // Get the HTML elements from the provided IDs
        const fileInput = document.getElementById(fileInputId);
        const audioPlayer = document.getElementById(audioPlayerId);

        if (!fileInput || !audioPlayer) {
            console.error("Could not find the file input or audio player element.");
            return;
        }

        // When a user selects a file, start the audio processing
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // Set the audio player's source to the selected file and play it
            audioPlayer.src = URL.createObjectURL(file);
            audioPlayer.load();
            audioPlayer.play().catch(err => console.error("Audio playback failed:", err));

            // Initialize the Web Audio API components only once
            if (!this.audioContext) {
                // Create a new audio context
                this.audioContext = new AudioContext();
                
                // Create a source node from the audio player element
                const source = this.audioContext.createMediaElementSource(audioPlayer);
                
                // Create an analyser node
                this.analyser = this.audioContext.createAnalyser();
                this.analyser.fftSize = this.fftSize;

                // Connect the nodes: source -> analyser -> speakers
                source.connect(this.analyser);
                this.analyser.connect(this.audioContext.destination);

                // Create the data array for storing audio data
                const bufferLength = this.analyser.frequencyBinCount;
                this.dataArray = new Uint8Array(bufferLength);

                // Mark as initialized so the animation loop knows it's ready
                this.initialized = true;
            }
        });
    }

    /**
     * Gets the waveform data from the analyser.
     * @returns {number[]} An array of normalized samples between -1 and 1.
     */
    getSamples() {
        if (!this.initialized) return [];
        this.analyser.getByteTimeDomainData(this.dataArray);
        let normSamples = [...this.dataArray].map(e => e / 128 - 1);
        return normSamples;
    }

    /**
     * Calculates the overall volume (Root Mean Square) of the current audio buffer.
     * @returns {number} The calculated volume, normalized.
     */
    getVolume() {
        if (!this.initialized) return 0;
        this.analyser.getByteTimeDomainData(this.dataArray);
        let normSamples = [...this.dataArray].map(e => e / 128 - 1);
        let sum = 0;
        for (let i = 0; i < normSamples.length; i++) {
            sum += normSamples[i] * normSamples[i];
        }
        let volume = Math.sqrt(sum / normSamples.length);
        return volume;
    }
}