export interface ZipOption {
    cwd: string;
    type: 'zip' | 'tar' | 'tar.gz';
    tag: boolean;
    extnames: string[];
}
export default function (name: string, others: string[], { cwd, type, extnames, tag }: ZipOption): void;
