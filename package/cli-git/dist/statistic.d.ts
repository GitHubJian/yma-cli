export declare function baseStatistic(repo: any, since: any, until: any, author: any): {
    addLines: number;
    deleteLines: number;
    submitLines: number;
};
export declare function statisticRepo(repo: any, since: any, until: any, author: any): {
    addLines: number;
    deleteLines: number;
    submitLines: number;
    branchName: string;
}[];
export declare function statistic(repos: string[], since: string, until: string, authors: string[]): {
    repos: {};
    authors: {};
};
