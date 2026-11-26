# Assignment Tracker

A front-end CSE326 Internet Programming project built with HTML5, CSS3 and JavaScript.

## Run the project

1. Extract the ZIP folder.
2. Open `Assignment/index.html` in Chrome, Edge or Firefox.
3. Register a student account or an instructor account.
4. Students must enter a numeric registration number during registration and use that number to log in.
5. Instructors log in using their email address.

## Demo administrator

- Email: `admin@assignmenttracker.local`
- Password: `Admin@123`

The administrator account is created automatically in the browser the first time the login page loads.

## Main features

- Student, instructor and administrator dashboards
- Student registration number and staff email login
- Assignment creation with deadline, marks, instructions and optional guideline attachment
- Student assignment search and course/status filters
- Student file or link submission, submission history and resubmission workflow
- Instructor submission search by student name or registration number
- Instructor review, marks and feedback
- Admin overview of users, assignments and submissions
- Charcoal-and-orange interface, responsive layout, SVG logo and favicon

## Browser storage notes

This is a client-side demonstration. User accounts, assignments and submissions are stored in the browser's `localStorage`. Small guideline and submission files are read using `FileReader` and saved as data URLs. Keep each file under 300 KB. Data is local to the browser profile and is not shared with another device.

Do not use real passwords or confidential files. A production system needs a backend, a database, secure password hashing, server-side role checks and proper file storage.

See `SYLLABUS_AUDIT.md` for the CSE326 topic mapping and the small browser-API extension used for file attachments.
