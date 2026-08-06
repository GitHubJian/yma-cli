export declare function rc(name: any, defaults?: {}): {
    load: () => any;
    save: (toSave?: {}) => true | undefined;
};
