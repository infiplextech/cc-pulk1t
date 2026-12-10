#!/usr/bin/env bash
# Fail-closed deploy gate: clean tree, HEAD == origin main, tests pass, then wrangler pages deploy.
set -Eeuo pipefail
trap 'echo "deploy gate: FAILED at line $LINENO, nothing deployed" >&2' ERR
cd "$(dirname "$0")"
GH_TOKEN_FILE=${GH_TOKEN_FILE:-/home/sandbox/.vault/github-infiplextech-token-5f620b/password}
CF_TOKEN_FILE=${CF_TOKEN_FILE:-/home/sandbox/.vault/cloudflare-pages-kv-edit-access-token-3a41fc/password}
REPO_URL=${REPO_URL:-github.com/infiplextech/cc-pulk1t.git}
G=$(cat "$GH_TOKEN_FILE" 2>/dev/null) && C=$(cat "$CF_TOKEN_FILE" 2>/dev/null) || { echo "BLOCKED: missing token" >&2; exit 1; }
[ -n "$G" ] && [ -n "$C" ] || { echo "BLOCKED: missing token" >&2; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "BLOCKED: dirty tree" >&2; exit 1; }
B64=$(printf 'x-access-token:%s' "$G" | base64 -w0)
git -c "http.extraheader=Authorization: Basic $B64" fetch -q "https://$REPO_URL" main
[ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] || { echo "BLOCKED: HEAD is not freshly fetched origin main" >&2; exit 1; }
node scripts/gen-sitemap.mjs || { echo "BLOCKED: sitemap gen failed" >&2; exit 1; }
node test.mjs > /tmp/cc-deploy-test.out 2>&1 || { tail -3 /tmp/cc-deploy-test.out >&2; echo "BLOCKED: test suite failed" >&2; exit 1; }
grep -q '^ok$' /tmp/cc-deploy-test.out || { echo "BLOCKED: tests did not report ok" >&2; exit 1; }
npx vite build > /dev/null || { echo "BLOCKED: site build failed" >&2; exit 1; }
node scripts/test-ask.mjs > /tmp/cc-deploy-ask.out 2>&1 || { tail -20 /tmp/cc-deploy-ask.out >&2; echo "BLOCKED: ask regression failed" >&2; exit 1; }
REV=$(git rev-parse --short HEAD)
CLOUDFLARE_API_TOKEN=$C CLOUDFLARE_ACCOUNT_ID=d887bbabb1f0a56a6a6430a33e6cf8aa timeout 180 npx --yes wrangler@3 pages deploy dist --project-name cc --branch main --commit-dirty=true --commit-message "deploy $REV"
echo "deployed $REV"
