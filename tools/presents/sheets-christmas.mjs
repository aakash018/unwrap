// Turns the Christmas renders (bake-christmas.sh) into the pictures the gift
// box and the cracker use, in public/presents.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const sharp = createRequire(path.join(process.env.PROJECT ?? process.cwd(), 'package.json'))('sharp');
const [from, to] = process.argv.slice(2);
fs.mkdirSync(to, { recursive: true });
const save = (name, out, width, height) =>
  sharp(fs.readFileSync(path.join(from, `${name}.raw`)), { raw: { width, height, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 92, effort: 6 })
    .toFile(path.join(to, `${out}.webp`));
await save('globe', 'snow-globe', 400, 450);
await save('cracker0', 'cracker', 800, 400);
await save('cracker1', 'cracker-left', 800, 400);
await save('cracker2', 'cracker-right', 800, 400);
await save('crown', 'cracker-crown', 300, 220);
