// lint-staged config using function syntax so ts:check always runs as a
// full project check — passing individual file paths to tsc breaks path
// alias resolution defined in tsconfig.json.
module.exports = {
  '**/*.ts': () => 'npm run ts:check',
  'src/**/*.ts': 'npm run lint',
};
