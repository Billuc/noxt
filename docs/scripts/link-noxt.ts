import fs from "node:fs";
import path from "node:path";

const docsDir = path.resolve(import.meta.dir, "..");
const linkPath = path.join(docsDir, "node_modules", "noxt");
const targetPath = path.resolve(docsDir, "..");

if (fs.existsSync(linkPath) && !fs.lstatSync(linkPath).isSymbolicLink()) {
  fs.rmSync(linkPath, { recursive: true, force: true });
}

if (!fs.existsSync(linkPath)) {
  fs.symlinkSync(targetPath, linkPath, "junction");
  console.log(`Linked noxt -> ${targetPath}`);
} else {
  console.log("noxt link already present");
}
