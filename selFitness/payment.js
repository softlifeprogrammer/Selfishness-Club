const API = window.API_URL;

/* ── Inline status helper ── */
function showPayStatus(msg, isError) {
    const el = document.getElementById('pay-status');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    el.style.background = isError ? '#2d0a0a' : '#0d2e1a';
    el.style.color = isError ? '#e74c3c' : '#27ae60';
    el.style.border = `1px solid ${isError ? '#c0392b' : '#27ae60'}`;
}

/* ── Auto-fill amount when package is selected ── */
const packageSelect = document.getElementById('membership-package');
const amountInput   = document.getElementById('amount');

packageSelect.addEventListener('change', function() {
    const amount = this.options[this.selectedIndex].getAttribute('data-amount');
    amountInput.value = amount || '';
});

/* ── Pre-fill name and email from profile if logged in ── */
(async function prefillFromProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
        const res = await fetch(`${API}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const user = await res.json();
        const emailEl = document.getElementById('email-address');
        const firstEl = document.getElementById('first-name');
        const lastEl  = document.getElementById('last-name');
        if (emailEl && !emailEl.value && user.email)     emailEl.value = user.email;
        if (firstEl && !firstEl.value && user.firstName) firstEl.value = user.firstName;
        if (lastEl  && !lastEl.value  && user.lastName)  lastEl.value  = user.lastName;
    } catch (e) { /* silent */ }
})();

/* ── Submit ── */
document.getElementById('paymentForm').addEventListener('submit', payWithPaystack, false);

function payWithPaystack(e) {
    e.preventDefault();

    const email  = document.getElementById('email-address').value;
    const amount = parseFloat(document.getElementById('amount').value);

    if (!email)                { showPayStatus('Please enter your email address.', true); return; }
    if (!amount || amount <= 0){ showPayStatus('Please select a membership package.', true); return; }

    const handler = PaystackPop.setup({
        key:       'pk_test_6247c1cd1d060f86949a430d31eaeb94a4dc288c',
        email,
        amount:    amount * 100,
        currency:  'GHS',
        ref:       '' + Math.floor((Math.random() * 1000000000) + 1),
        firstname: document.getElementById('first-name').value,
        lastname:  document.getElementById('last-name').value,
        onClose: function() {
            showPayStatus('Payment window closed. Your payment was not completed.', true);
        },
        callback: async function(response) {
            await verifyPayment(response.reference);
        }
    });

    handler.openIframe();
}

async function verifyPayment(reference) {
    const token = localStorage.getItem('token');

    if (!token) {
        showPayStatus(
            `Payment received (ref: ${reference}). Please log in to verify your membership.`,
            false
        );
        return;
    }

    showPayStatus('Verifying payment…', false);

    try {
        const res = await fetch(`${API}/payments/verify`, {
            method:  'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type':  'application/json'
            },
            body: JSON.stringify({ reference })
        });

        const data = await res.json();

        if (res.ok) {
            showPayStatus('Payment verified! Your membership is now active. Redirecting to dashboard…', false);
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 2500);
        } else {
            showPayStatus(
                `Payment received but verification failed: ${data.message}. Reference: ${reference}. Please contact support.`,
                true
            );
        }
    } catch (err) {
        showPayStatus(
            `Payment received! Reference: ${reference}. Could not auto-verify — please contact support with this reference.`,
            true
        );
    }
}
