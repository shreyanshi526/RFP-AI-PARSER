# Docker Setup Guide

## Quick Start

1. **Create `.env` file in root directory:**
```bash
cp .env.example .env
```

2. **Edit `.env` file with your credentials:**
   - Add your `OPENAI_API_KEY`
   - Add your SMTP credentials (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, etc.)
   - **IMPORTANT**: For Docker, MongoDB URI should be: `MONGODB_URI=mongodb://mongodb:27017/aerchain`
     (uses service name `mongodb` instead of `localhost`)

3. **Start services:**
```bash
docker-compose up -d
```

4. **Check logs:**
```bash
docker-compose logs -f
```

## Environment Variables Location

**Important**: Docker Compose reads the `.env` file from the **root directory** (where `docker-compose.yml` is located), NOT from `backend/` directory.

If you have your `.env` file in `backend/`, you need to:
1. Copy it to root: `cp backend/.env .env`
2. Update `MONGODB_URI` to use Docker service name: `mongodb://mongodb:27017/aerchain`

## MongoDB Connection

When running in Docker:
- Use service name: `mongodb://mongodb:27017/aerchain`
- MongoDB is accessible on `localhost:27017` from your host machine
- Data persists in Docker volumes

When running locally (without Docker):
- Use: `mongodb://localhost:27017/aerchain`

## Troubleshooting

### Environment variables not loading
- Ensure `.env` file is in the root directory (same level as `docker-compose.yml`)
- Check that variable names match exactly (case-sensitive)
- Restart containers after changing `.env`: `docker-compose restart`

### MongoDB connection issues
- Ensure MongoDB service is healthy: `docker-compose ps`
- Check MongoDB logs: `docker-compose logs mongodb`
- Verify MongoDB URI uses service name `mongodb` (not `localhost`) in Docker

### Port conflicts
- If port 3000, 3001, or 27017 are already in use, stop those services or change ports in `docker-compose.yml`

