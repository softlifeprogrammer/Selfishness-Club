const API = 'http://localhost:3000';

const packageSelect = document.getElementById('membership-package');
const amountInput = document.getElementById('amount');

packageSelect.addEventListener('change', function() {
    const selectedOption = this.options[this.selectedIndex];
    const amount = selectedOption.getAttribute('data-amount');
    amountInput.value = amount || '';
});

const paymentForm = document.getElementById('paymentForm');
paymentForm.addEventListener('submit', payWithPaystack, false);

function payWithPaystack(e) {
    e.preventDefault();

    const email = document.getElementById('email-address').value;
    const amount = parseFloat(document.getElementById('amount').value);

    if (!email) { alert('Please enter your email address.'); return; }
    if (!amount || amount <= 0) { alert('Please select a membership package.'); return; }

    const firstName = document.getElementById('first-name').value;
    const lastName = document.getElementById('last-name').value;

    let handler = PaystackPop.setup({
        key: 'pk_test_6247c1cd1d060f86949a430d31eaeb94a4dc288c',
        email: email,
        amount: amount * 100,
        currency: 'GHS',
        ref: '' + Math.floor((Math.random() * 1000000000) + 1),
        firstname: firstName,
        lastname: lastName,
        onClose: function() {
            alert('Payment window closed.');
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
        alert('Payment received! Reference: ' + reference + '\n\nPlease log in to complete verification.');
        return;
    }

    try {
        const res = await fetch(`${API}/payments/verify`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reference })
        });

        const data = await res.json();

        if (res.ok) {
            alert('Payment verified successfully!\nReference: ' + reference + '\n\nYour membership is now active.');
            window.location.href = 'dashboard.html';
        } else {
            alert('Payment received but verification failed: ' + data.message + '\nReference: ' + reference + '\nPlease contact support with your reference number.');
        }
    } catch (err) {
        alert('Payment received!\nReference: ' + reference + '\n\nCould not verify automatically. Please contact support with this reference.');
    }
}
