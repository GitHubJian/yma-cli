import webpack from 'webpack';
declare class VersionPlugin {
    apply(compiler: webpack.Compiler): void;
}
export default VersionPlugin;
