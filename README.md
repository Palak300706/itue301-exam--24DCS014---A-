# MediSlot Clinic Appointment Booking System

**ITUE301 Set B · Roll 24dcs014 · Batch A**

MediSlot lets patients book, view and cancel visits. It also lets doctors move a visit to the next status through the API.

## Run the demo

Extract the ZIP. Open a terminal in the `MediSlot` folder. You need Node.js 22.12 or newer and internet for the first run.

```bash
npm ci
npm run demo
```

Open <http://127.0.0.1:4000>. The demo starts a real, temporary MongoDB, adds three doctors, and prints the password for both accounts. Use `patient@example.test` to book a visit and `doctor@example.test` for the Doctor panel. Press Ctrl+C to stop. Demo data resets each run. If port 4000 is busy, set `DEMO_PORT` to a free port and use the URL printed in the terminal.

## Run with your own MongoDB

1. Start MongoDB Community Server 7 or later. Use a local database such as `mongodb://127.0.0.1:27017/medislot`, or use your Atlas connection string.
2. Run `npm ci` in the project folder. In `backend`, copy `.env.example` to `.env`. Set `MONGO_URI`, `PORT` and `JWT_SECRET` (a long random string).
3. To add test accounts and doctors, set `DEMO_PASSWORD` in `backend/.env` and run `npm run seed` inside `backend`. The seed keeps existing records and passwords.
4. Run `npm start` inside `backend`. In another terminal, run `npm run dev` inside `frontend` and open the URL Vite prints. If you change the API port, copy `frontend/.env.example` to `frontend/.env` and update `VITE_API_URL`.

## What to test

- Book a video visit with Dr. Mira Shah. The fee changes from ₹500 to ₹400. Submit the same slot again to see the conflict message.
- Open **My appointments**. Try the **Status** and **Visit type** filters. Cancel a booked visit. The same slot can now be booked again.
- Log out and use the doctor account to open **Doctor panel**. The page lists the visit steps. Use Postman to check in a patient and move the visit through those steps.
- Import `MediSlot.postman_collection.json` into Postman to check the API. Start with a fresh demo, set the collection variable `demoPassword` to the password in the terminal, then run the collection in order. Set `baseUrl` if you use another port. To run again, restart the demo first.

## Task 2 | Build measurements

I ran the same Vite production build twice. The first build used a normal DoctorPanel import. The second used `React.lazy`.

| Build | Main JS (bytes) | Main JS, gzip (Vite) | Separate DoctorPanel JS |
| --- | ---: | ---: | ---: |
| Normal import | 272,695 | 86.36 kB | None |
| Lazy import | 273,237 | 86.74 kB | 704 bytes |

The lazy build added a little loader code to the main bundle. The panel is small, so the main bundle got slightly bigger. The browser only fetched the panel file when the doctor page opened.

## Task 3 | Richardson Maturity Model

**Level 2.** The API uses URLs for resources such as doctors and appointments. It uses HTTP methods and status codes.
It does not send links that tell API clients what actions they can do next.

## Task 5 | Cache measurements

I measured six `GET /api/v1/doctors` requests on a local demo using Newman, the Postman collection runner. I used the doctor update to clear the cache before each MISS.

| Run | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 4 | 3 |
| 2 | 4 | 2 |
| 3 | 4 | 3 |
| **Average** | **4.00** | **2.67** |

In this test, a HIT was quicker because the server reused its saved doctor list.

## Task 5 | Three backend servers

- Each server has its own cache. Use shared Redis so an update on one server clears the list for all three.
- The event stays on the server that emitted it, and a restart can lose the reminder. Use a durable job queue and a worker that can retry.
- Two servers can both see an open slot at the same time. This app uses a MongoDB unique index for active slots. MongoDB accepts just one booking and the API returns 409 for the other.
- Keep the API servers stateless. They can verify JWTs with the same secret and use shared services for data and background jobs.

## Where to look in the code

| What | File |
| --- | --- |
| Pages, routes and login state | `frontend/src/main.jsx`, `frontend/src/AuthContext.jsx` |
| Fee preview and booking cards | `frontend/src/pages/BookAppointmentPage.jsx`, `frontend/src/components/AppointmentCard.jsx` |
| Filters and cancelling | `frontend/src/pages/MyAppointmentsPage.jsx` |
| Database fields and indexes | `backend/models.js` |
| Booking, slot checks and status updates | `backend/routes/appointments.js` |
| Doctor cache and removal | `backend/routes/doctors.js` |
| Reminder that runs while the API responds | `backend/events/appointmentEvents.js`, `backend/listeners/reminderListener.js` |

## Official exam hand-in

The paper asks for a public GitHub repo called `itue301-exam-24dcs014-A`. Put the repository link, final commit SHA and `24dcs014_SetB_Report.pdf` in the faculty Google Form. For WhatsApp, attach the ZIP as a document.
