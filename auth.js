/**
 * Toolkit-style Login & Sign-up – E-mail / Phone tabs, card switch, form submit
 */

const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const loginCard = document.querySelector('.auth-card:not(.auth-card--signup)');
const signupCard = document.getElementById('signup-card');
const authSwitchBtn = document.getElementById('auth-switch-btn');
const authBackLogin = document.getElementById('auth-back-login');

const loginPhoneWrap = document.getElementById('login-phone-wrap');
const loginEmailInput = document.getElementById('login-email');
const loginPhoneInput = document.getElementById('login-phone');
const signupEmailWrap = document.getElementById('signup-email-wrap');
const signupPhoneWrap = document.getElementById('signup-phone-wrap');
const signupEmailInput = document.getElementById('signup-email');
const signupPhoneInput = document.getElementById('signup-phone');

function showSignupCard() {
  if (loginCard) loginCard.classList.add('hidden');
  if (signupCard) {
    signupCard.classList.add('visible');
    signupCard.classList.remove('hidden');
  }
}

function showLoginCard() {
  if (signupCard) {
    signupCard.classList.remove('visible');
    signupCard.classList.add('hidden');
  }
  if (loginCard) loginCard.classList.remove('hidden');
}

if (authSwitchBtn) {
  authSwitchBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showSignupCard();
  });
}

if (authBackLogin) {
  authBackLogin.addEventListener('click', (e) => {
    e.preventDefault();
    showLoginCard();
  });
}

function setupLoginTabs() {
  const tabs = document.querySelectorAll('#login-tabs .auth-tab');
  const emailWrap = document.getElementById('login-email')?.closest('.input-wrap');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const isPhone = tab.getAttribute('data-tab') === 'phone';
      if (emailWrap) emailWrap.classList.toggle('hidden', isPhone);
      if (loginPhoneWrap) loginPhoneWrap.classList.toggle('hidden', !isPhone);
      if (loginEmailInput) loginEmailInput.required = !isPhone;
      if (loginPhoneInput) loginPhoneInput.required = isPhone;
    });
  });
}

function setupSignupTabs() {
  const tabs = document.querySelectorAll('#signup-tabs .auth-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const isPhone = tab.getAttribute('data-tab') === 'phone';
      if (signupEmailWrap) signupEmailWrap.classList.toggle('hidden', isPhone);
      if (signupPhoneWrap) signupPhoneWrap.classList.toggle('hidden', !isPhone);
      if (signupEmailInput) signupEmailInput.required = !isPhone;
      if (signupPhoneInput) signupPhoneInput.required = isPhone;
    });
  });
}

setupLoginTabs();
setupSignupTabs();

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const isPhone = document.querySelector('#login-tabs .auth-tab[data-tab="phone"]')?.classList.contains('active');
    const email = isPhone ? loginPhoneInput?.value?.trim() : loginEmailInput?.value?.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) return;
    console.log('Login submitted', { email: isPhone ? undefined : email, phone: isPhone ? email : undefined, password });
    alert('Login submitted. Connect to your backend or Aiven DB (User Db Table) to verify credentials.');
  });
}

if (signupForm) {
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const uname = document.getElementById('signup-name').value.trim();
    const isPhone = document.querySelector('#signup-tabs .auth-tab[data-tab="phone"]')?.classList.contains('active');
    const email = isPhone ? signupPhoneInput?.value?.trim() : signupEmailInput?.value?.trim();
    const password = document.getElementById('signup-password').value;
    if (!email || !password) return;
    console.log('Sign up submitted', { uname, email: isPhone ? undefined : email, phone: isPhone ? email : undefined, password });
    alert('Sign up submitted. Connect to your backend or Aiven DB to save user (uid, uname, password, email, phone).');
  });
}

document.querySelectorAll('.btn-social').forEach((btn) => {
  btn.addEventListener('click', () => {
    const provider = btn.getAttribute('aria-label')?.replace('Login with ', '') || 'Social';
    alert(`Login with ${provider} – connect your OAuth provider.`);
  });
});

document.querySelector('.forgot-link')?.addEventListener('click', (e) => {
  e.preventDefault();
  alert('Forgot password – add your reset flow or link to reset page.');
});
