if (!window.__dsEngineLoaded) {
    window.__dsEngineLoaded = true;

    let soundFile = new Audio(chrome.runtime.getURL("success.m4a"));
    soundFile.load();

    let currentVol = 0.3;
    chrome.storage.local.get(['dsVolume'], (r) => { 
        if (r.dsVolume !== undefined) currentVol = r.dsVolume; 
    });
    chrome.storage.onChanged.addListener((changes) => { 
        if (changes.dsVolume) currentVol = changes.dsVolume.newValue; 
    });

    function playVictorySound() {
        let soundClone = soundFile.cloneNode();
        soundClone.volume = currentVol;
        soundClone.play().catch(e => console.log("Audio play blocked."));
        soundClone.onended = () => soundClone.remove();
    }

    function triggerAnimation() {
        playVictorySound();
        
        let style = document.createElement('style');
        style.innerHTML = `
            .ds-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; z-index: 999999; pointer-events: none; }
            .ds-text-strip { position: absolute; top: 50%; left: -10vw; width: 120vw; height: 100px; display: flex; align-items: center; justify-content: center; text-align: center; font-family: Garamond, Georgia, serif; font-size: 72px; line-height: 70%; color: rgba(255, 170, 24, 1); background: linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 20%, rgba(0,0,0,0.8) 80%, rgba(0,0,0,0) 100%); box-shadow: 0px 0px 50px 30px rgba(0, 0, 0, 0.6); animation: ds-slam 5s ease-out forwards; }
            .ds-text-strip::before { content: "AUTHENTICATOR FELLED"; position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; transform: scaleX(1.04) scaleY(1.1); filter: blur(8px); opacity: 0.6; z-index: -1; color: rgba(255, 190, 50, 1); white-space: nowrap; }
            .ds-text-strip span.l2 { text-shadow: -10px 0 10px rgba(255, 166, 25, 1); }
            .ds-text-strip span.l1 { text-shadow: -7px 0 7px rgba(255, 170, 24, 1); }
            .ds-text-strip span.m  { text-shadow: -2px 0 5px rgba(255, 190, 24, 1); }
            .ds-text-strip span.r1 { text-shadow: 5px 0 5px rgba(255, 170, 24, 1); }
            .ds-text-strip span.r2 { text-shadow: 10px 0 12px rgba(255, 166, 25, 1); }
            @keyframes ds-slam { 0% { opacity: 0; transform: translateY(-50%) scale(1.2); } 8% { opacity: 1; transform: translateY(-50%) scale(1); } 80% { opacity: 1; transform: translateY(-50%) scale(1); } 100% { opacity: 0; transform: translateY(-50%) scale(1); } }
        `;
        document.head.appendChild(style);
        
        let overlay = document.createElement('div');
        overlay.className = 'ds-overlay';
        
        let textStrip = document.createElement('div');
        textStrip.className = 'ds-text-strip';
        textStrip.innerHTML = '<span class="l2">AUTHE</span><span class="l1">NTIC</span><span class="m">AT</span><span class="r1">OR FE</span><span class="r2">LLED</span>';
        
        overlay.appendChild(textStrip);
        document.body.appendChild(overlay);
        
        setTimeout(() => { 
            overlay.remove(); 
            style.remove(); 
        }, 5500);
    }

    let isDeadCooldown = false;
    let diedMsg = { text: "YOU DIED", html: '<span class="ds-you-died-red-wrapper"><span class="l2">Y</span><span class="l1">O</span><span class="m">U</span><span class="r1"> D</span><span class="r2">IED</span></span>', isDied: true };
    let easterEggMessages = [
        { text: "BONFIRE LIT",             html: '<span class="l2">BON</span><span class="l1">FI</span><span class="m">R</span><span class="r1">E L</span><span class="r2">IT</span>' },
        { text: "EMBER RESTORED",          html: '<span class="l2">EMB</span><span class="l1">ER R</span><span class="m">ES</span><span class="r1">TOR</span><span class="r2">ED</span>' },
        { text: "SITE OF GRACE DISCOVERED",html: '<span class="l2">SITE O</span><span class="l1">F GR</span><span class="m">AC</span><span class="r1">E DIS</span><span class="r2">COVERED</span>' },
        { text: "GREAT ENEMY FELLED",      html: '<span class="l2">GREA</span><span class="l1">T ENE</span><span class="m">MY </span><span class="r1">FEL</span><span class="r2">LED</span>' },
        { text: "VICTORY ACHIEVED",        html: '<span class="l2">VIC</span><span class="l1">TO</span><span class="m">R</span><span class="r1">Y A</span><span class="r2">CHIEVED</span>' },
        { text: "ENEMY FELLED",            html: '<span class="l2">ENE</span><span class="l1">MY F</span><span class="m">ELL</span><span class="r1">E</span><span class="r2">D</span>' },
        { text: "LEGEND FELLED",           html: '<span class="l2">LEG</span><span class="l1">END F</span><span class="m">EL</span><span class="r1">LE</span><span class="r2">D</span>' },
        { text: "GOD SLAIN",               html: '<span class="l2">G</span><span class="l1">O</span><span class="m">D </span><span class="r1">SL</span><span class="r2">AIN</span>' },
        { text: "PANIC ROLLED",            html: '<span class="l2">PAN</span><span class="l1">IC </span><span class="m">RO</span><span class="r1">LLE</span><span class="r2">D</span>' },
    ];

    function triggerEasterEgg() {
        if (isDeadCooldown) return;
        playVictorySound();
        
        let msg = Math.random() < 0.04 ? diedMsg : easterEggMessages[Math.floor(Math.random() * easterEggMessages.length)];
        
        if (msg.isDied) { 
            isDeadCooldown = true; 
            setTimeout(() => { isDeadCooldown = false; }, 1000); 
        }
        
        let style = document.createElement('style');
        style.innerHTML = `
            .ds-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; z-index: 999999; pointer-events: none; }
            .ds-text-strip { position: absolute; top: 50%; left: -10vw; width: 120vw; height: 100px; display: flex; align-items: center; justify-content: center; text-align: center; font-family: Garamond, Georgia, serif; font-size: 72px; line-height: 70%; color: rgba(255, 170, 24, 1); background: linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 20%, rgba(0,0,0,0.8) 80%, rgba(0,0,0,0) 100%); box-shadow: 0px 0px 50px 30px rgba(0, 0, 0, 0.6); animation: ds-slam 5s ease-out forwards; }
            .ds-text-strip::before { content: attr(data-ghost); position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; transform: scaleX(1.04) scaleY(1.1); filter: blur(8px); opacity: 0.6; z-index: -1; color: rgba(255, 190, 50, 1); white-space: nowrap; }
            .ds-text-strip span.l2 { text-shadow: -10px 0 10px rgba(255, 166, 25, 1); }
            .ds-text-strip span.l1 { text-shadow: -7px 0 7px rgba(255, 170, 24, 1); }
            .ds-text-strip span.m  { text-shadow: -2px 0 5px rgba(255, 190, 24, 1); }
            .ds-text-strip span.r1 { text-shadow: 5px 0 5px rgba(255, 170, 24, 1); }
            .ds-text-strip span.r2 { text-shadow: 10px 0 12px rgba(255, 166, 25, 1); }
            .ds-text-strip span.ds-you-died-red-wrapper { color: rgb(180, 20, 20) !important; letter-spacing: 0.2em; text-transform: uppercase; }
            .ds-text-strip span.ds-you-died-red-wrapper span.l2 { text-shadow: -10px 0 10px rgba(180, 0, 0, 1) !important; }
            .ds-text-strip span.ds-you-died-red-wrapper span.l1 { text-shadow: -7px 0 7px rgba(180, 0, 0, 1) !important; }
            .ds-text-strip span.ds-you-died-red-wrapper span.m  { text-shadow: -2px 0 5px rgba(200, 0, 0, 1) !important; }
            .ds-text-strip span.ds-you-died-red-wrapper span.r1 { text-shadow: 5px 0 5px rgba(180, 0, 0, 1) !important; }
            .ds-text-strip span.ds-you-died-red-wrapper span.r2 { text-shadow: 10px 0 12px rgba(180, 0, 0, 1) !important; }
            .ds-text-strip.died-red-mode::before { color: rgba(220, 30, 30, 0.6) !important; }
            .ds-text-strip.died-red-mode { box-shadow: 0px 0px 50px 30px rgba(0, 0, 0, 0.8) !important; }
            @keyframes ds-slam { 0% { opacity: 0; transform: translateY(-50%) scale(1.2); } 8% { opacity: 1; transform: translateY(-50%) scale(1); } 80% { opacity: 1; transform: translateY(-50%) scale(1); } 100% { opacity: 0; transform: translateY(-50%) scale(1); } }
        `;
        document.head.appendChild(style);
        
        let overlay = document.createElement('div');
        overlay.className = 'ds-overlay';
        
        let textStrip = document.createElement('div');
        textStrip.className = `ds-text-strip ${msg.isDied ? 'died-red-mode' : ''}`;
        textStrip.setAttribute('data-ghost', msg.text);
        textStrip.innerHTML = msg.html;
        
        overlay.appendChild(textStrip);
        document.body.appendChild(overlay);
        
        setTimeout(() => { 
            overlay.remove(); 
            style.remove(); 
        }, 5500);
    }

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === "test_animation") { triggerAnimation(); sendResponse({ status: "success" }); }
        else if (request.action === "easter_egg")  { triggerEasterEgg(); sendResponse({ status: "success" }); }
    });
}