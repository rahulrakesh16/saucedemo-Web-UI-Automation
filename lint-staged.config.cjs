// ts:check must run as a full project check — passing individual file paths
// to tsc bypasses tsconfig.json and breaks path alias resolution.
'use strict';

module.exports = {
  '**/*.ts': () => 'npm run ts:check',
  'src/**/*.ts': 'npm run lint',
};
