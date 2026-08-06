import PluginAPI from '.';
export default class<T> {
    request: string;
    options?: T;
    constructor(request: string, options?: T);
    apply(api: PluginAPI): Promise<void>;
}
