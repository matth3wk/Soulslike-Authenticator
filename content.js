let currentUrl = window.location.href;
let timeLimit = 5 * 60 * 1000;

if (currentUrl.includes('steampowered.com') && currentUrl.includes('/login')) {
    // Steam doesnt reload the page, so we have to watch the DOM to see when the 2FA/success element appears
    let observer = new MutationObserver(() => {
        if (document.querySelector('.lat0M-V5X4uYd6Mpm1DJ1')) {
            chrome.storage.local.set({ victoryPending: true, timestamp: Date.now() });
            observer.disconnect();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
else if (currentUrl.includes('shib.york.ac.uk') || currentUrl.includes('duosecurity.com')) {
    chrome.storage.local.set({ victoryPending: true, timestamp: Date.now() });
}

function checkAndFire() {
    chrome.storage.local.get(['victoryPending', 'timestamp'], (result) => {
        if (!result.victoryPending) return;
        
        let timePassed = Date.now() - (result.timestamp || 0);
        chrome.storage.local.remove(['victoryPending', 'timestamp']);
        
        if (timePassed < timeLimit) {
            triggerAnimation();
        }
    });
}

if ((currentUrl.includes('steampowered.com') && !currentUrl.includes('/login')) || currentUrl.includes('steamcommunity.com')) {
    if (!currentUrl.includes('snr=1_60_')) {
        // Delay checking the header just in case the page is being slow to render the login button
        setTimeout(() => {
            let stillNotLoggedIn = document.querySelector('#global_action_menu a[href*="/login"]');
            if (!stillNotLoggedIn) {
                checkAndFire();
            }
        }, 1000); 
    }
} else if (currentUrl.includes('vle.york.ac.uk/ultra')) {
    checkAndFire();
}