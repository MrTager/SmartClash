import type {
  SmartClashSettings,
  SmartClashSnapshot,
} from '@/services/smartclash-types'

// Both policies use the same traffic carrier; only selection ownership changes.
export const routePolicy = (
  settings: SmartClashSettings,
  automatic: boolean,
): SmartClashSettings => ({
  ...settings,
  enabled: true,
  smartRules: true,
  automatic,
})

export function routeDisplay(
  data: SmartClashSnapshot | undefined,
  mode: string | undefined,
  selected?: string | null,
  global?: string | null,
  groups: readonly { name: string; now?: string | null }[] = [],
) {
  const globalMode = mode?.toLowerCase() === 'global'
  const seen = new Set<string>()
  let group = globalMode ? global : null
  while (group && group !== 'SMARTCLASH' && !seen.has(group)) {
    seen.add(group)
    group = groups.find((item) => item.name === group)?.now
  }
  const managedGlobal = group === 'SMARTCLASH'
  const policy =
    data?.settings.enabled && (data.settings.smartRules || managedGlobal)
      ? data.settings.automatic && !data.manual
        ? 'auto'
        : 'manual'
      : null
  if (!data || !mode)
    return { label: '当前线路', name: '等待读取内核状态', policy, paused: true }
  if (mode.toLowerCase() === 'direct')
    return {
      label: '直连模式 · 智能选路暂停',
      name: '直连',
      policy,
      paused: true,
    }
  if (globalMode && !managedGlobal)
    return {
      label: '全局模式 · 智能选路暂停',
      name: global ?? '等待全局策略组',
      policy,
      paused: true,
    }
  return {
    label:
      policy === 'auto'
        ? '自动故障切换'
        : policy === 'manual'
          ? '手动固定'
          : '订阅策略',
    name: policy
      ? (selected ?? data.selected ?? '等待读取节点')
      : '按订阅规则分流',
    policy,
    paused: false,
  }
}
