# MediNest: Clinic Appointment Booking System
Your Health, Our Priority. A frontend-only demonstration built with HTML5, CSS3 and vanilla JavaScript.

## Run it
1. Extract the zip.
2. Open index.html in a current browser (Chrome, Edge, Firefox or Safari).

If your browser does not keep data between pages when opened as a file, use the VS Code "Live Server" extension.
An internet connection is only needed for the two Google Fonts; without it, system fonts are used.

## Files
- index.html, doctors.html, appointment.html, my-appointments.html, about.html
- css/style.css: design system, light and dark themes, responsive rules
- js/data.js: departments, fictional doctors, illustrated portraits
- js/app.js: header, footer, theme, sound, storage, dialogs, shared helpers
- js/home.js, doctors.js, booking.js, appointments.js, about.js: page logic

## Notes
- Appointments, theme and sound choice are stored in LocalStorage.
- Sound is off until you turn it on.
- Status becomes "Completed" once the appointment time has passed.
- Doctors, testimonials, fees and contact details are fictional.
- To use photographs, add photo:'images/name.jpg' to a doctor in js/data.js (use images you have permission to use).
