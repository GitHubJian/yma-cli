export interface Options {
    mimetype?: string | boolean;
    encoding?: string | boolean;
    esModule: boolean | undefined;
    folder: string;
    extnames: string[];
}
export default function main(options: Options): void;
