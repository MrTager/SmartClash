import {
  getSmartClashState,
  optimizeSmartClash,
  patchSmartClashSettings,
} from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { useQuery } from '@/services/query-client'
import type { SmartClashSettings } from '@/services/smartclash-types'

export const useSmartClash = () => {
  const query = useQuery({
    queryKey: ['smartclash'],
    queryFn: getSmartClashState,
    refetchInterval: 2000,
    refetchOnWindowFocus: true,
  })
  const patch = (settings: SmartClashSettings, policy = false) =>
    mutate(
      () => patchSmartClashSettings(settings, query.data!.settings, policy),
      {
        id: 'smartclash-settings',
        onFulfilled: (state) => {
          if (state.error) showNotice.error(state.error)
        },
        revalidate: [['smartclash']],
      },
    )
  const optimize = () =>
    mutate(optimizeSmartClash, {
      id: 'smartclash-optimize',
      revalidate: [['smartclash']],
    })
  return { ...query, patch, optimize }
}
