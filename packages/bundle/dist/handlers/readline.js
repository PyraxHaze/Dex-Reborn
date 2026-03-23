"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_readline_1 = __importDefault(require("node:readline"));
const functions_1 = require("../functions");
const node_path_1 = __importDefault(require("node:path"));
const node_fs_1 = require("node:fs");
const moment_1 = __importDefault(require("moment"));
const __1 = require("..");
const node_child_process_1 = require("node:child_process");
const chalk_1 = __importDefault(require("chalk"));
if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
}
node_readline_1.default.emitKeypressEvents(process.stdin);
const inFile = node_path_1.default.resolve(__dirname, "../../../client/dist/execute.lua");
const prometheus = node_path_1.default.resolve(__dirname, "../../../client/security/cli.lua");
const config = node_path_1.default.resolve(__dirname, "../../../client/security/.conf.lua");
process.stdin.on("keypress", (_, key) => {
    if (key.ctrl && key.name === "c") {
        process.exit();
    }
    const rawTime = (0, moment_1.default)().format("hh:mm:ss a");
    const timeString = __1.colors.gray(rawTime);
    const prefix = `${timeString} ${__1.colors.purple("[dex]")} `;
    switch (key.name) {
        case "r":
            for (const dir of functions_1.executorWorkspaceDirs) {
                const dst = node_path_1.default.join(dir, "dex");
                if ((0, node_fs_1.existsSync)(dst)) {
                    (0, node_fs_1.rmSync)(dst, { recursive: true, force: true });
                }
            }
            const message = `${prefix}${__1.colors.pink("delete")} ${__1.colors.gray("workspace directories")}`;
            console.log(message);
            break;
        case "o":
            (0, node_child_process_1.exec)(`lua ${prometheus} --config ${config} ${inFile}`, (error, _, stderr) => {
                let failed = error || stderr;
                if (failed) {
                    let line = stderr.split("\n")[0];
                    line = line.split(": ")?.slice(2)?.join(": ")?.trim();
                    if (line.startsWith("Parsing Error at Position ")) {
                        const match = line.match(/^Parsing Error at Position (\d+:\d+),\s*/);
                        if (match) {
                            const pos = match[1];
                            line = line.replace(match[0], `(${pos}): `);
                        }
                    }
                    if (line == "attempt to index local 'column' (a nil value)") {
                        line = "empty file";
                    }
                    const message = `${prefix}${__1.colors.yellow("obfuscate")} ${chalk_1.default.red("failed")}${chalk_1.default.gray(": " + line)}`;
                    console.log(message);
                }
                else {
                    const message = `${prefix}${__1.colors.yellow("obfuscate")} ${__1.colors.green("ok")}`;
                    console.log(message);
                }
            });
            break;
    }
});
