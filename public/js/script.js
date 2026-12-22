console.log('JavaScript is working!')
let allStudents = [];

const registrationForm = document.getElementById('registrationForm');
console.log(registrationForm);

registrationForm.addEventListener('submit', async (event) => {
    
    event.preventDefault();
    const registrationMessage = document.getElementById('registrationMessage');
    //Check form Validity
    if(!registrationForm.checkValidity()) {
        registrationForm.reportValidity();
        return;
    }
    console.log('Form submitted successfully!');

    const studentData = {
        first_name: document.querySelector('#first_name').value,
        last_name: document.querySelector('#last_name').value,
        email: document.querySelector('#email').value,
        department: document.querySelector('#department').value,
        year_of_study: Number(document.querySelector('#year_of_study').value)
    };

    try {
        console.log('Sending request to backend...');
        const response = await fetch('http://localhost:5000/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });

        console.log('Server response :', response.status);

        const result = await response.json();

        if (!response.ok) {
    throw new Error(
        result.error
            ? `${result.message}: ${result.error}`
            : result.message || 'Registration failed'
    );
}

   // Show a success message after registration
registrationMessage.textContent = 'Student registered successfully!';
registrationMessage.className = 'success-message';

registrationForm.reset();

console.log(result);

} catch (error) {

    // Show an error message if registration fails
    registrationMessage.textContent = error.message;
    registrationMessage.className = 'error-message';

    console.error(error);
}
});

// Display Registered Students
const loadStudentsButton = document.getElementById('loadStudents');

const tableBody = document.getElementById('studentsTableBody');

loadStudentsButton.addEventListener('click', async () => {

    console.log('View Students button clicked!');

    try {
        const response = await fetch('http://localhost:5000/api/students');

        if (!response.ok) {
            throw new Error('Failed to retrieve students');
        }

        allStudents = await response.json();

        displayStudents(allStudents);

    } catch (error) {
        console.log('Error retrieving students:', error);
    }
});


// Display Students in the Table
function displayStudents(students) {

    tableBody.innerHTML = '';

    students.forEach(student => {

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${student.student_id}</td>
            <td>${student.first_name}</td>
            <td>${student.last_name}</td>
            <td>${student.email}</td>
            <td>${student.department}</td>
            <td>${student.year_of_study}</td>
            <td>
                <button class="edit-btn" data-id="${student.student_id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${student.student_id}">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}


// Search Registered Students
const searchStudent = document.getElementById('searchStudent');

searchStudent.addEventListener('input', () => {

    const searchValue = searchStudent.value.toLowerCase().trim();

    const filteredStudents = allStudents.filter(student => {

        return (
            student.student_id.toString().includes(searchValue) ||
            student.first_name.toLowerCase().includes(searchValue) ||
            student.last_name.toLowerCase().includes(searchValue) ||
            student.email.toLowerCase().includes(searchValue)
        );

    });

    displayStudents(filteredStudents);
});

// Delete a registered student
document.getElementById('studentsTableBody').addEventListener('click', async (e) => {
    if (e.target.classList.contains('edit-btn')) {

    const studentId = e.target.dataset.id;

    const firstName = prompt('Enter new first name:');
    const lastName = prompt('Enter new last name:');
    const email = prompt('Enter new email:');
    const department = prompt('Enter new department:');
    const year = prompt('Enter new year of study:');

    if (!firstName || !lastName || !email || !department || !year) {
        alert('All fields are required!');
        return;
    }

    const updatedData = {
        first_name: firstName,
        last_name: lastName,
        email: email,
        department: department,
        year_of_study: Number(year)
    };

    try {
        const response = await fetch(`https://arsi-university-osrs-production.up.railway.app/api/students/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Update failed');
        }

        alert('Student updated successfully!');

        document.getElementById('loadStudents').click();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
};

    if (e.target.classList.contains('delete-btn')) {

        const studentId = e.target.dataset.id;

        const confirmDelete = confirm('Are you sure you want to delete this student?');

        if (!confirmDelete) return;

        try {
            const response = await fetch(`http://localhost:5000/api/students/${studentId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (!response.ok) {
                alert(result.message);
                return;
            }

            alert('Student deleted successfully!');

            document.getElementById('loadStudents').click();

        } catch (error) {
            console.error('Error deleting student:', error);
        }
    }
});