import chalk$ from 'chalk';
import deepmerge$ from 'deepmerge';
export * from './env';
export * from './exit';
export * from './is-ts-repo';
export * from './logger';
export * from './module';
export * from './options';
export * from './rc';
export * from './resolve-pkg';
export * from './spinner';
export declare const chalk: chalk$.Chalk & chalk$.ChalkFunction & {
    supportsColor: false | chalk$.ColorSupport;
    Level: chalk$.Level;
    Color: ("black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white" | "gray" | "grey" | "blackBright" | "redBright" | "greenBright" | "yellowBright" | "blueBright" | "magentaBright" | "cyanBright" | "whiteBright") | ("bgBlack" | "bgRed" | "bgGreen" | "bgYellow" | "bgBlue" | "bgMagenta" | "bgCyan" | "bgWhite" | "bgGray" | "bgGrey" | "bgBlackBright" | "bgRedBright" | "bgGreenBright" | "bgYellowBright" | "bgBlueBright" | "bgMagentaBright" | "bgCyanBright" | "bgWhiteBright");
    ForegroundColor: "black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white" | "gray" | "grey" | "blackBright" | "redBright" | "greenBright" | "yellowBright" | "blueBright" | "magentaBright" | "cyanBright" | "whiteBright";
    BackgroundColor: "bgBlack" | "bgRed" | "bgGreen" | "bgYellow" | "bgBlue" | "bgMagenta" | "bgCyan" | "bgWhite" | "bgGray" | "bgGrey" | "bgBlackBright" | "bgRedBright" | "bgGreenBright" | "bgYellowBright" | "bgBlueBright" | "bgMagentaBright" | "bgCyanBright" | "bgWhiteBright";
    Modifiers: "bold" | "inverse" | "hidden" | "visible" | "reset" | "dim" | "italic" | "underline" | "strikethrough";
    stderr: chalk$.Chalk & {
        supportsColor: false | chalk$.ColorSupport;
    };
};
export declare const deepmerge: typeof deepmerge$;
