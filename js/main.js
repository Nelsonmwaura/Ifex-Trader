let menu = document.querySelector('#menu-icon');
let sidenavbar = document.querySelector('.side-navbar');
let content = document.querySelector('.content');

menu.onclick = () => {
    sidenavbar.classList.toggle('active');
    content.classList.toggle('active');
}

// ===== FULL-SCREEN & PWA ENHANCEMENT =====

// PWA Installation and Full-Screen functionality
document.addEventListener('DOMContentLoaded', function() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered successfully');
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    }
    
    // Full-screen and PWA variables
    let deferredPrompt;
    let isInstalled = false;
    let installationPromptShown = false;
    
    // Enhanced installation detection
    function checkIfInstalled() {
        // Check if running in standalone mode (PWA installed)
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
            isInstalled = true;
            return true;
        }
        
        // iOS Safari standalone detection
        if (window.navigator.standalone === true) {
            isInstalled = true;
            return true;
        }
        
        // Check localStorage for installation tracking
        if (localStorage.getItem('pwa-installed') === 'true') {
            isInstalled = true;
            return true;
        }
        
        // Modern API for installed app detection
        if ('getInstalledRelatedApps' in navigator) {
            navigator.getInstalledRelatedApps().then(apps => {
                if (apps.length > 0) {
                    isInstalled = true;
                    localStorage.setItem('pwa-installed', 'true');
                }
            });
        }
        
        return false;
    }
    
    // Hide address bar and enable full-screen
    function hideAddressBar() {
        // Scroll to hide address bar on mobile
        setTimeout(() => {
            if (window.pageYOffset === 0) {
                window.scrollTo(0, 1);
            }
        }, 100);
        
        // Handle orientation changes
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                window.scrollTo(0, 1);
            }, 500);
        });
        
        // Handle resize events
        window.addEventListener('resize', () => {
            setTimeout(() => {
                if (window.pageYOffset === 0) {
                    window.scrollTo(0, 1);
                }
            }, 100);
        });
    }
    
    // Smart PWA prompt based on installation status
    function showSmartPrompt() {
        if (installationPromptShown) return;
        
        const isAppInstalled = checkIfInstalled();
        
        if (isAppInstalled) {
            showInstalledAppPrompt();
        } else {
            showInstallPrompt();
        }
        
        installationPromptShown = true;
    }
    
    // Show prompt for users who haven't installed
    function showInstallPrompt() {
        const promptDiv = document.createElement('div');
        promptDiv.className = 'pwa-prompt';
        promptDiv.innerHTML = `
            <h3>📱 Install Hifex Trader</h3>
            <button onclick="dismissPrompt()" class="secondary">Not Now</button>
            <button onclick="installApp()">Get App</button>
        `;
        
        document.body.appendChild(promptDiv);
        
        // Auto-dismiss after 15 seconds
        setTimeout(() => {
            if (document.body.contains(promptDiv)) {
                promptDiv.remove();
            }
        }, 15000);
    }
    
    // Show prompt for users with installed app
    function showInstalledAppPrompt() {
        const promptDiv = document.createElement('div');
        promptDiv.className = 'pwa-prompt';
        promptDiv.innerHTML = `
            <h3>📱 Hifex Trader is installed!</h3>
            <p>Open the app for a better experience</p>
            <button onclick="dismissPrompt()" class="secondary">Not Now</button>
            <button onclick="installApp()">Get App</button>
            <button onclick="openApp()">Open App</button>
        `;
        
        document.body.appendChild(promptDiv);
    }
    
    // Install app function
    window.installApp = function() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                    localStorage.setItem('pwa-installed', 'true');
                    showInstallSuccess();
                } else {
                    console.log('User dismissed the install prompt');
                }
                deferredPrompt = null;
                dismissPrompt();
            });
        } else {
            // Show manual install instructions
            showManualInstallInstructions();
        }
    };
    
    // Open app function
    window.openApp = function() {
        // Try to open the installed PWA
        const currentUrl = window.location.href;
        window.location.href = currentUrl + '?source=pwa';
        dismissPrompt();
    };
    
    // Dismiss prompt function
    window.dismissPrompt = function() {
        const prompt = document.querySelector('.pwa-prompt');
        if (prompt) {
            prompt.remove();
        }
    };
    
    // Show installation success message
    function showInstallSuccess() {
        const successDiv = document.createElement('div');
        successDiv.className = 'pwa-prompt';
        successDiv.innerHTML = `
            <h3>✅ Hifex Trader installed successfully!</h3>
            <p>You can now access the app from your home screen</p>
            <button onclick="dismissPrompt()">Got it!</button>
        `;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            dismissPrompt();
        }, 5000);
    }
    
    // Show manual install instructions
    function showManualInstallInstructions() {
        dismissPrompt();
        
        const modal = document.createElement('div');
        modal.className = 'pwa-prompt';
        modal.innerHTML = `
            <h3>📱 Install Hifex Trader</h3>
            <div style="text-align: left; margin: 20px 0; font-size: 14px;">
                <strong>Chrome/Edge:</strong> Look for the install icon in the address bar<br><br>
                <strong>Safari:</strong> Tap Share → Add to Home Screen<br><br>
                <strong>Firefox:</strong> Add to Home Screen from menu
            </div>
            <div style="margin: 20px 0;">
                <strong>Benefits:</strong><br>
                • Faster loading<br>
                • Offline access<br>
                • Desktop app experience<br>
                • Push notifications
            </div>
            <button onclick="dismissPrompt()">Got it!</button>
        `;
        
        document.body.appendChild(modal);
    }
    
    // Enhanced install button with persistence
    function showPersistentInstallButton() {
        if (!document.getElementById('pwa-install-btn')) {
            const installBtn = document.createElement('button');
            installBtn.id = 'pwa-install-btn';
            updateInstallButton(installBtn);
            
            installBtn.onmouseover = () => {
                installBtn.style.background = '#0056b3';
                installBtn.style.transform = 'translateY(-2px)';
            };
            
            installBtn.onmouseout = () => {
                installBtn.style.background = '#007bff';
                installBtn.style.transform = 'translateY(0)';
            };
            
            installBtn.onclick = () => {
                handleInstallClick();
            };
            
            document.body.appendChild(installBtn);
        } else {
            updateInstallButton(document.getElementById('pwa-install-btn'));
        }
    }
    
    function updateInstallButton(button) {
        const installed = checkIfInstalled();
        
        if (installed) {
            button.innerHTML = '✅ App Installed';
            button.title = 'App is already installed. Click to reinstall or install on other devices.';
        } else if (deferredPrompt) {
            button.innerHTML = '📲 Install App';
            button.title = 'Install this app on your device';
        } else {
            button.innerHTML = '💻 Get App';
            button.title = 'Install this app on your device';
        }
        
        button.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            font-size: 14px;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(0,123,255,0.3);
            z-index: 9999;
            transition: all 0.3s ease;
        `;
    }
    
    function handleInstallClick() {
        if (deferredPrompt) {
            installApp();
        } else {
            showManualInstallInstructions();
        }
    }
    
    // Event listeners
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        isInstalled = false;
        showPersistentInstallButton();
    });
    
    window.addEventListener('appinstalled', (evt) => {
        console.log('App was installed');
        isInstalled = true;
        localStorage.setItem('pwa-installed', 'true');
        updateInstallButton(document.getElementById('pwa-install-btn'));
        showInstallSuccess();
    });
    
    // Initialize full-screen functionality
    hideAddressBar();
    
    // Initialize PWA features
    setTimeout(() => {
        showPersistentInstallButton();
        
        // Show smart prompt after 3 seconds if not in standalone mode
        if (!checkIfInstalled()) {
            setTimeout(() => {
                showSmartPrompt();
            }, 3000);
        }
    }, 1000);
});


