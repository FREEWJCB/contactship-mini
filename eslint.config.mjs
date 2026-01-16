// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      'prettier/prettier': ['error', { endOfLine: 'auto' }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'VariableDeclarator > ImportExpression',
          message:
            'No uses import() asignado a variables; mueve la importación al top-level.',
        },
        {
          selector: 'Property > ImportExpression',
          message:
            'No uses import() dentro de objetos; mueve la importación al top-level.',
        },
        {
          selector:
            'VariableDeclarator > CallExpression[callee.name="require"]',
          message:
            'No uses require() asignado a variables; usa import al top-level.',
        },
        {
          selector: 'Property > CallExpression[callee.name="require"]',
          message:
            'No uses require() dentro de objetos; usa import al top-level.',
        },
      ],
    },
  },
);
