export interface ZipOption {
    foldername: string;
    others: string[];
    ziptype: 'zip' | 'tar' | 'tar.gz';
    includes: string[];
    timestamp: boolean;
    cwd: string;
}
export default function zip({ foldername, others, ziptype, includes, timestamp, cwd }: ZipOption, callback: (error: Error | null, data: any) => void): void;
