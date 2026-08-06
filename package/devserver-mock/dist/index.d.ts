/**
 * createMiddleware
 *
 * @param folderpath 绝对路径
 * @return fn 返回 devServer 的 middleware
 */
export default function createMiddleware(folderpath: string): (middlewares: any, devServer: any) => any;
