import readline from "node:readline";
import { executorWorkspaceDirs } from "../functions";
import path from "node:path";
import { existsSync, rmSync } from "node:fs";
import moment from "moment";
import { colors } from "..";
import { exec } from "node:child_process";
import chalk from "chalk";
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
}
readline.emitKeypressEvents(process.stdin);

const inFile = path.resolve(__dirname, "../../../client/dist/execute.lua");
const prometheus = path.resolve(__dirname, "../../../client/security/cli.lua");
const config = path.resolve(__dirname, "../../../client/security/.conf.lua");

process.stdin.on("keypress", (_, key) => {
  if (key.ctrl && key.name === "c") {
    process.exit();
  }

  const rawTime = moment().format("hh:mm:ss a");
  const timeString = colors.gray(rawTime);
  const prefix = `${timeString} ${colors.purple("[dex]")} `;

  switch (key.name) {
    case "r":
      for (const dir of executorWorkspaceDirs) {
        const dst = path.join(dir, "dex");

        if (existsSync(dst)) {
          rmSync(dst, { recursive: true, force: true });
        }
      }
      const message = `${prefix}${colors.pink("delete")} ${colors.gray("workspace directories")}`;
      console.log(message);
      break;
    case "o":
      exec(
        `lua ${prometheus} --config ${config} ${inFile}`,
        (error, _, stderr) => {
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

            const message = `${prefix}${colors.yellow("obfuscate")} ${chalk.red("failed")}${chalk.gray(": " + line)}`;
            console.log(message);
          } else {
            const message = `${prefix}${colors.yellow("obfuscate")} ${colors.green("ok")}`;
            console.log(message);
          }
        },
      );
      break;
  }
});
