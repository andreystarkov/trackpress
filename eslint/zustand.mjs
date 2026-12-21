function selectorResult(selector) {
  if (selector.type !== 'ArrowFunctionExpression' && selector.type !== 'FunctionExpression') {
    return
  }

  if (selector.body.type !== 'BlockStatement') {
    return selector.body
  }

  const last = selector.body.body.at(-1)

  return last?.type === 'ReturnStatement' ? last.argument : undefined
}

function createsCollection(node) {
  if (node.type === 'ObjectExpression' || node.type === 'ArrayExpression') {
    return true
  }

  if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression') {
    return false
  }

  const { object, property } = node.callee

  if (object.name === 'Object') {
    return ['keys', 'values', 'entries', 'fromEntries'].includes(property.name)
  }

  return ['map', 'flatMap', 'filter', 'toSorted', 'toReversed'].includes(property.name)
}

function checkStoreAccess(context) {
  const { parserServices } = context.sourceCode

  function isStore(node) {
    const type = parserServices.getTypeAtLocation(node)

    return ['getState', 'setState', 'getInitialState', 'subscribe'].every((name) =>
      type.getProperty(name),
    )
  }

  function checkSelector(node) {
    if (!isStore(node.callee)) {
      return
    }

    const [selector] = node.arguments

    if (!selector) {
      context.report({ node, messageId: 'wholeStore' })

      return
    }

    const result = selectorResult(selector)

    if (!result) {
      return
    }

    if (result.type === 'Identifier' && result.name === selector.params[0]?.name) {
      context.report({ node: result, messageId: 'wholeStore' })
    } else if (createsCollection(result)) {
      context.report({ node: result, messageId: 'unstableSelector' })
    }
  }

  function checkWrite(node) {
    if (isStore(node.callee.object)) {
      context.report({ node, messageId: 'directWrite' })
    }
  }

  return {
    'CallExpression[callee.name=/^use[A-Z]/]': checkSelector,
    'CallExpression[callee.type="MemberExpression"][callee.property.name="setState"]': checkWrite,
  }
}

export default {
  rules: {
    'store-access': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          wholeStore: 'Подпишись через selector только на нужную часть store.',
          unstableSelector:
            'Selector создаёт новую коллекцию. Выбери стабильные поля или используй useShallow, если достаточно поверхностного сравнения.',
          directWrite:
            'Изменяй store через именованный action. Прямой setState оставь для сброса в тестах.',
        },
      },
      create: checkStoreAccess,
    },
  },
}
