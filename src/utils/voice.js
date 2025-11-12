let currentUtterance = null;
let currentSpeechPromise = null;

export const speakAsync = (text) => {
    return new Promise((resolve, reject) => {
        if (!('speechSynthesis' in window)) {
            console.warn('Text-to-speech not supported in this browser');
            resolve(); // Resolve anyway to not block execution
            return;
        }

        // Cancel any ongoing speech
        if (currentUtterance) {
            window.speechSynthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Store the current utterance
        currentUtterance = utterance;

        // Clear the reference when speech ends or is interrupted
        utterance.onend = () => {
            currentUtterance = null;
            currentSpeechPromise = null;
            resolve();
        };

        utterance.onerror = (event) => {
            currentUtterance = null;
            currentSpeechPromise = null;
            if (event.error === 'interrupted' || event.error === 'canceled') {
                resolve(); // Don't treat cancellation as an error
            } else {
                reject(event);
            }
        };

        try {
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            currentUtterance = null;
            currentSpeechPromise = null;
            reject(error);
        }
    });
};

export const speak = (text) => {
    if (currentSpeechPromise) {
        currentSpeechPromise.catch(() => { }); // Handle any pending promise
    }

    currentSpeechPromise = speakAsync(text).catch(error => {
        console.warn('Speech synthesis error:', error);
    });

    return currentSpeechPromise;
};

export const cancelSpeech = () => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        currentUtterance = null;
    }
};