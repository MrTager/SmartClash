import { Button, Paper, Stack, Typography } from '@mui/material'
import { useNavigate } from 'react-router'

import { useSmartClash } from '@/hooks/use-smartclash'
import { routeDisplay } from './route-policy'
import {
  useClashConfigData,
  useProxiesData,
} from '@/providers/app-data-context'

export const RouteSummary = () => {
  const { data } = useSmartClash()
  const { proxyView } = useProxiesData()
  const navigate = useNavigate()
  const { clashConfig } = useClashConfigData()
  const carrier = proxyView?.groups.find((group) => group.name === 'SMARTCLASH')
  const route = routeDisplay(
    data,
    clashConfig?.mode,
    carrier?.now,
    proxyView?.global?.now,
    proxyView?.groups,
  )
  return (
    <Paper variant="outlined" sx={{ p: 2.5, mb: 2, borderRadius: 3 }}>
      <Typography variant="overline">当前线路 · {route.label}</Typography>
      <Typography variant="h5" sx={{ overflowWrap: 'anywhere', mb: 1 }}>
        {route.name}
      </Typography>
      {data?.error && (
        <Typography color="warning.main">{data.error}</Typography>
      )}
      <Stack direction="row" spacing={1}>
        <Button variant="outlined" onClick={() => navigate('/proxies')}>
          管理线路
        </Button>
        <Button onClick={() => navigate('/unlock')}>检查网络</Button>
      </Stack>
    </Paper>
  )
}
