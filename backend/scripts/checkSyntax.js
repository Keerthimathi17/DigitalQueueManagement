const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const backendRoot = path.join(__dirname, "..");
const ignoredDirectories = new Set(["node_modules", ".git"]);

const collectJavaScriptFiles = (directory) => {
    const files = [];
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!ignoredDirectories.has(entry.name)) {
                files.push(...collectJavaScriptFiles(path.join(directory, entry.name)));
            }
        } else if (entry.isFile() && entry.name.endsWith(".js")) {
            files.push(path.join(directory, entry.name));
        }
    }
    return files;
};

for (const file of collectJavaScriptFiles(backendRoot)) {
    const result = spawnSync(process.execPath, ["--check", file], {
        cwd: backendRoot,
        encoding: "utf8"
    });
    if (result.status !== 0) {
        process.stderr.write(result.stderr || result.stdout || `Syntax check failed: ${file}\n`);
        process.exit(result.status || 1);
    }
}

console.log("Backend syntax checks passed");
