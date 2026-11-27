import importSpecifiersPerLineRule from './import-specifiers-per-line.js';
import arrayElementsPerLineRule from './array-elements-per-line.js';
import exportSpecifiersPerLineRule from './export-specifiers-per-line.js';
import jsxBooleanShorthand from './jsx-boolean-shorthand.js'
import jsxExpressionStringLiterals from './jsx-expression-string-literals.js';
import jsxRefStringExists from './jsx-ref-string-exists.js';
import jsxRefTypeMatch from './jsx-ref-type-match.js';
import enforceTailwindImportant from './enforce-tailwind-important.js';
import vModelNameMatch from './v-model-name-match.js';
import decoratorTypeEnforcement from './decorator-type-enforcement.js'
import vuejsDefineComponent from './vuejs-define-component.js'
import vuejsDefineWorkspace from './vuejs-define-workspace.js'
import routeDtoRequired from './route-dto-required.js'
import requireFragmentKey from './require-fragment-key.js'
import noStaticKeyInMap from './no-static-key-in-map.js'
import consistentConstScoping from './consistent-const-scoping.js'
import noVModelOnProp from './no-v-model-on-prop.js'
import noUnusedSetupReturn from './no-unused-setup-return.js'
import noPropMutation from './no-prop-mutation.js'

export default {
  'import-specifiers-per-line': importSpecifiersPerLineRule,
  'array-elements-per-line': arrayElementsPerLineRule,
  'export-specifiers-per-line': exportSpecifiersPerLineRule,
  'jsx-boolean-shorthand': jsxBooleanShorthand,
  'jsx-expression-string-literals': jsxExpressionStringLiterals,
  'jsx-ref-string-exists': jsxRefStringExists,
  'jsx-ref-type-match': jsxRefTypeMatch,
  'enforce-tailwind-important': enforceTailwindImportant,
  'v-model-name-match': vModelNameMatch,
  'decorator-type-enforcement': decoratorTypeEnforcement,
  'vuejs-define-component': vuejsDefineComponent,
  'vuejs-define-workspace': vuejsDefineWorkspace,
  'route-dto-required': routeDtoRequired,
  'require-fragment-key': requireFragmentKey,
  'no-static-key-in-map': noStaticKeyInMap,
  'consistent-const-scoping': consistentConstScoping,
  'no-v-model-on-prop': noVModelOnProp,
  'no-unused-setup-return': noUnusedSetupReturn,
  'no-prop-mutation': noPropMutation,
}
