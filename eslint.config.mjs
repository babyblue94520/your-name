import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

// 沿用原本 tslint.json 的主要規則。現有程式大量不符的分號與輸入別名規則沒有開啟
export default tseslint.config(
  { ignores: ['dist/**', 'src/assets/**'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { '@typescript-eslint': tseslint.plugin, '@angular-eslint': angular.tsPlugin },
    rules: {
      'curly': 'error',
      'max-len': ['error', { code: 240, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreUrls: true }],
      'no-caller': 'error',
      'no-debugger': 'error',
      'no-eval': 'error',
      'no-fallthrough': 'error',
      'no-new-wrappers': 'error',
      'no-restricted-imports': ['error', 'rxjs/Rx'],
      'no-trailing-spaces': 'error',
      'no-var': 'warn',
      'quotes': ['error', 'single', { avoidEscape: true }],
      'radix': 'error',
      '@typescript-eslint/no-misused-new': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@angular-eslint/component-class-suffix': 'error',
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
      '@angular-eslint/directive-class-suffix': 'error',
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
      '@angular-eslint/no-output-on-prefix': 'error',
      '@angular-eslint/no-output-rename': 'error',
      '@angular-eslint/use-lifecycle-interface': 'error',
      '@angular-eslint/use-pipe-transform-interface': 'error',
    },
  },
  {
    files: ['**/*.html'],
    languageOptions: { parser: angular.templateParser },
    plugins: { '@angular-eslint/template': angular.templatePlugin },
    rules: {
      '@angular-eslint/template/banana-in-box': 'error',
      '@angular-eslint/template/no-negated-async': 'error',
    },
  },
);
