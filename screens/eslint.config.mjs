// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  files: ['**/app/utils/apiClient.ts', '**/app/utils/apiError.ts'],
  rules: {
    'no-restricted-syntax': [
      'error',
      {
        selector: 'TSInterfaceDeclaration',
        message: 'Ne déclarez pas d’interface ici : dérivez tous les types depuis api.gen.ts (Schemas).',
      },
      {
        selector: 'TSTypeLiteral',
        message: 'Ne déclarez pas de type objet manuel ici : utilisez Schemas[...] depuis api.gen.ts.',
      },
    ],
  },
})