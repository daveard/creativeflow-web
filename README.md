# CreativeFlow Web

React Vite frontend untuk CreativeFlow Agency Management System. Aplikasi ini menyediakan dashboard agency dan client portal untuk tracking project, task, invoice, transaksi, report, dan file.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- Axios
- Sanctum token auth

## Installation

1. Install dependency frontend:

```bash
npm install
```

2. Buat `.env` frontend jika API tidak memakai default lokal:

```bash
VITE_API_URL=http://127.0.0.1:8000/api
```

3. Jalankan dev server:

```bash
npm run dev
```

4. Build production:

```bash
npm run build
```

## Auth Areas

- Agency dashboard memakai token dari `auth-storage`.
- Client portal memakai token terpisah dari `client-auth`.
- Keduanya memakai `VITE_API_URL` sebagai base URL API.

## Production Notes

- Jangan sertakan `.env`, `node_modules`, atau folder `dist` dalam source handoff.
- Set `VITE_API_URL` ke API production.
- Build hasil production dibuat dengan `npm run build`.
