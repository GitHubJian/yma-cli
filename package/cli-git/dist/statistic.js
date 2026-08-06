"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.statistic = exports.statisticRepo = exports.baseStatistic = void 0;
const execa_1 = __importDefault(require("execa"));
const git = __importStar(require("./git"));
function isNumber(v) {
    return typeof v === 'number';
}
function sum(arr) {
    return arr.reduce((prev, cur) => prev + cur, 0);
}
function baseStatistic(repo, since, until, author) {
    const args = [
        'log',
        '--oneline',
        '--shortstat',
        '--format=',
        '--no-merges',
        '--numstat',
        `--since=${since}`,
        `--until=${until}`,
    ];
    author && args.push(`--author=${author}`);
    const { stdout } = execa_1.default.sync('git', args, {
        cwd: repo,
    });
    const allLines = stdout.trim().split('\n');
    const allStatistic = allLines
        .filter(function (v) {
        return !v.startsWith(' ');
    })
        .map(function (line) {
        const [addLine, deleteLine, filepath] = line.split(/\s+/);
        const res = {
            addLine: isNumber(+addLine) && !isNaN(+addLine) ? +addLine : 0,
            deleteLine: isNumber(+deleteLine) && !isNaN(+deleteLine) ? +deleteLine : 0,
            filepath,
        };
        return res;
    });
    const addLines = sum(allStatistic.map(v => v.addLine));
    const deleteLines = sum(allStatistic.map(v => v.deleteLine));
    const submitLines = addLines + deleteLines;
    const ret = {
        addLines,
        deleteLines,
        submitLines,
    };
    return ret;
}
exports.baseStatistic = baseStatistic;
function statisticRepo(repo, since, until, author) {
    const branchNames = git.getBranchName(repo);
    const statistic = [];
    for (let i = 0; i < branchNames.length; i++) {
        const currentOriginBranchName = branchNames[i];
        const currentLocalBranchName = git.checkout(currentOriginBranchName, repo);
        git.pull(repo);
        const branchStatistic = baseStatistic(repo, since, until, author);
        statistic.push(Object.assign(Object.assign({}, branchStatistic), { branchName: currentLocalBranchName }));
    }
    return statistic;
}
exports.statisticRepo = statisticRepo;
function statistic(repos, since, until, authors) {
    const statisticsRepos = {};
    const statisticAuthors = {};
    for (let j = 0; j < repos.length; j++) {
        const currentRepo = repos[j];
        if (authors.length === 0) {
        }
        else {
            for (let i = 0; i < authors.length; i++) {
                const currentAuthor = authors[i];
                const currentStatistic = statisticRepo(currentRepo, since, until, currentAuthor);
                const res = currentStatistic.reduce(function (prev, cur) {
                    prev.addLines += cur.addLines;
                    prev.deleteLines += cur.deleteLines;
                    prev.submitLines += cur.submitLines;
                    return prev;
                }, {
                    addLines: 0,
                    deleteLines: 0,
                    submitLines: 0,
                });
                statisticsRepos[currentRepo] = statisticsRepos[currentRepo] || {};
                statisticsRepos[currentRepo][currentAuthor] = res;
            }
        }
    }
    for (let i = 0; i < authors.length; i++) {
        const currentAuthor = authors[i];
        statisticAuthors[currentAuthor] = statisticAuthors[currentAuthor] || {
            addLines: 0,
            deleteLines: 0,
            submitLines: 0,
        };
        for (let j = 0; j < repos.length; j++) {
            const currentRepo = repos[j];
            const currentRepoStatistic = statisticsRepos[currentRepo][currentAuthor];
            let currentAuthorStatistic = statisticAuthors[currentAuthor];
            statisticAuthors[currentAuthor] = {
                addLines: currentRepoStatistic.addLines + currentAuthorStatistic.addLines,
                deleteLines: currentRepoStatistic.deleteLines + currentAuthorStatistic.deleteLines,
                submitLines: currentRepoStatistic.submitLines + currentAuthorStatistic.submitLines,
            };
        }
    }
    const res = {
        repos: statisticsRepos,
        authors: statisticAuthors,
    };
    return res;
}
exports.statistic = statistic;
