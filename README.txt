UNION VOTER LIST — DEMO

Files:
- index.html : app structure
- style.css  : responsive design
- app.js     : app logic and 100 synthetic demo records

Run:
Open index.html in a modern browser, or upload all files to the root of a GitHub
repository and enable GitHub Pages (Deploy from a branch, main, /root).

Privacy:
This package contains synthetic demo records only. Do not publish real NID,
date-of-birth, or voter-identifying data in a public GitHub repository.
Usage history is stored only in the current browser's localStorage; it is not
shared between devices. This is a front-end portfolio demo, not an official
Election Commission application or a secure production database.


PASSWORD ACCESS (DEMO ONLY)
- Shared password: bappymollik
- A password screen is shown before the demo app.
- Successful login is remembered for the current browser tab session.
- Use the Logout button to lock the app again.

IMPORTANT SECURITY LIMITATION
This project is a static GitHub Pages front-end. The password check is performed in
JavaScript, so it is NOT real access control. Anyone with technical knowledge can
download the public app.js/data files or bypass the screen. The SHA-256 digest does
not make a static website secure. Do not add real voter/NID/personal data or rely on
this gate to protect confidential information. For genuine private access, move
data and authentication to a backend such as Supabase Auth + Row Level Security,
and keep private data out of the public GitHub repository.
