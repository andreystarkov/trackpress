import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const manifests = ['package.json', 'package-lock.json']
const validator = fileURLToPath(new URL('./release.mjs', import.meta.url))

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

function checkBranch() {
  assert.equal(git('branch', '--show-current'), 'main', 'Switch to the main branch')
  assert.equal(
    git('status', '--porcelain', '-uall'),
    '',
    'Commit changes in the working tree first',
  )
}

function checkRemote() {
  git('fetch', '--no-tags', 'origin', 'main')
  assert.equal(
    git('rev-list', '--count', 'HEAD..FETCH_HEAD'),
    '0',
    'Sync main with origin/main first',
  )
}

function bumpTarget(current, kind) {
  if (kind !== 'beta') {
    return kind
  }

  if (current.includes('-beta.')) {
    return 'prerelease'
  }

  assert.ok(!current.includes('-rc.'), 'Finish the release candidate before starting another beta')
  const [major, minor, patch] = current.split('.')

  return `${major}.${minor}.${Number(patch) + 1}-beta.1`
}

function versionIn(cwd) {
  return JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).version
}

function prepareVersion(kind) {
  const head = git('rev-parse', 'HEAD')
  const cwd = mkdtempSync(join(tmpdir(), 'trackpress-version-'))

  try {
    for (const file of manifests) {
      copyFileSync(file, join(cwd, file))
    }

    const current = versionIn(cwd)
    execFileSync(process.execPath, [validator, 'validate', `v${current}`], { cwd })
    const args = ['version', bumpTarget(current, kind), '--no-git-tag-version', '--ignore-scripts']
    const npm = process.env.npm_execpath

    if (npm) {
      execFileSync(process.execPath, [npm, ...args], { cwd })
    } else {
      execFileSync('npm', args, { cwd })
    }

    const tag = `v${versionIn(cwd)}`
    execFileSync(process.execPath, [validator, 'validate', tag], { cwd })
    assert.ok(!git('tag', '--list', tag), `${tag} already exists locally`)
    assert.ok(!git('ls-remote', 'origin', `refs/tags/${tag}`), `${tag} already exists on origin`)
    checkBranch()
    assert.equal(git('rev-parse', 'HEAD'), head, 'HEAD changed while preparing the release')

    for (const file of manifests) {
      copyFileSync(join(cwd, file), file)
    }

    return tag
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

const [kind, ...extra] = process.argv.slice(2)
assert.ok(
  ['patch', 'minor', 'major', 'beta'].includes(kind) && !extra.length,
  'Invalid release kind',
)
checkBranch()
checkRemote()
const tag = prepareVersion(kind)
git('commit', '--only', '-m', `build: release ${tag}`, '--', ...manifests)
git('tag', '-a', tag, '-m', `Trackpress ${tag}`)
console.log(`Created ${tag}. Pushing main and tag together.`)
git('push', '--atomic', 'origin', 'main', `refs/tags/${tag}`)
console.log(`Pushed ${tag}. Follow Release Trackpress in GitHub Actions.`)
