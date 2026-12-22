document.addEventListener('DOMContentLoaded', async () => {

    const dashboardMessage = document.getElementById('dashboardMessage');

    try {

        // Check the logged-in user
        const authResponse = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (!authResponse.ok) {
            window.location.href = '/login.html';
            return;
        }

        const authResult = await authResponse.json();

        if (authResult.user.role !== 'student') {
            window.location.href = '/login.html';
            return;
        }

        // Retrieve the student's own information
        const response = await fetch('/api/students/mine', {
            credentials: 'include'
        });

        const student = await response.json();

        if (!response.ok) {
            throw new Error(student.message || 'Unable to retrieve student information.');
        }

        document.getElementById('studentId').textContent = student.student_id;
        document.getElementById('firstName').textContent = student.first_name;
        document.getElementById('lastName').textContent = student.last_name;
        document.getElementById('studentEmail').textContent = student.email;
        document.getElementById('department').textContent = student.department;
        document.getElementById('studyYear').textContent = student.year_of_study;

    } catch (error) {

        dashboardMessage.textContent = error.message;
        dashboardMessage.style.color = 'red';

        console.error(error);

    }

    // Logout
    document.getElementById('logoutButton').addEventListener('click', async () => {

        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });

            if (response.ok) {
                window.location.href = '/login.html';
            }

        } catch (error) {
            dashboardMessage.textContent = 'Unable to log out. Please try again.';
        }

    });

});