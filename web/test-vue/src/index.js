module.exports = {
    verbose: true,
    testEnvironment: 'jsdom',
    setupFiles: [require.resolve('./setup.js')],
    setupFilesAfterEnv: [require.resolve('./setup-after-env.js')],
    moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx', 'vue', 'json'],
    modulePathIgnorePatterns: [],
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
        '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
            require.resolve('jest-transform-stub'),
    },
    testPathIgnorePatterns: ['/node_modules/'],
    transform: {
        '^.+\\.vue$': require.resolve('@vue/vue2-jest'),
        '^.+\\.tsx?$': require.resolve('ts-jest'),
        '\\.jsx?$': require.resolve('./transformer/babel-jest'),
    },
    snapshotSerializers: [require.resolve('jest-serializer-vue')],
    testMatch: ['<rootDir>/test/**/*.spec.{ts,tsx,js,jsx}'],
    collectCoverageFrom: ['src/**/*.{ts,tsx,js,jsx,vue}', '!src/**/*.d.ts'],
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
            babelConfig: false,
            tsconfig: require.resolve('./tsconfig.test.json'),
        },
        'vue-jest': {
            babelConfig: require('./transformer/create-babel-config')(),
        },
    },
    testEnvironmentOptions: {
        url: 'http://localhost',
    },
};
