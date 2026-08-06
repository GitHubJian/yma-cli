import { ExportContentType, ExportContentTarget, Tool } from './gen';
declare type List = string[];
interface CreateOptions {
    tool: Tool;
    exportContentTarget: ExportContentTarget;
    exportContentType: ExportContentType;
}
export default function create(list: List, options: CreateOptions): string;
export {};
