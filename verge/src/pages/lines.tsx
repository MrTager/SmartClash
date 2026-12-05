import {
  Alert,
  Autocomplete,
  Button,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BasePage } from '@/components/base'
import { routePolicy, routeDisplay } from '@/components/smartclash/route-policy'
import { SmartClashPanel } from '@/components/smartclash/smartclash-panel'
import { useSmartClash } from '@/hooks/use-smartclash'
import { useProxySelection } from '@/hooks/use-proxy-selection'
import {
  useAppRefreshers,
  useClashConfigData,
  useProxiesData,
} from '@/providers/app-data-context'

const LinesPage = () => {
  const navigate = useNavigate()
  const { data, error, patch } = useSmartClash()
  const { proxyView } = useProxiesData()
  const { clashConfig } = useClashConfigData()
  const { refreshProxy } = useAppRefreshers()
  const { changeProxy } = useProxySelection({
    onSuccess: () => void refreshProxy(),
  })
  const [pending, setPending] = useState(false)
  const carrier = proxyView?.groups.find((group) => group.name === 'SMARTCLASH')
  const route = routeDisplay(
    data,
    clashConfig?.mode,
    carrier?.now,
    proxyView?.global?.now,
    proxyView?.groups,
  )
  const available = [
    ...new Set(
      carrier?.members
        .filter((m) => m.kind !== 'unresolved')
        .map((m) => m.name),
    ),
  ]
  const selectPolicy = async (policy: 'manual' | 'auto' | null) => {
    if (!policy || !data || pending) return
    setPending(true)
    try {
      await patch(routePolicy(data.settings, policy === 'auto'), true)
    } catch {
      /* The mutation service displays errors. */
    } finally {
      setPending(false)
    }
  }
  return (
    <BasePage title="线路" contentStyle={{ padding: 16 }}>
      <Stack spacing={2}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Stack spacing={1.5}>
            <Typography variant="overline">{route.label}</Typography>
            <Typography variant="h5" sx={{ overflowWrap: 'anywhere' }}>
              {route.name}
            </Typography>
            {!route.paused && (
              <>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  aria-label="选路方式"
                  value={route.policy}
                  disabled={!data || pending}
                  onChange={(_, policy) => void selectPolicy(policy)}
                >
                  <ToggleButton value="manual">手动固定</ToggleButton>
                  <ToggleButton value="auto">自动故障切换</ToggleButton>
                </ToggleButtonGroup>
                <Typography variant="body2" color="text.secondary">
                  {route.policy === 'auto'
                    ? '保持当前节点。连续确认故障且有可用备用节点时，才自动切换。'
                    : route.policy === 'manual'
                      ? data?.settings.automatic
                        ? '外部选线已暂停本次自动切换。选择节点可保存为手动固定。'
                        : '手动固定会保留到下次启动。可输入节点名称搜索。'
                      : '选择一种方式以启用统一线路和国内直连规则。'}
                </Typography>
              </>
            )}
            {route.policy === 'manual' && !route.paused && (
              <Autocomplete
                options={available}
                value={carrier?.now ?? null}
                disableClearable={!!carrier?.now}
                disabled={pending || !available.length}
                noOptionsText="没有匹配的节点"
                onChange={(_, name) => {
                  if (name && name !== carrier?.now)
                    changeProxy('SMARTCLASH', name, carrier?.now ?? undefined)
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="固定节点"
                    placeholder="搜索节点"
                    size="small"
                  />
                )}
              />
            )}
          </Stack>
        </Paper>
        {(error || data?.error) && (
          <Alert severity="warning">{data?.error ?? String(error)}</Alert>
        )}
        {route.policy && !route.paused && (
          <SmartClashPanel automatic={route.policy === 'auto'} />
        )}
        <Button
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => navigate('/advanced-proxies')}
        >
          管理策略组与内核模式
        </Button>
      </Stack>
    </BasePage>
  )
}
export default LinesPage
