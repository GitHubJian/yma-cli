export default function assetMiddleware(config: {
    folder: string;
}): (ctx: any, next: any) => Promise<void>;
