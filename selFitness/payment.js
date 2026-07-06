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

    if (!email) {
        alert('Please enter your email address.');
        return;
    }

    if (!amount || amount <= 0) {
        alert('Please select a membership package.');
        return;
    }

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
        callback: function(response) {
            alert('Payment complete! Reference: ' + response.reference);
        }
    });

    handler.openIframe();
}
