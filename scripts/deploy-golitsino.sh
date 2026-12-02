#!/usr/bin/env bash
set -Eeuo pipefail

commit=${1:?Expected commit SHA}
archive=${2:?Expected source archive}
[[ "$commit" =~ ^[0-9a-f]{40}$ ]] || { echo 'Invalid commit SHA'; exit 1; }
live=/var/www/altamed-sait
release=/var/www/altamed-releases/$commit
shared=/var/www/altamed-shared
backup=/var/www/altamed-sait-before-$commit
port=3107
smoke_pid=
stopped=0
switched=0
previous=

cleanup() {
  local status=$?
  trap - EXIT
  if [[ -n "$smoke_pid" ]]; then kill "$smoke_pid" 2>/dev/null || true; wait "$smoke_pid" 2>/dev/null || true; fi
  if (( status != 0 && stopped )); then
    echo 'Deployment failed; restoring the previous release.'
    if (( switched )); then ln -sfn "$previous" "$live"; fi
    pm2 restart altamed-sait --update-env || true
  fi
  exit "$status"
}
trap cleanup EXIT

[[ -d "$live/data" && -f "$live/.env.local" ]] || { echo 'Live configuration or data missing'; exit 1; }
[[ ! -e "$release" && ! -e "$backup" ]] || { echo 'Release or backup already exists; inspect before retrying'; exit 1; }
if [[ -e "$shared/data" && "$(realpath "$live/data")" != "$(realpath "$shared/data")" ]]; then
  echo 'Existing shared data differs from active data; refusing to overwrite it.'
  exit 1
fi
if ss -ltn | awk '{print $4}' | grep -q ":$port$"; then echo 'Smoke-test port is occupied'; exit 1; fi
contents=$(tar -tzf "$archive")
if grep -Eq '(^|/)(\.env(\.|$)|report\.html$|responsive-fixes-20261124/|preview/winter-dental/)' <<< "$contents"; then
  echo 'Private or preview files in source archive'
  exit 1
fi

mkdir -p "$release"
tar -xzf "$archive" -C "$release"
cp -p "$live/.env.local" "$release/.env.local"
chmod 600 "$release/.env.local"
cp -a "$live/data/." "$release/data/"
cd "$release"
printf '%s\n' "$commit" > .release-commit
export NEXT_TELEMETRY_DISABLED=1
export NODE_OPTIONS=--max-old-space-size=1024
echo 'Installing production build dependencies.'
npm ci --no-audit --no-fund
echo 'Building the new release while the current site remains online.'
# The repository has an older ESLint configuration; TypeScript still runs in next build.
npm run build -- --no-lint

echo 'Checking the release on a separate local port.'
node node_modules/next/dist/bin/next start -p "$port" > /root/altamed-smoke-$commit.log 2>&1 &
smoke_pid=$!
ready=0
for attempt in $(seq 1 60); do
  if curl -fsS "http://127.0.0.1:$port/" -o /root/altamed-smoke-$commit.html; then ready=1; break; fi
  sleep 1
done
(( ready )) || { echo 'Release did not become ready'; exit 1; }
grep -q 'id="doctor-reviews"' /root/altamed-smoke-$commit.html
[[ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/preview/winter-dental")" == 404 ]]
[[ ! -e public/report.html && ! -e src/app/preview/winter-dental/page.tsx ]]
kill "$smoke_pid"
wait "$smoke_pid" || true
smoke_pid=

echo 'Switching to the verified release; preserving environment and live data.'
pm2 stop altamed-sait
stopped=1
mkdir -p "$shared"
if [[ ! -e "$shared/data" ]]; then
  mv "$live/data" "$shared/data"
  ln -s "$shared/data" "$live/data"
fi
mv "$release/data" "$release/data-build-snapshot"
ln -s "$shared/data" "$release/data"
if [[ -L "$live" ]]; then
  previous=$(readlink -f "$live")
else
  mv "$live" "$backup"
  previous=$backup
fi
switched=1
ln -sfn "$release" "$live"
pm2 restart altamed-sait --update-env
ready=0
for attempt in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:3000/ -o /root/altamed-live-$commit.html && grep -q 'id="doctor-reviews"' /root/altamed-live-$commit.html; then ready=1; break; fi
  sleep 1
done
(( ready )) || { echo 'Live release did not become healthy'; exit 1; }
[[ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/preview/winter-dental)" == 404 ]]
pm2 save
stopped=0
echo "DEPLOYED $commit"
