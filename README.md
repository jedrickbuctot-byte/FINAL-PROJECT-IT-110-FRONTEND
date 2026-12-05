# Jumawan Dental Clinic – Online Booking (React + Tailwind)

Front-end for the dental booking ERD (`docs/Dental_appointment_erd.drawio`).
Data is stored in the browser (localStorage), so no backend is needed to try it.

## Run
Requires Node.js 18+.
```bash
npm install
npm run dev      # open the URL shown (usually http://localhost:5173)
npm run build    # production build in /dist
```

## Demo accounts (footer "Staff login" or /admin/login)
| Role | Email | Password |
|---|---|---|
| Admin | admin@jumawandental.com | admin123 |
| Staff | staff@jumawandental.com | staff123 |

Demo patient booking for "My Booking": `DNT-DEMO02` / `juan@example.com`
To reset all data, clear localStorage in your browser's dev tools.

## Pages
| Public (no login) | Admin (login) |
|---|---|
| `/` Home | `/admin/login` Login |
| `/about` About us + photo gallery | `/admin` Dashboard |
| `/services` Services | `/admin/appointments` and `/admin/appointments/:id` |
| `/contact` Contact us + map | `/admin/feedback` |
| `/book`, `/booking/success/:ref`, `/track` | `/admin/services`, `/admin/users` (admin only) |

## Folder structure (one folder per module)
```
src/
├── main.jsx, App.jsx            entry + routes
├── layouts/                     PublicLayout (navbar/footer), AdminLayout (sidebar)
├── modules/
│   ├── public/                  patient side
│   │   ├── home/                HomePage
│   │   ├── about/               AboutPage
│   │   ├── services/            ServicesPage
│   │   ├── contact/             ContactPage
│   │   └── booking/             BookingPage, BookingSuccessPage, TrackPage
│   └── admin/                   staff / admin side
│       ├── auth/                LoginPage
│       ├── dashboard/           DashboardPage
│       ├── appointments/        AppointmentsPage, AppointmentDetailPage
│       ├── feedback/            FeedbackPage
│       ├── services/            ServicesAdminPage
│       └── users/               UsersPage
├── components/                  reusable UI (ImageGallery, StatusBadge, Stars, AppointmentSummary, ProtectedRoute, ui.js)
├── context/                     AuthContext
├── services/                    one file per ERD table + api.js (single entry) + db.js (localStorage)
├── data/                        seed.js (starter data), gallery.js (clinic photos list)
├── assets/images/               logo + clinic photos + map
└── utils/                       constants.js (clinic info, statuses), format.js
docs/                            CONCEPT.md + the ERD file
```

## Editing clinic info
- Name, address, phones, hours: `src/utils/constants.js`
- Photos and captions: `src/data/gallery.js` (images in `src/assets/images/`)
