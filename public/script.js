document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const route = document.getElementById("route").value;
  const payment = document.getElementById("payment").value;
  const token = localStorage.getItem('token');
  const bookingData = { name, phone, route, payment };
  if (!token) {
    // Save pending booking and show inline auth section instead of redirecting
    localStorage.setItem('pendingBooking', JSON.stringify(bookingData));
    const authSection = document.getElementById('authSection');
    if (authSection) {
      authSection.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('authMessage').textContent = 'Veuillez vous connecter ou vous inscrire avant de réserver.';
    } else {
      // fallback redirect if inline auth is not present
      window.location.href = 'login.html';
    }
    return;
  }

  const url = `payment.html?name=${encodeURIComponent(name)}&phone=${encodeURIComponent(phone)}&route=${encodeURIComponent(route)}&payment=${encodeURIComponent(payment)}`;
  window.location.href = url;
});

// Payment logo preview
const paymentSelect = document.getElementById('payment');
const paymentPreview = document.getElementById('paymentPreview');
const paymentPreviewHelp = document.getElementById('paymentPreviewHelp');

function tryCandidates(candidates, onFound, onNone) {
  if (!paymentPreview) { if (onNone) onNone(); return; }
  let i = 0;
  function next() {
    if (i >= candidates.length) { if (onNone) onNone(); return; }
    const f = candidates[i++];
    // Reset handlers before assigning new src to avoid race conditions
    paymentPreview.onload = function() { paymentPreview.classList.remove('hidden'); if (paymentPreviewHelp) paymentPreviewHelp.textContent = ''; if (onFound) onFound(f); };
    paymentPreview.onerror = function() { next(); };
    paymentPreview.src = f;
  }
  next();
}

function updatePaymentPreview() {
  const val = paymentSelect ? paymentSelect.value || '' : '';
  const normalized = val.toLowerCase();
  let candidates = [];
  if (normalized.includes('orange')) {
    candidates = ['images/orange.png'];
  } else if (normalized.includes('mobile') || normalized.includes('momo') || normalized.includes('mobile money')) {
    candidates = ['images/momo.png'];
  }

  if (candidates.length) {
    tryCandidates(candidates, function(found) {
      // found and displayed
      if (paymentPreviewHelp) paymentPreviewHelp.textContent = '';
    }, function() {
      if (paymentPreview) { paymentPreview.classList.add('hidden'); paymentPreview.src = ''; }
      if (paymentPreviewHelp) paymentPreviewHelp.textContent = 'Aucune image trouvée. Placez un fichier dans le dossier "images/" nommé ' + candidates.join(', ');
    });
  } else {
    if (paymentPreview) { paymentPreview.classList.add('hidden'); paymentPreview.src = ''; }
    if (paymentPreviewHelp) paymentPreviewHelp.textContent = '';
  }
}

// initialize preview
if (paymentSelect) {
  paymentSelect.addEventListener('change', updatePaymentPreview);
  updatePaymentPreview();
}

// --- Inline auth handling on index page ---
(function() {
  const authSection = document.getElementById('authSection');
  if (!authSection) return; // nothing to do on other pages

  const inlineLoginForm = document.getElementById('inlineLoginForm');
  const inlineSignupForm = document.getElementById('inlineSignupForm');
  const authMessage = document.getElementById('authMessage');

  function showBookingIfAuth() {
    const token = localStorage.getItem('token');
    const bookingSection = document.querySelector('.booking');
    if (token) {
      if (authSection) authSection.classList.add('hidden');
      if (bookingSection) bookingSection.classList.remove('hidden');
    } else {
      if (authSection) authSection.classList.remove('hidden');
      if (bookingSection) bookingSection.classList.add('hidden');
    }
  }

  showBookingIfAuth();

  if (inlineLoginForm) {
    inlineLoginForm.addEventListener('submit', async function(e){
      e.preventDefault();
      authMessage.textContent = '';
      const phone = document.getElementById('loginPhone').value.trim();
      const password = document.getElementById('loginPassword').value;
      try {
        const resp = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, password }) });
        const data = await resp.json();
        if (data && data.success && data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          authMessage.textContent = 'Connecté — vous pouvez maintenant réserver.';
          showBookingIfAuth();
          const pending = localStorage.getItem('pendingBooking');
          if (pending) {
            const p = JSON.parse(pending);
            localStorage.removeItem('pendingBooking');
            document.getElementById('name').value = p.name || '';
            document.getElementById('phone').value = p.phone || '';
            document.getElementById('route').value = p.route || '';
            document.getElementById('payment').value = p.payment || '';
            updatePaymentPreview();
          }
        } else {
          // Show prompt asking user to create an account when login fails
          showCreateAccountPrompt(phone, data && data.message ? data.message : null);
        }
      } catch (err) {
        console.error('Login error', err);
        authMessage.textContent = 'Erreur de connexion.';
      }
    });
  }

  if (inlineSignupForm) {
    inlineSignupForm.addEventListener('submit', async function(e){
      e.preventDefault();
      authMessage.textContent = '';
      const name = document.getElementById('signupName').value.trim();
      const phone = document.getElementById('signupPhone').value.trim();
      const password = document.getElementById('signupPassword').value;
      try {
        const resp = await fetch('/api/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone, password }) });
        const data = await resp.json();
        if (data && data.success && data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          authMessage.textContent = 'Inscription réussie — vous pouvez maintenant réserver.';
          showBookingIfAuth();
          const pending = localStorage.getItem('pendingBooking');
          if (pending) {
            const p = JSON.parse(pending);
            localStorage.removeItem('pendingBooking');
            document.getElementById('name').value = p.name || '';
            document.getElementById('phone').value = p.phone || '';
            document.getElementById('route').value = p.route || '';
            document.getElementById('payment').value = p.payment || '';
            updatePaymentPreview();
          }
        } else {
          authMessage.textContent = data.message || 'Erreur inscription';
        }
      } catch (err) {
        console.error('Signup error', err);
        authMessage.textContent = 'Erreur d inscription.';
      }
    });
  }
  
  // Toggle signup visibility when user clicks the link
  const showSignupLink = document.getElementById('showSignupLink');
  const signupWrap = document.getElementById('signupWrap');
  if (showSignupLink) {
    showSignupLink.addEventListener('click', function(e){
      e.preventDefault();
      // Save any pending booking and redirect to signup page, prefilling phone if available
      const pending = localStorage.getItem('pendingBooking');
      const loginPhone = document.getElementById('loginPhone')?.value?.trim();
      if (pending) {
        // keep pending as-is
      }
      // If there is a loginPhone, pass it to signup page
      const qs = loginPhone ? `?phone=${encodeURIComponent(loginPhone)}` : '';
      window.location.href = 'signup.html' + qs;
    });
  }

  // Create-account prompt (Yes/No)
  function showCreateAccountPrompt(phone, serverMessage) {
    // avoid duplicate
    if (document.getElementById('createAccountPrompt')) return;

    const prompt = document.createElement('div');
    prompt.id = 'createAccountPrompt';
    prompt.className = 'auth-prompt';

    const msg = document.createElement('p');
    msg.textContent = serverMessage || "Nous ne reconnaissons pas ce compte. Voulez-vous créer un compte ?";
    prompt.appendChild(msg);

    const btnYes = document.createElement('button');
    btnYes.type = 'button';
    btnYes.className = 'auth-prompt-yes';
    btnYes.textContent = 'Oui';
    prompt.appendChild(btnYes);

    const btnNo = document.createElement('button');
    btnNo.type = 'button';
    btnNo.className = 'auth-prompt-no';
    btnNo.textContent = 'Non';
    prompt.appendChild(btnNo);

    const authSection = document.getElementById('authSection');
    if (authSection) authSection.appendChild(prompt);

    btnYes.addEventListener('click', function() {
      // Redirect to signup page, passing phone as query param and keeping pending booking
      const pending = localStorage.getItem('pendingBooking');
      if (!pending && phone) {
        // create a pending booking object with phone so signup can redirect back
        const p = { name: '', phone: phone, route: '', payment: '' };
        localStorage.setItem('pendingBooking', JSON.stringify(p));
      }
      const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
      window.location.href = 'signup.html' + qs;
    });

    btnNo.addEventListener('click', function() {
      prompt.remove();
      // keep login form visible
      document.getElementById('loginPassword')?.focus();
    });
  }
})();