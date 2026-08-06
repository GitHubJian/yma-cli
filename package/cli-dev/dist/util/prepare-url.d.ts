export default function (protocol: string, host: string, port: string | number, pathname?: string): {
    lanUrlForConfig: any;
    lanUrlForTerminal: string;
    localUrlForTerminal: string;
    localUrlForBrowser: string;
};
