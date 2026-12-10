# Punjab Delayed Birth Registration (Form No. 1) — Auto-Fill Tool

Local-first, browser-only assistant for completing the 7-page Punjab Government **Delayed Registration of Birth (Information Form No. 1)** PDF in English and Punjabi (`ਪੰਜਾਬੀ`).

## Local Development

```bash
npm install
npm run dev
```

## Production & Render Deployment

1. Push this repository to GitHub/GitLab.
2. On Render, either:
   - Use **New + → Blueprint** and select this repo (uses `render.yaml`), or
   - Create a **Web Service** with:
     - **Build Command**: `npm install && npm run build`
     - **Start Command**: `npm start`
     - **Health Check Path**: `/route`

### Health Endpoint
- `GET /route` returns `200 OK` with `{ "status": "ok", "service": "punjab-birth-form-autofill", ... }`.
