# OpenEmbedded layer

This layer packages the Cloudflare Tunnel extension for OneKVM. It supports
the `wrynose` release and depends on OE-Core plus the distro-owned `onekvm`
layer, which provides `onekvm-extension.bbclass`.

The integrating distro must set `ONEKVM_COMPONENT_SRCREV` to the fixed
component commit that supplies this layer. The cloudflared upstream revision
remains independently pinned by the recipe.

The pinned upstream runtime is 2026.10.5. Its version is independent of the
extension package version.
After changing the upstream revision, regenerate the module and license
metadata with `bitbake -c update_modules cloudflared`.

This recipe opts into the distro-provided private Go 1.27.3 compiler; it does
not change the distribution-wide Go provider.
