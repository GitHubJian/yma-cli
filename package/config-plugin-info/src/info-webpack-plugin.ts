import execa from 'execa';

const PLUGIN_NAME = 'InfoWebpackPlugin';

async function runGit(cwd, args) {
    const {stdout} = await execa('git', args, {cwd});
    return stdout.trim();
}

async function getGitInfo(cwd) {
    try {
        const [branch, commitId, commitTime] = await Promise.all([
            runGit(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']),
            runGit(cwd, ['rev-parse', 'HEAD']),
            runGit(cwd, ['log', '-1', '--format=%ci', 'HEAD']),
        ]);

        return {branch, commitId, commitTime};
    } catch (err) {
        return {
            branch: '',
            commitId: '',
            commitTime: '',
        };
    }
}

export type PluginOptions = Record<string, any>;

export default class InfoWebpackPlugin {
    filename: string;
    options: Record<string, any>;

    constructor(options: PluginOptions = {}) {
        this.filename = '__info_webpack__.json';

        this.options = options || {};
    }

    apply(compiler) {
        compiler.hooks.thisCompilation.tap(
            PLUGIN_NAME,
            this.handleThisCompilation.bind(this),
        );
    }

    handleThisCompilation(compilation) {
        compilation.hooks.processAssets.tapPromise(
            {
                name: PLUGIN_NAME,
                stage: compilation.compiler.webpack.Compilation
                    .PROCESS_ASSETS_STAGE_REPORT,
            },
            this.handleProcessAssetsReport.bind(this, compilation),
        );
    }

    async handleProcessAssetsReport(compilation) {
        const cwd = compilation.compiler.context;
        const gitInfo = await getGitInfo(cwd);

        const version = process.env.YMA_RELEASE_VERSION || '0.0.0';
        const metadata = {
            version,

            ...gitInfo,
            ...this.options,
        };

        compilation.emitAsset(
            this.filename,
            new compilation.compiler.webpack.sources.RawSource(
                JSON.stringify(metadata, null, 2) || '{}',
                false,
            ),
            {
                assetsManifest: true,
                generated: true,
                generatedBy: [PLUGIN_NAME],
            },
        );
    }
}
