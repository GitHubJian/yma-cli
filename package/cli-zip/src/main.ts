import zip from 'yma-zip';
import {log} from 'yma-shared-util';

export interface ZipOption {
    cwd: string;
    type: 'zip' | 'tar' | 'tar.gz';
    tag: boolean;
    extnames: string[];
    /** 输出文件名（不含扩展名）；未传时默认 output */
    output?: string;
}

export default function (name: string, others: string[], {cwd, type, extnames, tag, output}: ZipOption) {
    zip(
        {
            foldername: name,
            others: others || [],
            ziptype: type || 'zip',
            includes: extnames || [],
            timestamp: tag !== false,
            cwd: cwd,
            output: output,
        },
        function (err, data) {
            if (!err) {
                log('😃 压缩完成', '[Zip]');
            }
        },
    );
}
