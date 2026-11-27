import { parse } from '@babel/parser';
import rule from '../src/no-prop-mutation';

// ─── helpers ────────────────────────────────────────────────────────────────

// `c` is `Context<typeof setup, Props>`, `Props` being `{ value, row, list }`
const PROPS = ['value', 'row', 'list'];

const checker = {
  getPropertyOfType: (_, name) => (PROPS.includes(name) ? {} : undefined),
  getNonNullableType: (type) => type,
  // every member ending with `list` is an array
  isArrayType: (type) => /list$/i.test(type.node.property?.name ?? ''),
  isTupleType: () => false,
};

const getType = (node) => ({
  node,
  aliasSymbol: node.name === 'c' ? { name: 'Context' } : undefined,
  aliasTypeArguments: [null, {}],
});

/** messageId of each report of the single statement `code` */
const lint = (code, nodeType, visitor) => {
  const reports = [];

  const visitors = rule.create({
    options: [],
    report: ({ messageId }) => reports.push(messageId),
    sourceCode: {
      getText: () => code,
      parserServices: {
        program: { getTypeChecker: () => ({ ...checker, getTypeAtLocation: (t) => t }) },
        esTreeNodeToTSNodeMap: { get: getType },
      },
    },
  });

  // babel names object pattern properties `ObjectProperty`, the shape is the same
  const { expression } = parse(`(${code})`, { sourceType: 'module', plugins: ['typescript'] }).program.body[0];
  expect(expression.type.replace('Optional', '')).toBe(nodeType);
  visitors[visitor](expression);

  return reports;
};

const assign = (code) => lint(code, 'AssignmentExpression', 'AssignmentExpression');
const update = (code) => lint(code, 'UpdateExpression', 'UpdateExpression');
const remove = (code) => lint(code, 'UnaryExpression', 'UnaryExpression[operator="delete"]');
const call = (code) => lint(code, 'CallExpression', 'CallExpression[callee.type="MemberExpression"]');

// ─── rule ───────────────────────────────────────────────────────────────────

describe('GIVEN "no-prop-mutation"', () => {
  it.each([
    ['c.value = 1', ['prop']],
    ['c.value += 1', ['prop']],
    ['c.row.recTp = 1', ['nestedProp']],
    ['c.list[0] = 1', ['nestedProp']],
    ['[c.value, c.row.a] = x', ['prop', 'nestedProp']],
    ['{ a: c.value, ...c.row.rest } = x', ['prop', 'nestedProp']],
    ['[c.value = 1] = x', ['prop']],
    ['c.local = 1', []],
    ['c.local.value = 1', []],
    ['other.value = 1', []],
    ['value = c.value', []],
  ])('THEN assignment %s → %j', (code, expected) => {
    expect(assign(code)).toEqual(expected);
  });

  it.each([
    ['c.value++', ['prop']],
    ['--c.row.count', ['nestedProp']],
    ['c.local++', []],
  ])('THEN update %s → %j', (code, expected) => {
    expect(update(code)).toEqual(expected);
  });

  it.each([
    ['delete c.row.recTp', ['nestedProp']],
    ['delete c.local.recTp', []],
  ])('THEN %s → %j', (code, expected) => {
    expect(remove(code)).toEqual(expected);
  });

  it.each([
    ['c.list.push(1)', ['nestedProp']],
    ['c.row.list.splice(0, 1)', ['nestedProp']],
    ['c.list.map(f)', []],
    // not an array
    ['c.row.push(1)', []],
    ['c.localList.push(1)', []],
  ])('THEN call %s → %j', (code, expected) => {
    expect(call(code)).toEqual(expected);
  });
});
