import { colors, icons } from "..";
import path, { resolve } from "node:path";
import { copyFileSync, statSync } from "node:fs";
import moment from "moment";
import { ChildProcess, exec } from "node:child_process";

const darkLuaExe = path.resolve(__dirname, "../../darklua/darklua.exe");
const darkLuaConfig = path.resolve(__dirname, "../../darklua/.darklua.json");
const inFile = path.resolve(__dirname, "../../../client/src/init.lua");
const outFile = path.resolve(__dirname, "../../../client/dist/execute.lua");

export const executorWorkspaceDirs = [
  "C:\\Users\\User\\Desktop\\Solara\\workspace",
  "C:\\Users\\User\\AppData\\Local\\Xeno\\Workspace",
];

let currentCompileProcess: ChildProcess | undefined;
export function compileScript(updatedPath: string, action: string) {
  let rawSizeKB;
  try {
    rawSizeKB = statSync(updatedPath).size / 1024;
  } catch {
    rawSizeKB = 0;
  }
  const fileSizeKB = rawSizeKB.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const rightText = `${fileSizeKB} kB`;
  const sizeString = colors.yellow(rightText);

  const rawTime = moment().format("hh:mm:ss a");
  const rawPath = updatedPath.replace(
    resolve(__dirname, "../../../client/src") + "\\",
    "",
  );

  const timeString = colors.gray(rawTime);
  const coloredLeft = `${timeString} ${colors.purple("[dex]")} ${colors.cyan(action)} ${colors.gray(rawPath)}`;
  const rawLeft = `${rawTime} [dex] ${action} ${rawPath}`;

  const terminalWidth = process.stdout.columns - 128 || 80;
  const spacesNeeded = terminalWidth - rawLeft.length - rightText.length;

  const padding = " ".repeat(Math.max(1, spacesNeeded));

  if (currentCompileProcess instanceof ChildProcess) {
    currentCompileProcess.kill("SIGTERM");
  }
  console.log(`${coloredLeft}${padding}${sizeString}`);

  currentCompileProcess = exec(
    `${darkLuaExe} process ${inFile} ${outFile} --config ${darkLuaConfig}`,
    (error, _, stderr) => {
      if (error) {
        if (error.signal === "SIGTERM") return;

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

        if (
          file.includes("(bundler)") &&
          message?.includes("unable to find `")
        ) {
          file = file.replace("(bundler)", "")?.trim();
          message = message.split("(")[0]?.trim();
        }

        console.log(
          ` ${icons.error}  ${colors.gray(`Failed to compile ${file}: ${message}`)}`,
        );
      } else {
        const source = outFile;
        for (const dir of executorWorkspaceDirs) {
          const dst = path.join(dir, "dex.lua");
          copyFileSync(source, dst);
        }
      }
    },
  );
}
