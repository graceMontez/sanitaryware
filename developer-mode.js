const developerModeBtn = document.getElementById('developerModeBtn');
const developerModeOptions = document.getElementById('developerModeOptions');
const developerModeYes = document.getElementById('developerModeYes');
const developerModeNo = document.getElementById('developerModeNo');
const developerWidget = document.querySelector('.developer-mode-widget');
const developLinks = document.querySelectorAll('.develop-link');
const openAdminLoginBtn = document.getElementById('openAdminLoginBtn');

developLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        if (!developerWidget) {
            return;
        }

        developerWidget.classList.remove('hidden');
    });
});

if (developerModeBtn && developerModeOptions) {
    developerModeBtn.addEventListener('click', () => {
        developerModeOptions.classList.toggle('hidden');
    });
}

if (developerModeYes && developerModeOptions) {
    developerModeYes.addEventListener('click', () => {
        if (openAdminLoginBtn) {
            openAdminLoginBtn.hidden = false;
        }
        developerModeOptions.classList.add('hidden');
    });
}

if (developerModeNo && developerModeOptions) {
    developerModeNo.addEventListener('click', () => {
        developerModeOptions.classList.add('hidden');
    });
}
