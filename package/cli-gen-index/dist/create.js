"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("./util");
const gen_1 = require("./gen");
const FILE_COMMENT = '/**\n* @file export file\n* @desc 由 GEF 自动生成\n*/\n\n';
function createModuleContent(list, exportContentType = gen_1.ExportContentType.UNITE) {
    if (exportContentType === gen_1.ExportContentType.UNITE) {
        const content = list
            .map(function (v) {
            return `export * from './${v}';`;
        })
            .join('\n');
        return FILE_COMMENT + content + '\n';
    }
    const importStatements = list
        .map(function (v) {
        return `import ${(0, util_1.camelCase)(v)} from './${v}';`;
    })
        .join('\n');
    const exportValues = list
        .map(function (v) {
        return (0, util_1.camelCase)(v);
    })
        .join(',\n    ');
    const exportStatements = `export {\n    ${exportValues}\n}\n`;
    return FILE_COMMENT + importStatements + '\n\n' + exportStatements + '\n';
}
function createCommonjsContent(list, exportContentType = gen_1.ExportContentType.UNITE) {
    if (exportContentType === gen_1.ExportContentType.UNITE) {
        const exportFiles = list
            .map(function (v) {
            return `'${v}'`;
        })
            .join(',\n    ');
        const content = `[\n    ${exportFiles}\n].forEach(function (m) {
    Object.assign(exports, require(\`./\${m}\`));
});
`;
        return FILE_COMMENT + content;
    }
    const exportNames = [];
    const constStatements = list
        .map(function (v) {
        const exportName = (0, util_1.camelCase)(v);
        exportNames.push(exportName);
        return `const ${exportName} = require('./${v}');`;
    })
        .join('\n');
    const exportNameStr = exportNames.join(',\n    ');
    const exportStatement = `module.exports = {\n    ${exportNameStr}\n};\n`;
    return FILE_COMMENT + constStatements + '\n\n' + exportStatement;
}
function createComponentContent(list) {
    const exportNames = [];
    const importStatements = list
        .map(function (v) {
        const exportName = (0, util_1.pascalCase)(v);
        exportNames.push(exportName);
        return `import ${exportName} from './${v}';`;
    })
        .join('\n');
    const exportNameStr = exportNames.join(',\n    ');
    const componentsArrayStatement = `const components = [\n    ${exportNameStr}\n];`;
    const componentsExportStatement = `export {\n    ${exportNameStr}\n};\n`;
    const content = `import {Vue as _Vue} from 'vue/types/vue';

${importStatements}

${componentsArrayStatement}

const install = function (Vue: typeof _Vue): void {
    components.forEach(function (component) {
        Vue.component(component.name, component);
    });
};

export default {
    install,
};

${componentsExportStatement}
`;
    return FILE_COMMENT + content;
}
function create(list, options) {
    if (options.tool === gen_1.Tool.UTIL) {
        if (options.exportContentTarget === gen_1.ExportContentTarget.MODULE) {
            return createModuleContent(list, options.exportContentType);
        }
        return createCommonjsContent(list, options.exportContentType);
    }
    return createComponentContent(list);
}
exports.default = create;
