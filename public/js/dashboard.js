document.addEventListener('DOMContentLoaded', async () => {

    const totalStudents = document.getElementById('totalStudents');
    const logoutButton = document.getElementById('logoutButton');

    try {

        const response = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (!response.ok) {
            window.location.href = '/login.html';
            return;
        }

        const result = await response.json();

        if (result.user.role !== 'admin') {
            window.location.href = '/login.html';
            return;
        }

        const studentsResponse = await fetch('/api/students', {
            credentials: 'include'
        });

        if (!studentsResponse.ok) {
            throw new Error('Unable to retrieve students.');
        }

        const students = await studentsResponse.json();

        totalStudents.textContent = Array.isArray(students)
            ? students.length
            : 'Unavailable';

    } catch (error) {

        totalStudents.textContent = 'Unavailable';
        console.error(error);

    }

    logoutButton.addEventListener('click', async () => {

        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });

        if (response.ok) {
            window.location.href = '/login.html';
        }

    });

});