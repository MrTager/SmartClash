import { readFileSync } from 'node:fs'

function check(cargo, docs) {
  const dep = cargo.match(/^[ \t]*clash_verge_service_ipc[ \t]*=[ \t]*\{([^\r\n]*)/m)?.[1] ?? ''
  const prop = (key) => dep.match(new RegExp('\\b' + key + '\\s*=\\s*"([^"]+)"'))?.[1]
  if (prop('path')) return { code: 'skip-local' }
  const tag = prop('tag')
  const version = prop('version')
  if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag)) return { code: 'missing-tag' }
  const section = (heading) => {
    const lines = docs.split(/\r?\n/)
    const start = lines.indexOf(heading)
    if (start < 0) return ''
    const end = lines.findIndex((line, index) => index > start && /^#{1,3}\s/.test(line))
    return lines.slice(start + 1, end < 0 ? undefined : end).join('\n')
  }
  const development = section('### 开发运行').match(/^\x60pnpm dev\x60[^\n]*?\*\*v([\d.]+)\*\*/m)?.[1]
  const protocol = section('## 使用须知').match(/^- \*\*系统服务\*\*：当前主线使用 v([\d.]+) 服务协议/m)?.[1]
  return {
    code: [version, development, protocol].every((x) => x === tag.slice(1)) ? 'pass' : 'drift',
    tag, version, development, protocol,
  }
}

function main() {
  let cargo
  let docs
  for (const [file, read] of [
    ['verge/src-tauri/Cargo.toml', () => { cargo = readFileSync(new URL('../src-tauri/Cargo.toml', import.meta.url), 'utf8') }],
    ['README.md', () => { docs = readFileSync(new URL('../../README.md', import.meta.url), 'utf8') }],
  ]) {
    try { read() }
    catch {
      console.error('Unable to read ' + file)
      return 2
    }
  }
  const result = check(cargo, docs)
  console.log(JSON.stringify(result))
  return ['pass', 'skip-local'].includes(result.code) ? 0 : 1
}

process.exitCode = main()
