SUMMARY = "Cloudflare Tunnel client"
DESCRIPTION = "cloudflared proxies traffic from the Cloudflare network to this device."
HOMEPAGE = "https://github.com/cloudflare/cloudflared"
SECTION = "networking"
LICENSE = "Apache-2.0"
LIC_FILES_CHKSUM = "file://src/${GO_IMPORT}/LICENSE;md5=175792518e4ac015ab6696d16c4f607e"
PR = "r3"

GO_IMPORT = "github.com/cloudflare/cloudflared"
GO_INSTALL = "${GO_IMPORT}/cmd/cloudflared"
GO_LINKSHARED = ""
GO_EXTRA_LDFLAGS += "-X main.Version=2026.10.5"

SRC_URI = "git://github.com/cloudflare/cloudflared.git;protocol=https;nobranch=1;destsuffix=${GO_SRCURI_DESTSUFFIX}"
SRCREV = "99b2eb2c0152862af2b1abf7c7b4e2170a46b9fe"

include cloudflared-go-mods.inc
include cloudflared-licenses.inc

inherit go-mod go-mod-update-modules onekvm-go-modern onekvm-go-license-review

CGO_ENABLED = "0"
GOBUILDFLAGS:remove = "-buildmode=pie"
GOWORK = "off"
GOTOOLCHAIN = "local"
export GOWORK
export GOTOOLCHAIN

# The extension host owns daemon lifecycle. Do not ship a systemd unit.
do_install() {
    install -d ${D}${bindir}
    install -m 0755 ${B}/${GO_BUILD_BINDIR}/cloudflared ${D}${bindir}/cloudflared
}

FILES:${PN} = "${bindir}/cloudflared"
RREPLACES:${PN} += "onekvm-extension-cloudflare-tunnel-runtime (<= 1.0.0-r0)"
RCONFLICTS:${PN} += "onekvm-extension-cloudflare-tunnel-runtime (<= 1.0.0-r0)"
INSANE_SKIP:${PN} += "already-stripped"
