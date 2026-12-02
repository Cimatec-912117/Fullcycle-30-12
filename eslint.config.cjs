module.exports = [{
  files: ['services/**/*.js', 'src/**/*.js'],
  languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs' },
  rules: {
    'no-eval': 'error',
    'no-new-func': 'error',
    'no-implied-eval': 'error'
  }
}];
