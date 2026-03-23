import chokidar from "chokidar";
import path from "path";
import chalk from "chalk";
import { compileScript } from "./functions";
import "./handlers/readline";

export const colors = {
  purple: chalk.rgb(178, 153, 255),
  cyan: chalk.rgb(150, 210, 235),
  green: chalk.rgb(93, 229, 189),
  pink: chalk.rgb(218, 139, 255),
  yellow: chalk.rgb(247, 234, 182),
  gray: chalk.rgb(134, 134, 130),
};

export const icons = {
  success: colors.green("✔"),
  error: chalk.red("✖"),
};

const clientSrcPath = path.resolve(__dirname, "../../client/src");
const watcher = chokidar.watch(clientSrcPath, {
  persistent: true,
  ignoreInitial: true,
});

watcher
  .on("add", (path) => compileScript(path, "create"))
  .on("unlink", (path) => compileScript(path, "delete"))
  .on("change", (path) => compileScript(path, "update"));

console.log(
  `${colors.yellow("dex+")} ${colors.gray("waiting for changes...")}`,
);
