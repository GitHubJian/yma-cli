declare const options: {
    command: string;
    describe: string;
    builder: (yargs: any) => any;
    handler: (argv: any) => Promise<void>;
};
export = options;
