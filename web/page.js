(() => {
  const runtime = window.OneKVMPluginUI.v1
  const { computed, defineComponent, h, onBeforeUnmount, onMounted, ref } = runtime.vue
  const { NAlert, NButton, NInput, NSelect, NSpin, NSwitch, NTag, useMessage } = runtime.naive
  const labels = runtime.i18n.createMessages({
    'zh-TW': { title: 'Cloudflare Tunnel', description: '用 Zero Trust 控制台產生的隧道權杖，把 OneKVM 接到 Cloudflare，無需在路由器開埠。公開主機名稱請在 Cloudflare 儀表板對應到本機 HTTPS。', status: '連線狀態', ready: '已設定權杖，等待連線', missing: '尚未填寫隧道權杖', none: '未設定', protocol: '連接協定', token: '權杖', settings: '連線設定', enabled: '啟用 Cloudflare Tunnel', tunnelToken: '隧道權杖', tokenHint: '在 Cloudflare Zero Trust → Tunnels 建立遠端託管隧道後貼上 Token。', save: '儲存設定', saved: 'Cloudflare Tunnel 設定已儲存。', refresh: '重新整理' },
    zh: { title: 'Cloudflare Tunnel', description: '用 Zero Trust 控制台生成的隧道令牌，把 OneKVM 接到 Cloudflare，无需在路由器开端口。公开主机名请在 Cloudflare 仪表板映射到本机 HTTPS。', status: '连接状态', ready: '已配置令牌，等待连接', missing: '尚未填写隧道令牌', none: '未设置', protocol: '连接协议', token: '令牌', settings: '连接设置', enabled: '启用 Cloudflare Tunnel', tunnelToken: '隧道令牌', tokenHint: '在 Cloudflare Zero Trust → Tunnels 创建远程托管隧道后粘贴 Token。', save: '保存设置', saved: 'Cloudflare Tunnel 设置已保存。', refresh: '刷新' },
    en: { title: 'Cloudflare Tunnel', description: 'Connect OneKVM to Cloudflare with a remotely managed tunnel token. No inbound router ports are required. Map public hostnames to local HTTPS in the Cloudflare dashboard.', status: 'Connection status', ready: 'Token configured, waiting to connect', missing: 'Tunnel token is missing', none: 'Not set', protocol: 'Protocol', token: 'Token', settings: 'Connection settings', enabled: 'Enable Cloudflare Tunnel', tunnelToken: 'Tunnel token', tokenHint: 'Create a remotely managed tunnel in Cloudflare Zero Trust → Tunnels, then paste the token.', save: 'Save settings', saved: 'Cloudflare Tunnel settings saved.', refresh: 'Refresh' },
  })
  const protocolOptions = ['auto', 'quic', 'http2'].map((value) => ({ label: value, value }))

  const Page = defineComponent({
    name: 'CloudflareTunnelPage',
    props: { host: { type: Object, required: true } },
    setup(props) {
      const initial = props.host.extension.value.settings
      const serviceEnabled = ref(initial.service_enabled !== false)
      const tunnelToken = ref(String(initial.tunnel_token || ''))
      const protocol = ref(String(initial.protocol || 'auto'))
      const status = ref({ ready: false, protocol: 'auto', tokenConfigured: false })
      const loading = ref(false)
      const busy = ref('')
      const error = ref('')
      const saved = ref('')
      const message = useMessage()
      let timer = null

      const snapshot = () => JSON.stringify([serviceEnabled.value, tunnelToken.value, protocol.value])
      saved.value = snapshot()
      const dirty = computed(() => snapshot() !== saved.value)
      const valid = computed(() => tunnelToken.value.length <= 4096)

      const unregister = props.host.registerSettings({
        dirty, valid, showHostActions: false,
        collect: () => ({ service_enabled: serviceEnabled.value, tunnel_token: tunnelToken.value, protocol: protocol.value }),
        reset: (settings) => {
          serviceEnabled.value = settings.service_enabled !== false
          tunnelToken.value = String(settings.tunnel_token || '')
          protocol.value = String(settings.protocol || 'auto')
          saved.value = snapshot()
        },
      })

      async function refresh(showSpinner = false) {
        if (loading.value) return
        loading.value = true
        if (showSpinner) busy.value = 'refresh'
        try { status.value = await props.host.invoke('status'); error.value = '' }
        catch (reason) { error.value = reason instanceof Error ? reason.message : String(reason) }
        finally { loading.value = false; if (busy.value === 'refresh') busy.value = '' }
      }

      async function saveSettings() {
        if (!valid.value || busy.value) return
        busy.value = 'save'
        try {
          if (await props.host.saveSettings()) { saved.value = snapshot(); message.success(labels.saved); await refresh() }
        } finally { busy.value = '' }
      }

      onMounted(() => { void refresh(true); timer = window.setInterval(() => { void refresh(false) }, 4000) })
      onBeforeUnmount(() => { unregister(); if (timer !== null) window.clearInterval(timer) })

      const valueRow = (label, value) => h('div', { class: 'cf-value' }, [h('small', label), value ? h('code', value) : h('span', { class: 'cf-muted' }, labels.none)])

      return () => h('section', { class: 'cf-page' }, [
        h('div', { class: 'cf-heading' }, [
          h('div', [h('h2', labels.title), h('p', labels.description)]),
          h(NButton, { secondary: true, loading: busy.value === 'refresh', disabled: Boolean(busy.value && busy.value !== 'refresh'), onClick: () => refresh(true) }, { default: () => labels.refresh }),
        ]),
        error.value ? h(NAlert, { type: 'error', showIcon: false }, { default: () => error.value }) : null,
        h(NSpin, { show: loading.value && !status.value.protocol }, { default: () => h('article', { class: 'cf-status' }, [
          h('div', { class: 'cf-status-title' }, [h('strong', labels.status), h(NTag, { type: status.value.ready ? 'success' : 'warning', bordered: false }, { default: () => status.value.ready ? labels.ready : labels.missing })]),
          h('div', { class: 'cf-values' }, [
            valueRow(labels.protocol, status.value.protocol),
            valueRow(labels.token, status.value.tokenConfigured ? '••••••••' : ''),
          ]),
        ]) }),
        h('article', { class: 'cf-settings' }, [
          h('strong', labels.settings),
          h('label', { class: 'cf-switch' }, [h('span', labels.enabled), h(NSwitch, { value: serviceEnabled.value, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { serviceEnabled.value = value } })]),
          h('label', { class: 'cf-span' }, [h('span', labels.tunnelToken), h(NInput, { value: tunnelToken.value, type: 'password', showPasswordOn: 'click', maxlength: 4096, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { tunnelToken.value = value } }), h('small', labels.tokenHint)]),
          h('div', { class: 'cf-grid' }, [
            h('label', [h('span', labels.protocol), h(NSelect, { value: protocol.value, options: protocolOptions, disabled: Boolean(busy.value), 'onUpdate:value': (value) => { protocol.value = value } })]),
          ]),
          h('div', { class: 'cf-save' }, [h(NButton, { type: 'primary', loading: busy.value === 'save', disabled: !dirty.value || !valid.value || Boolean(busy.value && busy.value !== 'save'), onClick: saveSettings }, { default: () => labels.save })]),
        ]),
      ])
    },
  })

  runtime.register('cloudflare-tunnel', {
    apiVersion: 1,
    component: Page,
    styles: [`
      .cf-page { display: grid; gap: 14px; }
      .cf-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .cf-heading h2 { margin: 0; font-size: 18px; }
      .cf-heading p { margin: 5px 0 0; color: var(--n-text-color-3, #888); max-width: 56ch; line-height: 1.45; }
      .cf-status, .cf-settings { display: grid; gap: 12px; padding: 14px; border: 1px solid var(--n-border-color, #444); border-radius: 8px; }
      .cf-status-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .cf-values { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px 22px; }
      .cf-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 13px; }
      .cf-value, .cf-settings > label, .cf-grid > label { display: grid; gap: 7px; min-width: 0; }
      .cf-settings > label.cf-switch, .cf-grid > label.cf-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .cf-value code { overflow-wrap: anywhere; color: var(--n-text-color-1, #e5e7eb); font-family: var(--onekvm-font-mono, ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace); font-size: 13px; font-feature-settings: "tnum" 1, "zero" 1; font-variant-numeric: tabular-nums slashed-zero; font-weight: 500; line-height: 1.5; }
      .cf-value small, .cf-settings small, .cf-muted { color: var(--n-text-color-3, #888); }
      .cf-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .cf-save { display: flex; justify-content: flex-end; }
      @media (min-width: 720px) { .cf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .cf-span { grid-column: 1 / -1; } }
      @media (max-width: 719px) { .cf-values { grid-template-columns: 1fr; } .cf-heading { flex-direction: column; } }
    `],
  })
})()
