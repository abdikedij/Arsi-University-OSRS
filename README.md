# Arsi University Online Student Registration System (OSRS)

## 1. About the Project

The Online Student Registration System (OSRS) is a web-based application developed as a Web Programming Mini Project for the Department of Computer Science at Arsi University.

The project focuses on making student registration and record management easier through a web-based platform. It provides a way for student information to be registered, stored, accessed, and managed using a centralized database.

The system has two main types of users: students and administrators. Students can create accounts, log in, and view their registration information. Administrators can manage student records, including adding new students, viewing existing records, updating information, and deleting records.

This project was developed using HTML, CSS, JavaScript, Node.js, Express.js, and MySQL.

## 2. Project Objectives

The main purpose of developing this system is to improve how student registration information is handled at the university.

The specific objectives are:

- To make the student registration process easier and more organized.
- To reduce the difficulties of managing student records manually.
- To store student information in a centralized MySQL database.
- To allow administrators to add, view, update, and delete student records.
- To provide students with access to their personal registration information.
- To apply frontend and backend programming concepts to a practical web application.

## 3. Technologies Used

The following technologies and tools were used during the development of the system.

### Frontend Technologies

- **HTML5:** Used to create the structure of the web pages.
- **CSS3:** Used to design the interface and make the application responsive.
- **JavaScript:** Used to handle user interactions, form validation, and communication with the backend.

### Backend Technologies

- **Node.js:** Used to run JavaScript on the server side.
- **Express.js:** Used to create the server and manage API routes.

### Database

- **MySQL:** Used to store student information, department details, and user account information.

### Additional Tools and Packages

- **Visual Studio Code:** Used as the development environment.
- **npm:** Used to install and manage project packages.
- **mysql2:** Used to connect the application to MySQL.
- **bcrypt:** Used for password hashing.
- **Express Session:** Used to manage authenticated user sessions.
- **express-mysql-session:** Used to store sessions in MySQL.

## 4. Main Features

The system provides different features for students and administrators.

### Student Features

- Create a student account using an existing registered student email.
- Log in using an email and password.
- Access a personal student dashboard.
- View personal registration information.
- Log out of the system.

### Administrator Features

- Log in using an administrator account.
- Access the administrator dashboard.
- View the total number of registered students.
- View student records.
- Search for student information.
- Register new students.
- Update existing student information.
- Delete student records.
- Log out of the system.

## 5. Project Structure

The project is organized into different folders to keep the frontend, backend, database, and supporting files separate.

```text
Online-Student-Registeration-System/
│
├── database/
│
├── docs/
│
├── public/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── login.js
│   │   ├── dashboard.js
│   │   └── student-dashboard.js
│   │
│   ├── images/
│   │
│   ├── index.html
│   ├── login.html
│   ├── student-register.html
│   ├── admin-dashboard.html
│   └── student-dashboard.html
│
├── scripts/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── utils/
│
├── tests/
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## 6. Installation and Setup

Follow these steps to run the application on a local computer.

### Requirements

Before running the project, make sure the following tools are installed:

- Node.js
- npm
- MySQL Server
- Visual Studio Code
- A modern web browser

### Step 1: Open the Project

Open the project folder in Visual Studio Code.

### Step 2: Install Dependencies

Open the terminal inside the project folder and run:

```bash
npm install
```

This installs the packages required by the application.

### Step 3: Create the Database

Open MySQL Workbench and create a database named:

```sql
CREATE DATABASE student_registration;
```

Create the required tables (`students`, `departments`, and `users`) using the database SQL scripts or schema prepared for this project.

### Step 4: Configure Environment Variables

Create a `.env` file in the main project folder and add your local configuration.

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_registration
SESSION_SECRET=your_session_secret
```

Replace the example values with your actual local database credentials and a strong session secret.

Do not share or upload your `.env` file publicly.

### Step 5: Start the Server

Run the following command in the terminal:

```bash
node server.js
```

If the configuration is correct, the application should connect to MySQL and start the Express server.

### Step 6: Open the Application

Open a web browser and visit:

```text
http://localhost:5000
```

The login page can also be opened directly:

```text
http://localhost:5000/login.html
```

## 7. Database Information

The application uses MySQL to store and manage information.

The main database tables are:

### Students Table

Stores student registration information, including:

- Student ID
- First name
- Last name
- Email
- Department
- Year of study
- Registration date

### Departments Table

Stores the available university departments and their descriptions.

### Users Table

Stores user account information, including:

- User ID
- Student ID
- Email
- Hashed password
- User role
- Account creation date

These tables help organize student registration information and user authentication.

## 8. Security Considerations

Several basic security measures have been implemented in the system:

- Passwords are hashed using bcrypt rather than stored as plain text.
- Sessions are used to maintain authenticated users.
- Student and administrator accounts have different roles.
- Protected API routes restrict access to authorized users.
- Server-side validation is used to check submitted information.
- Parameterized database queries are used to help prevent SQL injection.

Additional measures, including student identity verification, email verification, and production-ready session protection, are still necessary before public deployment.

## 9. Project Status

The main parts of the Online Student Registration System have been developed, including student registration, student record management, user authentication, and separate dashboards for students and administrators.

Testing, documentation, and final improvements are being carried out to prepare the system for academic submission.

## 10. Project Information

**University:** Arsi University

**College:** College of Business and Economics

**Department:** Computer Science

**Program:** Third Year Regular Program

**Course:** Web Programming

**Project Title:** Online Student Registration System (OSRS)