# ACCESS_INFO.md

This file documents environment configuration. It must NEVER contain real passwords, API keys, tokens, or secrets.

## Required Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/ai-email-crm
OPENAI_API_KEY=<set locally; never commit>
OPENAI_MODEL=gpt-4o
PORT=5000
CLIENT_URL=http://localhost:5173
```

## MongoDB Setup

1. Install MongoDB Community Edition: https://www.mongodb.com/try/download/community
2. Start MongoDB: `mongod` or use MongoDB Compass
3. Default local URI: `mongodb://localhost:27017/ai-email-crm`
4. No authentication required for local development

## OpenAI Setup

1. Create an account at https://platform.openai.com
2. Generate an API key at https://platform.openai.com/api-keys
3. Set `OPENAI_API_KEY` in your `.env` file
4. Default model: `gpt-4o` (configurable via `OPENAI_MODEL`)
5. The system works without OpenAI but AI features will use fallback responses

## Local Development URLs

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Starting the Application

```bash
# Install dependencies
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..

# Start development (both server and client)
npm run dev

# Or start individually
npm run server   # Backend on port 5000
npm run client   # Frontend on port 5173
```

## How to Obtain Credentials

### MongoDB
- Download from https://www.mongodb.com/try/download
- Or use MongoDB Atlas (free tier): https://www.mongodb.com/atlas

### OpenAI API Key
- Sign up at https://platform.openai.com
- Navigate to API Keys section
- Create a new secret key
- Copy and save locally in `.env`

## Deployment Instructions

### Backend (Server)
1. Set all environment variables in production
2. `cd server && npm run build`
3. `npm start` (runs compiled JavaScript)
4. Ensure MongoDB is accessible from production environment

### Frontend (Client)
1. `cd client && npm run build`
2. Serve the `dist/` folder with any static file server
3. Update `CLIENT_URL` in backend for CORS

## Security Notes

- Never commit `.env` files
- Never expose `OPENAI_API_KEY` to the frontend
- Use HTTPS in production
- Restrict MongoDB network access in production
- Rotate API keys periodically
