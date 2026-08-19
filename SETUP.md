# SETUP.md

## How to Run the AI Email Automation & CRM System

### Prerequisites

- Node.js 18 or higher
- MongoDB (local, Docker, or Atlas)
- OpenAI API key (optional - system works without it)

---

### Step 1: Install MongoDB

Choose one option:

**Option A - Docker (recommended):**
```bash
docker run -d --name ai-crm-mongo -p 27017:27017 -v ai-crm-data:/data/db mongo:7
```

**Option B - Install locally on Ubuntu/Debian:**
```bash
wget -qO- https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update && sudo apt install -y mongodb-org
sudo systemctl start mongod
```

**Option C - MongoDB Atlas (free cloud):**
1. Go to https://www.mongodb.com/atlas
2. Create a free account and cluster
3. Get your connection string
4. Update MONGODB_URI in .env (see Step 2)

---

### Step 2: Configure Environment

```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"
cp .env.example .env
```

Edit the .env file with a text editor:

```
MONGODB_URI=mongodb://localhost:27017/ai-email-crm
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o
PORT=5000
CLIENT_URL=http://localhost:5173
```

If using MongoDB Atlas, replace MONGODB_URI with your Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-email-crm
```

---

### Step 3: Install Dependencies

```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"

npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

---

### Step 4: Start the Application

**Option A - Start both at once (one terminal):**
```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"
npm run dev
```

**Option B - Start separately (two terminals):**

Terminal 1 (Backend):
```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"
npm run server
```

Terminal 2 (Frontend):
```bash
cd "/home/orhan/Desktop/EMAIL AUTOMATION & CRM SYSTEM"
npm run client
```

---

### Step 5: Open in Browser

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

---

### Optional: Enable AI Features

To enable AI email classification, drafting, and analysis:

1. Create an account at https://platform.openai.com
2. Generate an API key at https://platform.openai.com/api-keys
3. Add the key to your .env file:
```
OPENAI_API_KEY=sk-your-key-here
```

The system works without an OpenAI key. AI features will return fallback responses instead of calling OpenAI.

---

### Troubleshooting

**Port 5000 already in use:**
Change PORT in .env to another value (e.g., 5001).

**Port 5173 already in use:**
Vite will prompt to use another port automatically.

**MongoDB connection refused:**
Make sure MongoDB is running:
```bash
# Docker
docker ps | grep ai-crm-mongo

# Local
sudo systemctl status mongod
```

**OpenAI errors:**
Check that your API key is valid and has credits. The system still runs without it.

**Frontend shows blank page:**
Make sure the backend server is running first, then start the frontend.

---

### Quick Reference Commands

| Command | Description |
|---------|-------------|
| npm run dev | Start server + client together |
| npm run server | Start backend only |
| npm run client | Start frontend only |
| npm run build | Build both for production |
| cd server && npm test | Run backend tests |
