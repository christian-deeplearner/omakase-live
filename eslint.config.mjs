import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  ...coreWebVitals,
  ...typescript,
  {
    // TanStack Table's useReactTable returns non-memoizable functions; the React
    // Compiler correctly skips memoizing those components. This advisory rule adds
    // no signal for us (the tables take fresh server data each render), so silence it.
    rules: {
      'react-hooks/incompatible-library': 'off',
    },
  },
];

export default eslintConfig;
