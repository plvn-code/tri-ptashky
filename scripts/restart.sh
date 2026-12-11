#!/bin/sh
# Rebuild and restart the production preview on $PORT (only our port).
cd "$(dirname "$0")/.." || exit 1
PORT=$(cat .port)
npm run build > /tmp/$(basename "$PWD")-build.log 2>&1 || { tail -40 /tmp/$(basename "$PWD")-build.log; exit 1; }
kill $(lsof -ti tcp:$PORT -sTCP:LISTEN) 2>/dev/null
sleep 1
nohup npx next start -p $PORT > /tmp/$(basename "$PWD").log 2>&1 &
sleep 3 && curl -s -o /dev/null -w "http://localhost:$PORT → %{http_code}\n" http://localhost:$PORT/
