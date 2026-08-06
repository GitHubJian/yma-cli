export declare enum EntryType {
    PAGE = "page",
    EXPORT = "export",
    LIB = "lib",
    APP = "app"
}
export default function findEntry(context: string, entryType: EntryType): {
    [key: string]: string;
};
