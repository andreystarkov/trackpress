import { builtinModules } from 'node:module'

import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import perfectionist from 'eslint-plugin-perfectionist'
import prettier from 'eslint-plugin-prettier/recommended'
import reactDom from 'eslint-plugin-react-dom'
import reactHooks from 'eslint-plugin-react-hooks'
import react from 'eslint-plugin-react-x'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import zustand from './eslint/zustand.mjs'

const sourceFiles = ['src/**/*.{ts,tsx}', '*.config.mts', '**/*.mjs']
const rendererApi = 'В renderer используй API из @/shared/api через preload.'
const tests = ['**/*.{test,spec}.{ts,tsx}']
const byName = { type: 'natural', order: 'asc', ignoreCase: true }
const branches = ['if', 'for', 'while', 'switch', 'try']
const storeObject =
  'CallExpression:matches([callee.name="create"], [callee.callee.name="create"]) > ArrowFunctionExpression > ObjectExpression.body'

export default defineConfig(
  globalIgnores(['build/', 'coverage/', 'out/', 'release/', 'vendor/', '.playwright-cli/']),
  {
    name: 'preparator/base',
    files: sourceFiles,
    extends: [js.configs.recommended, prettier],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: { perfectionist },
    rules: {
      curly: ['error', 'all'],
      eqeqeq: ['error', 'always'],
      'no-duplicate-imports': 'error',
      'no-else-return': 'error',
      'no-lonely-if': 'error',
      'no-nested-ternary': 'error',
      'no-unneeded-ternary': 'error',
      'no-var': 'error',
      'no-param-reassign': 'error',
      'no-return-assign': ['error', 'always'],
      'prefer-object-spread': 'error',
      'prefer-template': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',

      'perfectionist/sort-imports': [
        'error',
        {
          ...byName,
          customGroups: [
            { groupName: 'react', elementNamePattern: '^react(-dom)?(/|$)' },
            { groupName: 'contracts', elementNamePattern: '^@contracts(/|$)' },
          ],
          internalPattern: ['^@/', '^feature/'],
          groups: [
            'builtin',
            'react',
            { newlinesBetween: 0 },
            'external',
            'contracts',
            { newlinesBetween: 0 },
            'internal',
            'parent',
            { newlinesBetween: 0 },
            ['sibling', 'index'],
            'style',
            'unknown',
          ],
          newlinesBetween: 1,
          sortSideEffects: false,
        },
      ],
      'perfectionist/sort-named-imports': [
        'error',
        { ...byName, groups: ['value-import', 'type-import'], newlinesBetween: 0 },
      ],
      'perfectionist/sort-named-exports': [
        'error',
        { ...byName, groups: ['value-export', 'type-export'], newlinesBetween: 0 },
      ],
    },
  },
  {
    name: 'preparator/node',
    files: ['*.config.mts', '**/*.mjs', 'src/{main,preload}/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    name: 'preparator/playwright',
    files: ['scripts/{check-package,smoke}.mjs'],
    languageOptions: { globals: { window: 'readonly', document: 'readonly' } },
  },
  {
    name: 'preparator/readability',
    files: ['src/**/*.{ts,tsx}'],
    ignores: tests,
    rules: {
      complexity: ['warn', { max: 10, variant: 'modified' }],
      'max-depth': ['warn', 3],
      'max-nested-callbacks': ['warn', 3],
      'max-lines-per-function': ['warn', { max: 70, skipBlankLines: true, skipComments: true }],
      'max-params': ['warn', 4],
    },
  },
  {
    name: 'preparator/typescript',
    files: ['src/**/*.{ts,tsx}', '*.config.mts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/consistent-type-exports': 'error',
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowInterfaces: 'with-single-extends' },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        { selector: 'variable', format: ['camelCase', 'PascalCase', 'UPPER_CASE'] },
        { selector: 'variable', modifiers: ['destructured'], format: null },
      ],
    },
  },
  {
    name: 'preparator/react',
    files: ['src/renderer/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-x': react, 'react-dom': reactDom },
    rules: {
      'react-hooks/exhaustive-deps': 'error',
      'react-x/no-array-index-key': 'warn',
      'react-x/no-duplicate-key': 'error',
      'react-x/no-missing-key': 'error',
      'react-x/no-nested-component-definitions': 'error',
      'react-x/no-unstable-context-value': 'error',
      'react-x/no-unstable-default-props': 'error',
      'react-x/no-leaked-conditional-rendering': 'error',
      'react-dom/no-missing-button-type': 'error',
      'react-dom/no-dangerously-set-innerhtml': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [...builtinModules, 'electron'].map((name) => ({ name, message: rendererApi })),
          patterns: [
            { regex: '^(node:|electron/)', message: rendererApi },
            {
              regex: '^(@/features/|feature/[^/]+/)',
              message: 'Импортируй компоненты и hooks через feature/<name>.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'preparator/zustand-access',
    files: ['src/renderer/**/*.{ts,tsx}'],
    ignores: tests,
    plugins: { zustand },
    rules: { 'zustand/store-access': 'error' },
  },
  {
    name: 'preparator/jsx',
    files: ['src/renderer/**/*.tsx'],
    rules: {
      'perfectionist/sort-jsx-props': [
        'error',
        {
          type: 'unsorted',
          customGroups: [
            { groupName: 'key', elementNamePattern: '^key$' },
            { groupName: 'ref', elementNamePattern: '^ref$' },
            { groupName: 'events', elementNamePattern: '^on[A-Z]' },
          ],
          groups: ['key', 'ref', 'prop', 'events'],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression:matches([callee.name=/^use(State|Reducer|Effect|LayoutEffect)$/], [callee.object.name="React"][callee.property.name=/^use(State|Reducer|Effect|LayoutEffect)$/])',
          message: 'Вынеси состояние и эффекты компонента в именованный hook рядом с feature.',
        },
        {
          selector:
            'JSXAttribute > JSXExpressionContainer > :matches(ConditionalExpression, LogicalExpression[operator!="??"])',
          message: 'Дай условию имя в hook или selector и передай в prop готовое значение.',
        },
        {
          selector:
            'JSXAttribute > JSXExpressionContainer > ArrowFunctionExpression > BlockStatement[body.length>1]',
          message: 'Вынеси многошаговый обработчик в hook и передай в JSX по имени.',
        },
      ],
    },
  },
  {
    name: 'preparator/layout',
    files: sourceFiles,
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/jsx-self-closing-comp': 'error',
      '@stylistic/jsx-shorthand-boolean': 'error',
      '@stylistic/list-style': [
        'error',
        {
          overrides: {
            '()': 'off',
            '[]': 'off',
            '<>': 'off',
            '{}': 'off',
            ObjectExpression: { singleLine: { maxItems: 3 } },
            TSTypeLiteral: { singleLine: { maxItems: 3 } },
          },
        },
      ],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'any', prev: 'import', next: 'import' },
        { blankLine: 'always', prev: '*', next: branches },
        { blankLine: 'always', prev: branches, next: '*' },
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: '*', next: 'function' },
        { blankLine: 'always', prev: 'function', next: '*' },
      ],
    },
  },
  {
    name: 'preparator/effects',
    files: ['src/renderer/**/hooks/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.name=/^use(Layout)?Effect$/] > ArrowFunctionExpression > BlockStatement > :matches(ForStatement, ForOfStatement, ForInStatement, WhileStatement, DoWhileStatement)',
          message: 'Вынеси цикл в именованную функцию. В эффекте оставь условие, запуск и cleanup.',
        },
      ],
    },
  },
  {
    name: 'preparator/zustand-updates',
    files: ['src/renderer/**/store.ts', 'src/renderer/**/model/*Slice.ts'],
    rules: {
      'perfectionist/sort-objects': [
        'error',
        {
          useConfigurationIf: { matchesAstSelector: storeObject },
          type: 'unsorted',
          newlinesInside: 1,
        },
        { type: 'unsorted' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.name="set"] > :matches(ArrowFunctionExpression, FunctionExpression) > BlockStatement[body.length>1]',
          message:
            'Вынеси вычисление следующего состояния в именованную функцию и вызови её из set.',
        },
        {
          selector:
            'CallExpression[callee.name="set"] > ArrowFunctionExpression > ConditionalExpression.body',
          message: 'Вынеси ветвление из set в именованную функцию с ранним return.',
        },
      ],
    },
  },
)
