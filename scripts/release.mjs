import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(beta|rc)\.(0|[1-9]\d*))?$/
const targets = {
  'mac-arm64': ['mac-arm64.dmg', 'mac-arm64.zip'],
  'mac-x64': ['mac-x64.dmg', 'mac-x64.zip'],
  'win-x64': ['win-x64.exe'],
  'linux-x64': ['linux-x86_64.AppImage', 'linux-x64.tar.gz'],
}

async function validateVersion(tag) {
  const { version } = JSON.parse(await readFile('package.json', 'utf8'))
  const lock = JSON.parse(await readFile('package-lock.json', 'utf8'))

  assert.match(version, versionPattern, 'Expected a stable, beta or rc version')
  assert.equal(tag, `v${version}`, 'Tag must match package.json')
  assert.equal(lock.version, version, 'package-lock.json version must match')
  assert.equal(lock.packages[''].version, version, 'Root lockfile package version must match')

  return version
}

async function digest(file) {
  const hash = createHash('sha256')

  for await (const chunk of createReadStream(file)) {
    hash.update(chunk)
  }

  return hash.digest('hex')
}

async function collectAssets(version, incoming, output) {
  const expectedDirectories = Object.keys(targets).map((target) => `Trackpress-${target}`)
  assert.deepEqual((await readdir(incoming)).sort(), expectedDirectories.sort())

  await mkdir(output)

  const sums = []

  for (const [target, suffixes] of Object.entries(targets)) {
    const directory = join(incoming, `Trackpress-${target}`)
    const names = suffixes.map((suffix) => `Trackpress-${version}-${suffix}`)
    assert.deepEqual((await readdir(directory)).sort(), names.toSorted())

    for (const name of names) {
      const file = join(directory, name)
      const metadata = await stat(file)
      assert.ok(metadata.isFile() && metadata.size > 0, `Missing release asset ${file}`)

      const publishedName = name.replace('linux-x86_64.AppImage', 'linux-x64.AppImage')
      const destination = join(output, publishedName)
      await copyFile(file, destination)
      sums.push(`${await digest(destination)}  ${publishedName}`)
    }
  }

  await writeFile(join(output, 'SHA256SUMS.txt'), `${sums.sort().join('\n')}\n`)
}

const [command, tag, incoming, output] = process.argv.slice(2)
const version = await validateVersion(tag)

switch (command) {
  case 'validate':
    console.log(`Validated Trackpress ${version}`)
    break
  case 'collect':
    assert.ok(incoming && output, 'Expected an artifact directory and a release asset directory')
    await collectAssets(version, incoming, output)
    break
  default:
    assert.fail('Expected validate or collect')
}
