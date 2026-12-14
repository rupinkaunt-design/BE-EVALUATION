#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -f CE2/.env ]; then
  cp CE2/.env.example CE2/.env
  node -e 'const fs=require("fs"),p="CE2/.env",secret=require("crypto").randomBytes(48).toString("hex");fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace(/^JWT_SECRET=.*$/m,"JWT_SECRET="+secret))'
fi
[ -d CE2/node_modules/mongoose ] || npm --prefix CE2 ci
[ -d FE/node_modules/vite ] || npm --prefix FE ci
(cd CE2 && node -e 'require("dotenv").config(); const m=require("mongoose"); m.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000}).then(async()=>{await m.disconnect()}).catch(()=>{console.error("MongoDB unavailable. Start local MongoDB or set MONGODB_URI in CE2/.env to your Atlas URI.");process.exit(1)})')
npm --prefix FE run build
npm --prefix CE2 start
