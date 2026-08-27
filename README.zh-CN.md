# OneKVM Cloudflare Tunnel 扩展

[English](README.md) | 简体中文

通过 Cloudflare 远程托管隧道暴露 OneKVM。从 Zero Trust 粘贴隧道令牌。公开主机名在 Cloudflare 仪表板映射，不在本页配置。

> **构建说明：** 正式软件包由 `onekvm-distro` 中的 OE 配方构建；本仓库不提供
> 独立的正式构建流程。

## 安装与启用

```sh
onekvm-plugin-manager enable cloudflare-tunnel
onekvm-plugin-manager disable cloudflare-tunnel
```

## 许可证

GNU General Public License v3.0，见 [`LICENSE`](LICENSE)。随包提供的上游二进制
继续使用各自许可证。
