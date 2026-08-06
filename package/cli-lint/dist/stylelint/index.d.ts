import { LinterResult } from 'stylelint';
export declare function countErrors(linterResult: LinterResult): {
    errorCount: number;
    warningCount: number;
};
export declare function formatLog(linterResult: LinterResult, cwd: string): string;
export default function (files: any, cwd: any): Promise<LinterResult>;
