// 1. Initialize (Replace with your actual Project details from Supabase Settings)
const supabaseUrl = 'https://mnwydyseurynmdskvkrf.supabase.co';
const supabaseKey = 'sb_publishable_zYpLqvdxZrG1DcqEx-n8qg_NFhriEpR';
let supabaseClient = null;

// 2. Select HTML Elements
const adminLoginSection = document.getElementById('adminLoginSection');
const openLoginBtn = document.getElementById('openAdminLoginBtn');
const closeLoginBtn = document.getElementById('closeAdminLoginBtn');
const logoutBtn = document.getElementById('adminLogoutBtn');
const loginForm = document.getElementById('adminLoginForm');
const loginMessage = document.getElementById('adminLoginMessage');

function setLoginMessage(text, type) {
    if (!loginMessage) {
        return;
    }

    loginMessage.textContent = text;
    loginMessage.classList.remove('error', 'success');
    if (type) {
        loginMessage.classList.add(type);
    }
}

function hasPlaceholderConfig() {
    return (
        !supabaseUrl ||
        !supabaseKey ||
        supabaseUrl.includes('your-project-id') ||
        supabaseKey === 'your-anon-key'
    );
}

// 3. Open/Close Modal Logic
if (openLoginBtn && adminLoginSection) {
    openLoginBtn.addEventListener('click', () => {
        adminLoginSection.style.display = 'flex';
        if (hasPlaceholderConfig()) {
            setLoginMessage('Set your real Supabase URL and anon key in admin-login-toggle.js first.', 'error');
        } else {
            setLoginMessage('', null);
        }
    });
}

if (closeLoginBtn && adminLoginSection) {
    closeLoginBtn.addEventListener('click', () => {
        adminLoginSection.style.display = 'none';
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        if (supabaseClient) {
            const { error } = await supabaseClient.auth.signOut();
            if (error) {
                console.error('Supabase logout error:', error);
            }
        }

        toggleAdminUI(false);
        if (adminLoginSection) {
            adminLoginSection.style.display = 'none';
        }
        setLoginMessage('Logged out.', 'success');
    });
}

// 4. Authentication Logic
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!supabaseClient) {
            setLoginMessage('Supabase is not initialized. Check URL and anon key.', 'error');
            return;
        }

        const email = document.getElementById('adminEmail').value.trim().toLowerCase();
        const password = document.getElementById('adminPassword').value;

        setLoginMessage('Authenticating...', null);

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setLoginMessage('Access Denied: ' + error.message, 'error');
            console.error('Supabase login error:', error);
        } else {
            setLoginMessage('Welcome, Admin!', 'success');

            // Hide the login modal after 1 second and show the "Add" buttons
            setTimeout(() => {
                adminLoginSection.style.display = 'none';
                toggleAdminUI(true);
            }, 1000);
        }
    });
}

// 5. Function to show/hide the "Add Picture" buttons
function toggleAdminUI(isLoggedIn) {
    window.isAdminLoggedIn = Boolean(isLoggedIn);

    if (document.body) {
        document.body.classList.toggle('admin-authenticated', window.isAdminLoggedIn);
    }

    const adminControls = document.querySelectorAll('.section-upload-controls');
    adminControls.forEach(control => {
        control.style.display = window.isAdminLoggedIn ? 'block' : 'none';
    });

    const cardActions = document.querySelectorAll('.product-card-actions');
    cardActions.forEach(actionGroup => {
        actionGroup.style.display = window.isAdminLoggedIn ? 'flex' : 'none';
    });
}

// 6. Check session on page load (Persistence)
window.addEventListener('load', async () => {
    if (!window.supabase || !window.supabase.createClient || hasPlaceholderConfig()) {
        toggleAdminUI(false);
        return;
    }

    supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
    window.supabaseClient = supabaseClient;

    const { data: { session }, error } = await supabaseClient.auth.getSession();
    if (error) {
        toggleAdminUI(false);
        console.error('Session check error:', error);
        return;
    }

    if (session) {
        toggleAdminUI(true);
        console.log('Admin session active for:', session.user.email);
    } else {
        toggleAdminUI(false);
    }
});
