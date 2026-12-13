#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  node -e 'const fs=require("fs"),p="backend/.env",secret=require("crypto").randomBytes(48).toString("hex");fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace(/^JWT_SECRET=.*$/m,"JWT_SECRET="+secret))'
fi
[ -d backend/node_modules/mongoose ] || npm --prefix backend ci
[ -d frontend/node_modules/vite ] || npm --prefix frontend ci
(cd backend && node -e 'require("dotenv").config(); const m=require("mongoose"); m.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000}).then(async()=>{await m.disconnect()}).catch(()=>{console.error("MongoDB unavailable. Start local MongoDB or set MONGODB_URI in backend/.env to your Atlas URI.");process.exit(1)})')
npm --prefix frontend run build
npm --prefix backend start
