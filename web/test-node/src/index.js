module.exports = {
    verbose: true,
    testEnvironment: 'node',
    setupFiles: [require.resolve('./setup.js')],
    setupFilesAfterEnv: [require.resolve('./setup-after-env.js')],
    moduleFileExtensions: ['js', 'ts', 'json'],
    modulePathIgnorePatterns: [],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
    },
    testPathIgnorePatterns: ['/node_modules/'],
    transform: {
        '^.+\\.tsx?$': require.resolve('ts-jest'),
    },
    testMatch: ['<rootDir>/test/**/*.spec.{ts,js}'],
    collectCoverageFrom: ['src/**/*.{ts,js}', '!src/**/*.d.ts'],
    coverageDirectory: '<rootDir>/coverage',
    coverageReporters: ['json', 'lcov', 'text', 'clover'],
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80,
        },
    },
    transformIgnorePatterns: ['/node_modules/'],
    globals: {
        'ts-jest': {
            tsconfig: require.resolve('./tsconfig.test.json'),
        },
    },
};
