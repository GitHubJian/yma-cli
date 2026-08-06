import WebpackAPI from 'yma-config-plugin';
export interface BuildOptions {
    report?: boolean;
    version?: string;
}
export default function build(options: BuildOptions, api: WebpackAPI): Promise<void>;
