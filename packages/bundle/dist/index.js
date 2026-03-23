"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.icons = exports.colors = void 0;
const chokidar_1 = __importDefault(require("chokidar"));
const path_1 = __importDefault(require("path"));
const chalk_1 = __importDefault(require("chalk"));
const functions_1 = require("./functions");
require("./handlers/readline");
exports.colors = {
    purple: chalk_1.default.rgb(178, 153, 255),
    cyan: chalk_1.default.rgb(150, 210, 235),
    green: chalk_1.default.rgb(93, 229, 189),
    pink: chalk_1.default.rgb(218, 139, 255),
    yellow: chalk_1.default.rgb(247, 234, 182),
    gray: chalk_1.default.rgb(134, 134, 130),
};
exports.icons = {
    success: exports.colors.green("✔"),
    error: chalk_1.default.red("✖"),
};
const clientSrcPath = path_1.default.resolve(__dirname, "../../client/src");
const watcher = chokidar_1.default.watch(clientSrcPath, {
    persistent: true,
    ignoreInitial: true,
});
watcher
    .on("add", (path) => (0, functions_1.compileScript)(path, "create"))
    .on("unlink", (path) => (0, functions_1.compileScript)(path, "delete"))
    .on("change", (path) => (0, functions_1.compileScript)(path, "update"));
console.log(`${exports.colors.yellow("dex+")} ${exports.colors.gray("waiting for changes...")}`);
