
module.exports = {
  preset: 'jest-preset-angular',
  roots: ['<rootDir>/src/'],
  testMatch: ['**/+(*.)+(spec).+(ts|js)'],
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  collectCoverage: true,
  collectCoverageFrom: [
    'src/app/app.component.ts',
    'src/app/core/service/**/*.service.ts',
    'src/app/core/guard/**/*.ts',
    'src/app/core/interceptor/**/*.ts',
    'src/app/core/utils/**/*.ts',
    'src/app/pages/**/*.component.ts',
  ],
  coverageReporters: ['html', 'text-summary', 'lcov'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
