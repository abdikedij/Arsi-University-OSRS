const loginForm = document.getElementById('loginForm');

const loginMessage = document.getElementById('loginMessage');

const loginButton = document.getElementById('loginButton');

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const email = document.getElementById('email').value.trim();

    const password = document.getElementById('password').value;

    loginButton.disabled = true;
    loginButton.textContent = 'Logging in...';

    try {

        const response = await fetch('/api/auth/login', {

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
            throw new Error(result.message || 'Login failed.');
        }

        loginMessage.textContent = 'Login successful!';
        loginMessage.style.color = 'green';

        if (result.user.role === 'admin') {

            window.location.href = '/admin-dashboard.html';

        } else {

            window.location.href = '/student-dashboard.html';

        }

    } catch (error) {

        loginMessage.textContent = error.message;
        loginMessage.style.color = 'red';

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = 'Login';

    }

});