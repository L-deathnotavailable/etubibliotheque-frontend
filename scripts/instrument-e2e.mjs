import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInstrumenter } from 'istanbul-lib-instrument';

const outputDirectory = path.resolve('dist/etudiant-frontend/browser');
const files = (await readdir(outputDirectory))
  .filter(file => /^main(?:-[A-Z0-9]+)?\.js$/.test(file));

if (files.length === 0) {
  throw new Error('Aucun bundle Angular principal à instrumenter. Lancez d’abord e2e:build.');
}

for (const file of files) {
  const bundlePath = path.join(outputDirectory, file);
  const sourceMapPath = `${bundlePath}.map`;
  const source = (await readFile(bundlePath, 'utf8'))
    .replace(/^\/\/# sourceMappingURL=.*$/gm, '');
  const sourceMap = JSON.parse(await readFile(sourceMapPath, 'utf8'));
  const instrumenter = createInstrumenter({
    compact: false,
    esModules: true,
    produceSourceMap: true
  });
  const instrumentedSource = instrumenter.instrumentSync(source, bundlePath, sourceMap);
  const instrumentedMap = instrumenter.lastSourceMap();
  const inlineMap = Buffer.from(JSON.stringify(instrumentedMap)).toString('base64');

  await writeFile(
    bundlePath,
    `${instrumentedSource}\n//# sourceMappingURL=data:application/json;base64,${inlineMap}\n`,
    'utf8'
  );
}
