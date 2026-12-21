import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

function repository(t, version) {
  const cwd = mkdtempSync(join(tmpdir(), 'trackpress-release-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const options = { cwd, encoding: 'utf8', stdio: 'pipe' }
  const git = (...args) => execFileSync('git', args, options).trim()
  const script = fileURLToPath(new URL('./cut-release.mjs', import.meta.url))
  const release = (kind) => execFileSync(process.execPath, [script, kind], options)

  git('init', '-b', 'main')
  git('config', 'user.name', 'Test')
  git('config', 'user.email', 'test@example.org')
  git('init', '--bare', '.git/origin.git')
  git('remote', 'add', 'origin', join(cwd, '.git/origin.git'))
  const manifest = { name: 'fixture', version }
  const lock = { ...manifest, lockfileVersion: 3, packages: { '': manifest } }
  writeFileSync(join(cwd, 'package.json'), JSON.stringify(manifest))
  writeFileSync(join(cwd, 'package-lock.json'), JSON.stringify(lock))
  git('add', '.')
  git('commit', '-m', 'test: initialize fixture')
  git('push', 'origin', 'main')

  return { cwd, git, release }
}

for (const [current, kind, expected] of [
  ['2.0.0-beta.1', 'patch', '2.0.0'],
  ['2.0.0', 'patch', '2.0.1'],
  ['2.0.0', 'minor', '2.1.0'],
  ['2.0.0', 'major', '3.0.0'],
  ['2.0.0', 'beta', '2.0.1-beta.1'],
  ['2.0.0-beta.1', 'beta', '2.0.0-beta.2'],
]) {
  test(`${current} + ${kind} publishes ${expected}`, (t) => {
    const { git, release } = repository(t, current)
    release(kind)
    const tag = `v${expected}`
    const head = git('rev-parse', 'HEAD')
    assert.equal(git('log', '-1', '--format=%s'), `build: release ${tag}`)
    assert.equal(git('cat-file', '-t', tag), 'tag')
    assert.equal(git('status', '--porcelain'), '')
    assert.equal(JSON.parse(git('show', 'HEAD:package.json')).version, expected)
    assert.equal(JSON.parse(git('show', 'HEAD:package-lock.json')).packages[''].version, expected)

    for (const ref of ['refs/heads/main', `refs/tags/${tag}^{}`]) {
      assert.equal(git('ls-remote', 'origin', ref), `${head}\t${ref}`)
    }
  })
}

test('rejects unsafe releases before modifying versions', (t) => {
  const { cwd, git, release } = repository(t, '2.0.0')
  git('switch', '-c', 'topic')
  assert.throws(() => release('patch'), /main branch/)
  git('switch', 'main')
  git('tag', 'v2.0.1')
  git('push', 'origin', 'v2.0.1')
  git('tag', '-d', 'v2.0.1')
  assert.throws(() => release('patch'), /already exists/)
  assert.equal(git('status', '--porcelain'), '')
  writeFileSync(join(cwd, 'unfinished'), 'work')
  assert.throws(() => release('minor'), /working tree/)
  assert.equal(git('status', '--porcelain'), '?? unfinished')
  assert.equal(git('rev-parse', 'HEAD'), git('rev-parse', 'origin/main'))
})

test('rejects a stale main before writing the release', (t) => {
  const { git, release } = repository(t, '2.0.0')
  git('switch', '-c', 'upstream')
  git('commit', '--allow-empty', '-m', 'test: advance upstream')
  git('push', 'origin', 'HEAD:main')
  git('switch', 'main')
  assert.throws(() => release('patch'), /Sync main/)
  assert.equal(git('status', '--porcelain'), '')
  assert.equal(git('tag'), '')
})
