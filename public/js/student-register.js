const registerForm = document.getElementById('studentRegisterForm');

const registerMessage = document.getElementById('registerMessage');

registerForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const email = document.getElementById('email').value.trim();

    const password = document.getElementById('password').value;

    const confirmPassword = document.getElementById('confirmPassword').value;

    const registerButton = document.getElementById('registerButton');

    if (password !== confirmPassword) {
        registerMessage.textContent = 'Passwords do not match.';
        registerMessage.style.color = 'red';
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = 'Creating account...';

    try {

        const response = await fetch('/api/auth/register', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            credentials: 'include',

            body: JSON.stringify({
                email,
                password
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        registerMessage.textContent = 'Account created successfully! You can now log in.';
        registerMessage.style.color = 'green';

        registerForm.reset();

    } catch (error) {

        registerMessage.textContent = error.message;
        registerMessage.style.color = 'red';

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = 'Create Account';

    }

});