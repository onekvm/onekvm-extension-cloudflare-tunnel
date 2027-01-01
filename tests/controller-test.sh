#!/bin/sh
set -eu
binary=$1
test_root=${TMPDIR:-/tmp}/onekvm-cloudflare-tunnel-$$
trap 'rm -rf "$test_root"' EXIT HUP INT TERM
mkdir -p "$test_root/config" "$test_root/data" "$test_root/sockets"
export ONEKVM_EXTENSION_SOCKET="$test_root/sockets"
printf '%s\n' '{"service_enabled":true,"tunnel_token":"","protocol":"auto"}' >"$test_root/config/config.json"
run() { ONEKVM_EXTENSION_CONFIG="$test_root/config" ONEKVM_EXTENSION_DATA="$test_root/data" "$binary" --controller; }
printf '%s' '{"event":"enable","extension_id":"cloudflare-tunnel","enabled":true}' | run | grep -q '"type":"remove_all"'
printf '%s\n' '{"service_enabled":true,"tunnel_token":"eyJtest","protocol":"quic"}' >"$test_root/config/config.json"
printf '%s' '{"event":"enable","extension_id":"cloudflare-tunnel","enabled":true}' | run | grep -q '"name":"cloudflared"'
printf '%s' '{"event":"config_changed","extension_id":"cloudflare-tunnel","enabled":true}' | run | grep -q '"type":"remove_all"'
printf '%s' '{"event":"disable","extension_id":"cloudflare-tunnel","enabled":false}' | run | grep -q '"type":"remove_all"'
printf '%s' '{"event":"invoke","extension_id":"cloudflare-tunnel","enabled":true,"method":"status"}' | run | grep -q '"ready":true'
if ONEKVM_EXTENSION_CONFIG="$test_root/config" "$binary" --health; then
  echo "configured service reported healthy without a client" >&2
  exit 1
fi
mkdir -p "$test_root/bin"
cp "$binary" "$test_root/bin/onekvm-cloudflare-tunnel-controller"
cat >"$test_root/bin/cloudflared" <<'EOF'
#!/bin/sh
printf '%s\n' "$@" >"$ONEKVM_EXTENSION_DATA/args"
EOF
chmod 0755 "$test_root/bin/cloudflared"
ONEKVM_EXTENSION_CONFIG="$test_root/config" ONEKVM_EXTENSION_DATA="$test_root/data" \
ONEKVM_CLOUDFLARED="$test_root/bin/cloudflared" \
    "$test_root/bin/onekvm-cloudflare-tunnel-controller" --run
grep -q -- "--config" "$test_root/data/args"
grep -q 'no-autoupdate: true' "$test_root/sockets/generated/config.yml"
grep -q 'protocol: quic' "$test_root/sockets/generated/config.yml"
[ "$(stat -c '%a' "$test_root/sockets/generated/config.yml")" = 600 ]
[ ! -e "$test_root/data/config.yml" ]
