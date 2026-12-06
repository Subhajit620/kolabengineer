# Kolab Engineer — Web, App, SEO & Electronics Platform (MERN Stack)

Full-stack **MERN (MongoDB Atlas, Express, React, Node.js)** platform for **Kolab Engineer** (*Innovation for the nation*), covering **Web & Mobile Apps, SEO & Digital Marketing, and Electronics / Embedded / Robotics**.

## Stack
- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Backend (`server/`)**: Node.js, Express, MongoDB Atlas (`mongoose`), JWT Admin Auth, bcryptjs

## Connect MongoDB Atlas

1. In [MongoDB Atlas](https://cloud.mongodb.com), create a free M0 cluster, create a database user, and whitelist your IP under **Network Access** (or `0.0.0.0/0` for development).
2. Click **Connect → Drivers → Node.js** and copy your `mongodb+srv://...` connection string.
3. Open `server/.env` (or copy from `server/.env.example`) and paste your connection string into `MONGO_URI`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/kolab_engineers?retryWrites=true&w=majority&appName=KolabEngineer
   ```
4. Start the backend server:
   ```bash
   npm run server
   ```
   On first connection, the server automatically seeds your Admin account (`admin@kolabengineer.com`), starter projects, and SEO blog articles into MongoDB Atlas.
5. Start the frontend:
   ```bash
   npm run client
   ```
6. Open `http://localhost:5173` (Admin login: `http://localhost:5173/admin/login`).
