import { getModelTarget, getPropsType } from './no-v-model-on-prop.js';

const ARRAY_MUTATORS = new Set([
  'copyWithin', 'fill', 'pop', 'push', 'reverse', 'shift', 'sort', 'splice', 'unshift',
]);

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow mutating a component prop (`c.x` where `x` is in `Props`).',
    },
    messages: {
      prop: 'The prop "{{name}}" is readonly, emit an event instead.',
      nestedProp: '"{{expr}}" mutates the prop "{{name}}", which belongs to the parent component.',
    },
    schema: [{
      type: 'object',
      properties: {
        contextTypeName: { type: 'string' },
      },
      additionalProperties: false,
    }],
  },

  create(context) {
    const services = context.sourceCode.parserServices;

    // type information is required
    if (!services?.program) {
      return {};
    }

    const { contextTypeName = 'Context' } = context.options[0] || {};
    const checker = services.program.getTypeChecker();
    const getType = (node) => checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(node));

    const report = (node, target) => {
      if (!target) return;

      const propsType = getPropsType(checker, getType(target.object), contextTypeName);
      if (!propsType || !checker.getPropertyOfType(propsType, target.name)) return;

      context.report({
        node,
        messageId: target.nested ? 'nestedProp' : 'prop',
        data: { name: target.name, expr: context.sourceCode.getText(node) },
      });
    };

    const check = (node) => report(node, getModelTarget(node));

    // `[c.a, c.b.d] = x` / `({ k: c.a } = x)`
    const checkPattern = (node) => {
      if (!node) return;
      if (node.type === 'ArrayPattern') node.elements.forEach(checkPattern);
      else if (node.type === 'ObjectPattern') node.properties.forEach((p) => checkPattern(p.value ?? p.argument));
      else if (node.type === 'AssignmentPattern') checkPattern(node.left);
      else if (node.type === 'RestElement') checkPattern(node.argument);
      else check(node);
    };

    return {
      AssignmentExpression: (node) => checkPattern(node.left),
      UpdateExpression: (node) => check(node.argument),
      'UnaryExpression[operator="delete"]': (node) => check(node.argument),

      // `c.list.push(x)`
      'CallExpression[callee.type="MemberExpression"]': (node) => {
        const { object, property } = node.callee;
        if (!ARRAY_MUTATORS.has(property.name)) return;

        const type = checker.getNonNullableType(getType(object));
        if (!checker.isArrayType(type) && !checker.isTupleType(type)) return;

        const target = getModelTarget(object);
        // `object` is itself part of the prop, so this always mutates it
        report(node, target && { ...target, nested: true });
      },
    };
  },
};
