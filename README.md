# festprofile
Offline-first PWA for scheduling, customizing, and remembering to change your profile pictures on holidays, special occasions, and birthdays — with support for Portuguese (Brazil), seasonal effects, and local privacy. 


festprofile/
├── index.html # Home screen, onboarding (arrow) and dashboard
├── manifest.json # Configuration to install as a PWA on mobile
├── sw.js # Service Worker (notifications and offline mode)
├── README.md # Project presentation for GitHub
├── DATAS-E-ARQUITETURA.md # Technical documentation of dates and rules (.md)
├── assets/ # Direct integration with the @luis0s1 Ecosystem
│ ├── index.html # Standalone pop-up (if you want to open directly)
│ ├── style.css # Styles of the ecosystem pop-up
│ └── script.js # Logic of Searching for ecosystem.json in the background
├── css/
│ └── style.css # Minimalist visual with light blur and responsive design
├── js/
│ ├── app.js # Main logic, onboarding, and localStorage
│ ├── i18n.js # Automatic translations (PT, EN, ES)
│ ├── notifications.js # Reminders (15 days before / 15 days after)
│ ├── effects.js # Visual effects (snow, confetti, particles)
│ └── data/ # Dates split into separate files
│ ├── global.js # Global dates (Christmas, Easter, New Year...)
│ ├── countries.js # Dates by country (Independence Day, Carnival...)
│ ├── states.js # Dates by state (Saint John's Day in Bahia, etc.)
│ └── extras.js # Extras (Mathematics Day, religions, celebrities)
