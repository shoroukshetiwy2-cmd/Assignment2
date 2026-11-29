const path = require('node:path');
const fs = require('node:fs');
const { EventEmitter } = require('node:events');
const os = require('node:os');
const { pipeline } = require('node:stream/promises');
const { createGzip } = require('node:zlib');

// 1
function logCurrentPath() {
  console.log({ File: __filename, Dir: __dirname });
}

// 2–9
const fileName = (filePath) => path.basename(filePath);
const buildPath = (parts) => path.format(parts);
const fileExtension = (filePath) => path.extname(filePath);
function parseNameAndExtension(filePath) {
  const { name, ext } = path.parse(filePath);
  return { Name: name, Ext: ext };
}
const isAbsolute = (filePath) => path.isAbsolute(filePath);
const joinSegments = (...segments) => path.join(...segments);
const resolvePath = (filePath) => path.resolve(filePath);
const joinTwoPaths = (first, second) => path.join(first, second);

// 10
async function deleteFile(filePath) {
  await fs.promises.unlink(filePath);
  console.log(`The ${path.basename(filePath)} is deleted.`);
}

// 11
function createFolder(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  console.log('Success');
}

// 12–13
const events = new EventEmitter();
events.on('start', () => console.log('Welcome event triggered!'));
events.on('login', (username) => console.log(`User logged in: ${username}`));
const start = () => events.emit('start');
const login = (username) => events.emit('login', username);

// 14
function readFileSync(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log('the file content =>', content);
  return content;
}

// 15–17
const writeFile = (filePath, content) => fs.promises.writeFile(filePath, content, 'utf8');
const directoryExists = (dirPath) =>
  fs.statSync(dirPath, { throwIfNoEntry: false })?.isDirectory() ?? false;
const systemInfo = () => ({ Platform: os.platform(), Arch: os.arch() });

// 18
async function logChunks(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8', highWaterMark: 16 });
  for await (const chunk of stream) console.log(chunk);
}

// 19
async function copyFile(source, destination) {
  await pipeline(fs.createReadStream(source), fs.createWriteStream(destination));
  console.log('File copied using streams');
}

// 20
function compressFile(source, destination) {
  return pipeline(fs.createReadStream(source), createGzip(), fs.createWriteStream(destination));
}

module.exports = {
  logCurrentPath, fileName, buildPath, fileExtension, parseNameAndExtension,
  isAbsolute, joinSegments, resolvePath, joinTwoPaths, deleteFile, createFolder,
  start, login, readFileSync, writeFile, directoryExists, systemInfo, logChunks,
  copyFile, compressFile,
};

async function demo() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'assignment2-'));
  const notes = path.join(folder, 'notes.txt');
  const asyncFile = path.join(folder, 'async.txt');
  try {
    logCurrentPath();
    console.log(fileName('/user/files/report.pdf'));
    console.log(buildPath({ dir: '/folder', name: 'app', ext: '.js' }));
    console.log(fileExtension('/docs/readme.md'));
    console.log(parseNameAndExtension('/home/app/main.js'));
    console.log(isAbsolute(path.resolve('file.txt')));
    console.log(joinSegments('src', 'components', 'App.js'));
    console.log(resolvePath('./index.js'));
    console.log(joinTwoPaths('/folder1', 'folder2/file.txt'));
    const disposable = path.join(folder, 'file.txt');
    fs.writeFileSync(disposable, '');
    await deleteFile(disposable);
    const subdirectory = path.join(folder, 'example');
    createFolder(subdirectory);
    start();
    login('Ahmed');
    fs.writeFileSync(notes, 'This is a note.');
    readFileSync(notes);
    await writeFile(asyncFile, 'Async save');
    console.log(directoryExists(subdirectory));
    console.log(systemInfo());
    const bigFile = path.join(folder, 'big.txt');
    await writeFile(bigFile, 'Readable streams deliver this text in chunks.');
    await logChunks(bigFile);
    await copyFile(notes, path.join(folder, 'dest.txt'));
    await compressFile(notes, path.join(folder, 'notes.txt.gz'));
    console.log('File compressed using a pipeline');
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

if (require.main === module) {
  demo().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
