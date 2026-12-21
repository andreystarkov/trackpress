import assert from 'node:assert/strict'
import { posix as path } from 'node:path'
import { test } from 'node:test'

import ts from 'typescript'

const files = ts.sys.readDirectory('src', ['.ts', '.tsx'], ['**/*.test.*', '**/*.spec.*'])
const program = ts.createProgram(files, { noEmit: true, jsx: ts.JsxEmit.ReactJSX })
const checker = program.getTypeChecker()

function publicNames(file) {
  const source = program.getSourceFile(file)
  assert.ok(source, `Missing ${file}`)
  const module = checker.getSymbolAtLocation(source)
  assert.ok(module, `Expected a module in ${file}`)

  return checker.getExportsOfModule(module).map((symbol) => symbol.getName())
}

function checkParent(file) {
  const directory = path.dirname(file)
  const parent = path.basename(file) === 'index.ts' ? path.dirname(directory) : directory
  const entry = path.join(parent, 'index.ts')
  const names = publicNames(entry)

  for (const name of publicNames(file)) {
    assert.ok(names.includes(name), `Re-export ${name} from ${file} in ${entry}`)
  }
}

test('index.ts files contain only explicit named re-exports', () => {
  for (const file of files.filter((name) => name.endsWith('/index.ts'))) {
    const { statements } = program.getSourceFile(file)
    assert.ok(statements.length, `Empty entry point: ${file}`)

    for (const statement of statements) {
      assert.ok(
        ts.isExportDeclaration(statement) &&
          statement.moduleSpecifier &&
          statement.exportClause &&
          ts.isNamedExports(statement.exportClause) &&
          statement.exportClause.elements.length,
        `Expected a named re-export in ${file}`,
      )
    }
  }
})

test('components and hooks are available through their parent modules', () => {
  for (const file of files.filter((name) => name.startsWith('src/renderer/'))) {
    const directory = path.dirname(file)
    const name = path.basename(file)
    const component = name.endsWith('.tsx') && !name.endsWith('Styles.tsx') && name !== 'main.tsx'
    const hook = path.basename(directory) === 'hooks' && name !== 'index.ts'
    const publicFolder = ['components', 'hooks'].includes(path.basename(directory))
    const componentFolder = ['components', 'ui'].includes(path.basename(path.dirname(directory)))

    if (component || hook || (name === 'index.ts' && (publicFolder || componentFolder))) {
      checkParent(file)
    }
  }
})
