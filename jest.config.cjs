module.exports = {
  testEnvironment: 'jsdom',
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  setupFilesAfterEnv: ['<rootDir>/src/testSetup.js'],
  moduleNameMapper: { '\\.(css|less|scss)$': '<rootDir>/src/styleMock.cjs' },
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
};
