export default function filesize(size: any, options?: {}): string | (string | number)[] | {
    value: string | number;
    symbol: string;
    exponent: number;
    unit: any;
};
