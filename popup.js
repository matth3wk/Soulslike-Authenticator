document.addEventListener('DOMContentLoaded', () => {
    let volumeSlider = document.getElementById('volumeSlider');
    let volumeValue = document.getElementById('volumeValue');
    let testBtn = document.getElementById('testBtn');
    
    chrome.storage.local.get(['dsVolume'], (result) => {
        let currentVolume = result.dsVolume !== undefined ? result.dsVolume : 0.3;
        volumeSlider.value = currentVolume;
        volumeValue.textContent = Math.round(currentVolume * 100) + '%';
    });

    volumeSlider.addEventListener('input', (event) => {
        let newVolume = parseFloat(event.target.value);
        volumeValue.textContent = Math.round(newVolume * 100) + '%';
        chrome.storage.local.set({ dsVolume: newVolume });
    });

    let clickCount = 0;
    let lastClickTime = 0;
    let easterEggMode = false;
    let easterEggTimer = null;

    let sendSignal = (actionName) => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            let activeTab = tabs[0];
            if (!activeTab) return;

            // 1. Check if we are on a blocked page before we even try
            if (activeTab.url.startsWith('chrome://') || activeTab.url.includes('chrome.google.com/webstore')) {
                alert("Open a regular website (like google.com) to test the animation! Chrome blocks extensions on blank tabs and store pages.");
                return;
            }

            // 2. Inject the engine code
            chrome.scripting.executeScript({
                target: { tabId: activeTab.id },
                files: ['engine.js']
            }).then(() => {
                // 3. Send a message to the engine telling it to play
                chrome.tabs.sendMessage(activeTab.id, { action: actionName });
            }).catch((err) => {
                alert("Something went wrong: " + err.message);
            });
        });
    };

    testBtn.addEventListener('click', () => {
        let now = Date.now();

        if (easterEggMode) {
            if (now - lastClickTime <= 5000) {
                sendSignal("easter_egg");
                lastClickTime = now;
                
                clearTimeout(easterEggTimer);
                easterEggTimer = setTimeout(() => {
                    easterEggMode = false;
                    clickCount = 0;
                }, 5000);
            }
        } else {
            if (now - lastClickTime < 400) {
                clickCount++;
            } else {
                clickCount = 1;
            }
            lastClickTime = now;

            if (clickCount === 3) {
                easterEggMode = true;
                sendSignal("easter_egg");
                easterEggTimer = setTimeout(() => {
                    easterEggMode = false;
                    clickCount = 0;
                }, 5000);
            } else {
                sendSignal("test_animation");
            }
        }
    });
});