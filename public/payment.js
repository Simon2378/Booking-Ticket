// Get user info from URL
const urlParams = new URLSearchParams(window.location.search);
const name = urlParams.get("name");
const phone = urlParams.get("phone");
const route = urlParams.get("route");
const payment = urlParams.get("payment");

// Require login: if no token, save pending booking and redirect to login
const token = localStorage.getItem('token');
if (!token) {
  const pending = { name, phone, route, payment };
  localStorage.setItem('pendingBooking', JSON.stringify(pending));
  window.location.href = 'login.html';
}

// Determine expected password length based on payment method
const expectedLength = (payment && payment.toLowerCase().includes('orange')) ? 4 : 5;

// Update helper text and input attributes on load
const passwordInput = document.getElementById('password');
const passwordHelp = document.getElementById('passwordHelp');
if (passwordInput) {
  passwordInput.setAttribute('maxlength', expectedLength);
  passwordInput.setAttribute('inputmode', 'numeric');
  passwordInput.setAttribute('pattern', `\\d{${expectedLength}}`);
}
if (passwordHelp) {
  passwordHelp.textContent = `Entrez exactement ${expectedLength} chiffres pour ${payment || 'Mobile Money'}`;
}
// show payment logo in payment page if available
const paymentLogo = document.getElementById('paymentLogo');
if (paymentLogo) {
  if (payment && payment.toLowerCase().includes('orange')) paymentLogo.src = 'images/orange.png';
  else paymentLogo.src = 'images/momo.png';
}

// Prevent non-digit characters while typing
if (passwordInput) {
  passwordInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, expectedLength);
  });
}

// Form submit validation
document.getElementById("paymentForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const password = (document.getElementById("password").value || '').trim();
  const re = new RegExp(`^\\d{${expectedLength}}$`);

  if (!re.test(password)) {
    alert(`Mot de passe invalide. Entrez exactement ${expectedLength} chiffres.`);
    return;
  }
  // Show SMS simulation
  document.getElementById("smsNumber").textContent = phone;
  document.getElementById("smsBox").classList.remove("hidden");
  passwordHelp.textContent = 'Simulation locale — Aucun débit. Enregistrement de la réservation...';

  // Save booking on the server (requires JWT token)
  const bookingPayload = { name, phone, route, payment, amount: '4000 XAF' };

  fetch('/api/book', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(bookingPayload)
  })
    .then(r => r.json())
    .then(data => {
      if (data && data.success) {
        passwordHelp.textContent = 'Réservation enregistrée (mode test) — aucun débit.';
        // After 3 seconds redirect to ticket page with booking id
        setTimeout(() => {
          const url = `ticket.html?name=${encodeURIComponent(name)}&phone=${encodeURIComponent(phone)}&route=${encodeURIComponent(route)}&payment=${encodeURIComponent(payment)}&bookingId=${encodeURIComponent(data.bookingId || '')}`;
          window.location.href = url;
        }, 3000);
      } else if (data && data.message && data.message.toLowerCase().includes('token')) {
        alert('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        window.location.href = 'login.html';
      } else {
        console.error('Booking error', data);
        alert('Erreur lors de l enregistrement de la réservation. Voir la console.');
      }
    })
    .catch(err => {
      console.error('Booking save error', err);
      alert('Erreur serveur lors de l enregistrement. Voir la console.');
    });
});