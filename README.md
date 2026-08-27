# OneKVM Cloudflare Tunnel Extension

English | [简体中文](README.zh-CN.md)

Expose OneKVM through a Cloudflare remotely managed tunnel. Paste the tunnel token from Zero Trust. Public hostnames are mapped in the Cloudflare dashboard, not in this page.

> **Build note:** Release packages are built by the OpenEmbedded recipes in
> `onekvm-distro`; this repository does not provide a standalone release build.

## Install and enable

```sh
onekvm-plugin-manager enable cloudflare-tunnel
onekvm-plugin-manager disable cloudflare-tunnel
```

## License

GNU General Public License v3.0, see [`LICENSE`](LICENSE). Upstream binaries
keep their own licenses.
