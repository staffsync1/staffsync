module.exports = {
  env: {
    browser: true,
    es2022: true,
    node: true
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true }
  },
  settings: {
    react: { version: 'detect' }
  },
  rules: {
    // React 17+ automatic JSX runtime — the React import is conventional, not required
    'no-unused-vars': ['error', { varsIgnorePattern: '^React$', argsIgnorePattern: '^_' }],
    // We rely on runtime prop validation via component defaults
    'react/prop-types': 'off',
    'react/no-unescaped-entities': 'off'
  },
  ignorePatterns: ['dist', 'node_modules', '*.config.js', '.eslintrc.cjs']
};
