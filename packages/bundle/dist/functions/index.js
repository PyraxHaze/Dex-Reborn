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
exports.executorWorkspaceDirs = void 0;
exports.compileScript = compileScript;
const __1 = require("..");
const node_path_1 = __importStar(require("node:path"));
const node_fs_1 = require("node:fs");
const moment_1 = __importDefault(require("moment"));
const node_child_process_1 = require("node:child_process");
const darkLuaExe = node_path_1.default.resolve(__dirname, "../../darklua/darklua.exe");
const darkLuaConfig = node_path_1.default.resolve(__dirname, "../../darklua/.darklua.json");
const inFile = node_path_1.default.resolve(__dirname, "../../../client/src/init.lua");
const outFile = node_path_1.default.resolve(__dirname, "../../../client/dist/execute.lua");
exports.executorWorkspaceDirs = [
    "C:\\Users\\User\\Desktop\\Solara\\workspace",
    "C:\\Users\\User\\AppData\\Local\\Xeno\\Workspace",
];
let currentCompileProcess;
function compileScript(updatedPath, action) {
    let rawSizeKB;
    try {
        rawSizeKB = (0, node_fs_1.statSync)(updatedPath).size / 1024;
    }
    catch {
        rawSizeKB = 0;
    }
    const fileSizeKB = rawSizeKB.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    const rightText = `${fileSizeKB} kB`;
    const sizeString = __1.colors.yellow(rightText);
    const rawTime = (0, moment_1.default)().format("hh:mm:ss a");
    const rawPath = updatedPath.replace((0, node_path_1.resolve)(__dirname, "../../../client/src") + "\\", "");
    const timeString = __1.colors.gray(rawTime);
    const coloredLeft = `${timeString} ${__1.colors.purple("[dex]")} ${__1.colors.cyan(action)} ${__1.colors.gray(rawPath)}`;
    const rawLeft = `${rawTime} [dex] ${action} ${rawPath}`;
    const terminalWidth = process.stdout.columns - 128 || 80;
    const spacesNeeded = terminalWidth - rawLeft.length - rightText.length;
    const padding = " ".repeat(Math.max(1, spacesNeeded));
    if (currentCompileProcess instanceof node_child_process_1.ChildProcess) {
        currentCompileProcess.kill("SIGTERM");
    }
    console.log(`${coloredLeft}${padding}${sizeString}`);
    currentCompileProcess = (0, node_child_process_1.exec)(`${darkLuaExe} process ${inFile} ${outFile} --config ${darkLuaConfig}`, (error, _, stderr) => {
        if (error) {
            if (error.signal === "SIGTERM")
                return;
            const list = stderr.split("error happened:")[1]?.split("\n");
            const msg = list[1]
                ?.trim()
                .substring(3)
                .replace("error occurred while creating ast: ", "");
            const [filepath, messagePart] = msg.split(": ");
            let file = filepath
                .replace("unable to parse ", "")
                .replace("error processing ", "")
                ?.trim()
                .replace(/`/g, "");
            let message = messagePart?.trim();
            if (file.includes("(bundler)") &&
                message?.includes("unable to find `")) {
                file = file.replace("(bundler)", "")?.trim();
                message = message.split("(")[0]?.trim();
            }
            console.log(` ${__1.icons.error}  ${__1.colors.gray(`Failed to compile ${file}: ${message}`)}`);
        }
        else {
            const source = outFile;
            for (const dir of exports.executorWorkspaceDirs) {
                const dst = node_path_1.default.join(dir, "dex.lua");
                (0, node_fs_1.copyFileSync)(source, dst);
            }
        }
    });
}
