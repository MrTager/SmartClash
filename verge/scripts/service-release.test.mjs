import assert from 'node:assert/strict'
import { test } from 'node:test'

import { resolveServiceRelease } from './service-release.mjs'

const manifest = 'clash_verge_service_ipc = { version = "2.7.7" }'
const prefix =
  'https://github.com/clash-verge-rev/clash-verge-service-ipc/releases/download'

for (const [host, platform, extension] of [
  ['x86_64-pc-windows-msvc', 'win32', 'zip'],
  ['x86_64-apple-darwin', 'darwin', 'tar.gz'],
  ['aarch64-unknown-linux-gnu', 'linux', 'tar.gz'],
]) {
  test(`resolves the service archive for ${host}`, () => {
    const archiveFile = `clash-verge-service-ipc-v2.7.7-${host}.${extension}`
    assert.deepEqual(resolveServiceRelease(manifest, host, platform), {
      version: 'v2.7.7',
      archiveFile,
      downloadURL: `${prefix}/v2.7.7/${archiveFile}`,
    })
  })
}

test('rejects a service dependency without an inline version', () => {
  assert.throws(
    () =>
      resolveServiceRelease(
        'clash_verge_service_ipc = { tag = "v2.7.7" }',
        'x86_64-apple-darwin',
        'darwin',
      ),
    /clash_verge_service_ipc dependency must declare an inline version/,
  )
})
