import { ESLint } from 'eslint';
export declare function countErrors(results: ESLint.LintResult[]): {
    errorCount: number;
    warningCount: number;
};
export declare function formatLog(results: ESLint.LintResult[], cwd: string): string;
export default function (filepaths: string[], cwd: string): Promise<ESLint.LintResult[]>;
