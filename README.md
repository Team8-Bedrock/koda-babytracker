![Status](https://img.shields.io/badge/Status-Complete-brightgreen?style=flat-square)

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-React_Three_Fiber-000000?style=flat-square&logo=three.js&logoColor=white)

# Koda
**Baby Tracker**

An offline-first, mobile-friendly app that helps multiple caregivers track and coordinate an infant's daily care, with AI-driven routine insights and HIPAA-ready PDF reports.

Koda is a completed UNT-sponsored capstone project built by **Team Bedrock (Team 8)** from Spring 2025 to Fall 2026.

<table>
  <tr>
    <td align="center"><img src="images/character_selection.gif" alt="Choosing an animal character" width="180"></td>
    <td align="center"><img src="images/feeding_passport.gif" alt="Feeding and Passport (mood explanation)" width="180"></td>
    <td align="center"><img src="images/dark_mode.gif" alt="Dark mode accessibility interface" width="180"></td>
    <td align="center"><img src="images/analytics.PNG" alt="Analytics page" width="180"></td>
  </tr>
  <tr>
    <td align="center"><b>Character Selection</b></td>
    <td align="center"><b>Feeding &amp; Passport</b><br><sub>mood explanation</sub></td>
    <td align="center"><b>Dark Mode</b><br><sub>accessibility interface</sub></td>
    <td align="center"><b>AI Analytics</b></td>
  </tr>
</table>

---

## Live Demos

> 📱 **Koda is designed for phones.** For the best experience, open the web app on your phone's browser. On a computer, it still works, but switch your browser to mobile view (open DevTools and turn on the device toolbar) to see it as intended.

| | Link |
| :--- | :--- |
| **Web app (PWA)** | https://koda-app-8f5h.onrender.com |
| **API** | https://koda-api-r45p.onrender.com |
| **User manual** | [user-manual.md](user-manual.md) |

On a phone, open the web app and choose **Add to Home Screen** from the browser's Share or Menu button to install Koda like a native app.

> The demo is hosted on Render's free tier, so the first request after a quiet period can take a little while to wake up.

---

## Screenshots

<details>
<summary><b>Click to view all screenshots</b></summary>

### Onboarding
<table>
  <tr>
    <td align="center"><img src="images/parent_registration.PNG" alt="Parent registration" width="160"></td>
    <td align="center"><img src="images/avatar_selection.PNG" alt="Avatar selection" width="160"></td>
    <td align="center"><img src="images/add_child.PNG" alt="Add a child" width="160"></td>
    <td align="center"><img src="images/multi_child_header.PNG" alt="Switching between children" width="160"></td>
  </tr>
  <tr>
    <td align="center"><sub>Parent registration</sub></td>
    <td align="center"><sub>Choosing an avatar</sub></td>
    <td align="center"><sub>Adding a child</sub></td>
    <td align="center"><sub>Switching children</sub></td>
  </tr>
</table>

### Logging & Sync
<table>
  <tr>
    <td align="center"><img src="images/log_activity.PNG" alt="Logging an activity" width="160"></td>
    <td align="center"><img src="images/duplicate_entry_detection.PNG" alt="Duplicate entry detection" width="160"></td>
    <td align="center"><img src="images/offline_logging.PNG" alt="Logging while offline" width="160"></td>
    <td align="center"><img src="images/sync_complete.PNG" alt="Sync complete" width="160"></td>
  </tr>
  <tr>
    <td align="center"><sub>Logging a feeding</sub></td>
    <td align="center"><sub>Duplicate detection</sub></td>
    <td align="center"><sub>Offline logging</sub></td>
    <td align="center"><sub>Sync complete</sub></td>
  </tr>
</table>

### Dashboard & Reminders
<table>
  <tr>
    <td align="center"><img src="images/dashboard_darkmode.PNG" alt="Dashboard in dark mode" width="160"></td>
    <td align="center"><img src="images/scheduled_log_notification.PNG" alt="Scheduled reminder" width="160"></td>
  </tr>
  <tr>
    <td align="center"><sub>Dashboard in dark mode</sub></td>
    <td align="center"><sub>Scheduled reminder</sub></td>
  </tr>
</table>

### Analytics & Reports
<table>
  <tr>
    <td align="center"><img src="images/analytics.PNG" alt="Analytics page" width="160"></td>
    <td align="center"><img src="images/export_screen.PNG" alt="PDF export screen" width="160"></td>
    <td align="center"><img src="images/sample_PDF.PNG" alt="Sample PDF report" width="160"></td>
  </tr>
  <tr>
    <td align="center"><sub>Analytics</sub></td>
    <td align="center"><sub>PDF export</sub></td>
    <td align="center"><sub>Sample report</sub></td>
  </tr>
</table>

### Caregivers & Chat
<table>
  <tr>
    <td align="center"><img src="images/caregiver_management.PNG" alt="Caregiver management" width="160"></td>
    <td align="center"><img src="images/chat_room.PNG" alt="Caregiver chat" width="160"></td>
  </tr>
  <tr>
    <td align="center"><sub>Caregiver permissions</sub></td>
    <td align="center"><sub>All Caregivers chat</sub></td>
  </tr>
</table>

</details>

---

## Technical Stack

| Layer | Tools |
| :--- | :--- |
| **Frontend** | React 18, React Router 6, Create React App |
| **3D & animation** | Three.js, React Three Fiber, Drei, custom GLB models |
| **Charts & icons** | Recharts, Lucide |
| **Offline storage** | LocalForage (IndexedDB) with a custom sync engine |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB with Mongoose |
| **Auth** | JSON Web Tokens, bcrypt password hashing |
| **AI** | Google Gemini (`@google/genai`) |
| **Reports & email** | PDFKit, Nodemailer |
| **Testing** | Jest, React Testing Library |
| **Hosting** | Render |

---

## How It Works

1. **A parent signs up** and creates a profile for each child, picking an animal character (frog, bunny, fox, panda, bear, or koala) that becomes the child's avatar and habitat.
2. **Caregivers join** by registering and entering the parent's invite code. The parent approves the request and decides what each caregiver can do.
3. **Everyone logs care** such as feedings, sleep, diaper changes, mood, and playtime from the **+** tab. Logs work with or without a connection.
4. **The dashboard reacts.** The child's 3D character shows a live mood based on recent activity, and "Today's Activities" shows the newest logs.
5. **Offline logs sync later.** Entries saved offline wait in a local queue and are sent to the server when the device reconnects. Possible duplicates are flagged for review instead of being overwritten.
6. **Parents get insights.** Once there are logs on at least 3 separate days within 5 days, the Analytics page builds a routine baseline and Gemini writes short feeding, sleep, and diaper summaries. Parents can export it all as a PDF for a doctor's visit.
7. **The team stays in touch** through the **All Caregivers** group chat and private direct messages, with urgent alerts for time-sensitive moments.

```
koda-babytracker/
├── koda-client/     React app (pages, components, 3D habitats, offline sync)
├── koda-server/     Express API (auth, children, activities, chat, reports, AI)
├── images/          Screenshots used in the docs
└── user-manual.md   Full end-user guide
```

---

## Key Features

- **Parent and caregiver accounts:** separate sign-up paths, invite-code linking, and approval for every caregiver.
- **Multi-child support:** switch between children from the header. Each child has their own avatar, habitat, and logs.
- **Activity logging:** feedings (bottle, breast, solids), sleep, diapers, mood, and playtime, plus scheduled reminders.
- **Offline-first logging:** log anywhere and sync automatically once you're back online.
- **Duplicate detection:** if another caregiver logged the same activity in the last 15 minutes, Koda shows who logged it and when before saving.
- **Animated 3D companions:** each child's animal reacts to their care with moods like happy, sleepy, hungry, or crying, and you can give them a head pat.
- **AI analytics:** trend charts, an adaptive routine baseline, and Gemini-written summaries of notable changes.
- **PDF export:** download activity logs, charts, and summaries for a chosen date range.
- **Caregiver permissions:** parents can turn chat, photos, voice messages, urgent messages, and logging on or off per caregiver, or remove access completely.
- **All Caregivers chat:** one group chat for everyone caring for the child, plus private parent and caregiver threads with photo and voice messages.
- **Urgent message alerts:** a message marked urgent shows a pop-up alert on any page, gets a pulsing red badge on the bell, sits at the top of the notification list, and is pinned in the chat until it's marked seen.
- **Koda Passport (mood explanation):** tap the character to see why it's feeling the way it is, based on the child's recent care, and open the child's profile card with their birthday, age, weight, animal, allergies, and shared notes for caregivers.
- **Dark mode accessibility interface:** a low-glare night theme for late feedings and bedtimes.

---

## Technical Highlights

- **Offline sync engine:** queued activities carry client-side IDs, so the server can recognize retries. Only records the server confirms as processed are removed from the local queue, and failed ones stay for the next attempt.
- **Real-time 3D in the browser:** each habitat is a React Three Fiber scene with an isometric orthographic camera, grounded GLB models, seeded random prop placement, and canvas-baked ground textures. Error boundaries and Suspense fallbacks keep the app usable if a model fails to load.
- **Mood-driven character rigs:** every animal has a rig plus a set of animation components (feeding, sleeping, angry, playtime, and more) chosen from the child's recent activity.
- **Adaptive AI baseline:** the first baseline is kept for comparison while a second one slowly adapts to new routines. Only routine changes seen on at least 3 days within 5 days shift it. Child names and profile details are never sent to Gemini.
- **Role-based API:** every chat, activity, and report route checks the user's JWT and whether they are the child's parent or an approved caregiver with the right permission.
- **Polling notifications:** the client checks for new chats, caregiver requests, and notes on a short interval and groups them in one notification center.

---

## Getting Started (Local Development)

**Prerequisites:** Node.js 18 or newer, npm, and a MongoDB database (local or Atlas).

**1. Clone the repo**

```bash
git clone https://github.com/Team8-Bedrock/koda-babytracker.git
cd koda-babytracker
```

**2. Start the server**

```bash
cd koda-server
npm install
```

Create `koda-server/.env`:

```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=a-long-random-secret
GEMINI_API_KEY=your-gemini-api-key
EMAIL_USER=email-used-for-password-resets
EMAIL_PASS=app-password-for-that-email
CLIENT_URL=http://localhost:3000
PORT=5000
```

```bash
npm start
```

The API runs at `http://localhost:5000`.

**3. Start the client** (in a second terminal)

```bash
cd koda-client
npm install
npm start
```

The app opens at `http://localhost:3000`. In development it talks to `http://localhost:5000`, and production builds use the hosted API (see `koda-client/src/config.js`).

**4. Run the tests**

```bash
cd koda-client
npm test
```

---

## The "Why"

Caring for a newborn takes a whole team, from parents and grandparents to nannies and babysitters. Most of that coordination still happens over scattered texts and sleep-deprived memory. Details slip through the cracks between shifts, leaving parents guessing when a pediatrician asks about feeding or sleep patterns.

Traditional baby trackers only add to the exhaustion. They feel like filling out a spreadsheet on three hours of sleep, and most are built for a single user rather than the entire care circle. We wanted to build something parents would actually enjoy opening: a shared space where the whole care team stays in sync and real answers are always ready when it matters most.

---

## Team

**Team Bedrock (Team 8)**, University of North Texas, Senior Capstone (CSCE 4902.501), Spring 2025 – Fall 2026

**Internal sponsor:** Professor Diana Rabah, University of North Texas

| Name | Role | Contributions | Links |
| :--- | :--- | :--- | :--- |
| Jacinta Thomas | Project Lead | Documentation and project management, database setup and API integration, caregiver-to-parent linking, and multi-child profiles | [LinkedIn](https://www.linkedin.com/in/jacinta-t/) · [GitHub](https://github.com/jt0847) · [Email](mailto:jacinta@jojothomas.com) |
| Abigail Endris | UI/UX Developer | Designed and implemented the app's UI/UX, including coded and sculpted habitat backgrounds, animation code, 3D rendered avatars, and the dark mode accessibility interface, plus JWT authentication logic | [LinkedIn](https://www.linkedin.com/in/abigail-endris/) · [GitHub](https://github.com/endrisabigail) · [Portfolio](https://endrisabigail.github.io/abbie) · [Email](mailto:endrisabigail@gmail.com) |
| Michelle Saeed | Backend Developer | Activity logging, the history page, analysis charts for PDF export, in-app chat, and duplicate detection | [GitHub](https://github.com/michelleis) · [Email](mailto:michelleisaeed@gmail.com) |
| Vanessa Zuniga | Backend Developer | Caregiver account registration, login, and caregiver permissions, the parent and caregiver role system, and the account settings API | [LinkedIn](https://www.linkedin.com/in/vanessa-zunigac/) · [GitHub](https://github.com/zunigacvanessa) · [Email](mailto:zunigacvanessa@gmail.com) |
| Maria Zuniga Vega | Backend Developer | Offline-sync logic, the activity logging schema, and the MongoDB database schema | [LinkedIn](https://www.linkedin.com/in/maria-zuniga-vega/) · [GitHub](https://github.com/MariaZunigaVega) · [Email](mailto:maria1291mm@gmail.com) |

**Support:** kodababytracker@gmail.com

---

## Security and data storage

- Activity requests use authenticated API routes, and passwords are stored as bcrypt hashes. These controls do not by themselves establish HIPAA compliance.
- Encryption at rest for production MongoDB data is a database-provider setting, not something this repository enables or verifies. Before claiming it is enabled, confirm the production cluster and its backups/snapshots are encrypted in the provider account. Store `MONGO_URI` in the hosting provider's secret manager, use TLS, restrict database network access, and use a least-privilege database account.
- Offline activities are stored in browser IndexedDB through LocalForage without application-level encryption. MongoDB provider encryption does not protect data on a device. Do not describe this application as end-to-end encrypted; device storage protection depends on the device and browser profile.
- The client tests cover queue retention and sync response handling. They do not constitute database integration tests or verify provider encryption settings.
- AI summaries may be inaccurate and are not medical advice or a diagnosis. Exported PDF reports contain sensitive information and should be shared through a secure method.
