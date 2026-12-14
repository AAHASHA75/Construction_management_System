# Construction Management System (MERN)

## Run on Windows (Node 20+)
Terminal 1:

    cd backend
    npm install
    copy .env.example .env    (then edit .env with your Atlas URI and a long JWT_SECRET)
    npm run dev

Terminal 2:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. In Atlas, allow your IP under Network Access. Tests: `npm test` in backend.

## Salary rules (please confirm these)
- Payable = carried forward + earned - salary paid - advances. An advance is recovered from earnings.
- Each attendance day keeps the daily wage that applied when it was first recorded.
- Settling closes the open entries and carries any balance (plus or minus) forward. Nothing is deleted.

## Deploy
Build with `npm run build` in frontend. Host `dist` with a rewrite of `/api/*` to the backend (same origin, needed for the login cookie).
Set NODE_ENV=production and HTTPS. Turn on Atlas backups.

## Not yet built (from your prompt)
Dashboard recent activity, quick actions and charts; CSV and separate report screens, date filters, pagination, custom-type manager (types are free text), team invitations,
refresh tokens, audit trail for attendance and salary edits, Swagger docs, API/UI tests, animations, DB transaction around settlement.
