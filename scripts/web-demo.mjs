#!/usr/bin/env node
/**
 * 설치 없이 주소만으로 열어 볼 수 있는 웹 데모를 만든다 (GitHub Pages 용).
 *
 *   npm run demo:build      dist-demo/ 에 만든다
 *   npm run demo:publish    만든 뒤 gh-pages 브랜치에 올린다. 올리면 주소를 아는 누구나 볼 수 있다
 *
 * 하는 일
 *   - 앱을 하위 경로(https://<계정>.github.io/<저장소>/)에서 돌아가게 웹으로 내보낸다
 *   - 휴대폰에서 '홈 화면에 추가'하면 앱처럼 전체 화면으로 뜨도록 매니페스트·아이콘·메타 태그를 넣는다
 *   - 화면 안쪽 주소로 바로 들어오거나 새로 고쳐도 앱이 뜨도록 404.html 을 둔다
 *   - 데모는 검색에 잡히지 않게 한다 (noindex)
 *
 * 옵션
 *   --base <경로>     올릴 하위 경로. 기본값 /usedcar_application. 도메인 바로 아래에 올리면 "" 를 준다
 *   --origin <주소>   공개 주소의 앞부분. 기본값 https://juhwanyoo.github.io (공유 미리보기 그림 주소에 쓴다)
 *   --message <글>    올릴 때 남길 커밋 메시지
 */

import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist-demo');
const BRANCH = 'gh-pages';
const TAGLINE = '중고차 시세·유지비 계산';

function option(name, fallback) {
  const at = process.argv.indexOf(name);
  return at === -1 ? fallback : (process.argv[at + 1] ?? '');
}

const publishAfterBuild = process.argv.includes('--publish');
const base = option('--base', '/usedcar_application').replace(/\/+$/, '');
const origin = option('--origin', 'https://juhwanyoo.github.io').replace(/\/+$/, '');
if (base && !base.startsWith('/')) throw new Error(`--base 는 / 로 시작해야 합니다: ${base}`);

const { expo } = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8'));
const iconBackground = expo.android.adaptiveIcon.backgroundColor;

function git(args, options = {}) {
  // stdio 를 화면에 그대로 내보낼 때는 돌려받는 출력이 없다
  return (execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', ...options }) ?? '').trim();
}

function attribute(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function exportWeb() {
  rmSync(OUT, { recursive: true, force: true });
  const env = { ...process.env };
  if (base) env.WEB_BASE_URL = base;
  execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', OUT], { cwd: ROOT, env, stdio: 'inherit' });
}

async function writeIcons() {
  const source = join(ROOT, 'assets', 'images', 'icon.png');
  const dir = join(OUT, 'icons');
  mkdirSync(dir, { recursive: true });
  await sharp(source).resize(192).png().toFile(join(dir, 'icon-192.png'));
  await sharp(source).resize(512).png().toFile(join(dir, 'icon-512.png'));
  await sharp(source).resize(180).png().toFile(join(dir, 'apple-touch-icon.png'));
  // 안드로이드는 아이콘을 원이나 둥근 네모로 잘라 쓴다. 그림이 잘리지 않게 80% 로 줄이고 둘레를 바탕색으로 채운다
  const inner = 410;
  const margin = (512 - inner) / 2;
  await sharp(source)
    .resize(inner)
    .extend({ top: margin, bottom: margin, left: margin, right: margin, background: iconBackground })
    .png()
    .toFile(join(dir, 'maskable-512.png'));
}

function writeManifest() {
  const manifest = {
    name: `${expo.name} - ${TAGLINE}`,
    short_name: expo.name,
    description: expo.web.description,
    lang: expo.web.lang,
    start_url: `${base}/`,
    scope: `${base}/`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: expo.web.themeColor,
    theme_color: expo.web.themeColor,
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${base}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${base}/icons/maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}

function patchHtml() {
  const path = join(OUT, 'index.html');
  const site = `${origin}${base}`;
  const head = [
    '<meta name="robots" content="noindex" />',
    `<link rel="manifest" href="${base}/manifest.json" />`,
    `<link rel="apple-touch-icon" href="${base}/icons/apple-touch-icon.png" />`,
    '<meta name="mobile-web-app-capable" content="yes" />',
    '<meta name="apple-mobile-web-app-capable" content="yes" />',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default" />',
    `<meta name="apple-mobile-web-app-title" content="${attribute(expo.name)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="ko_KR" />',
    `<meta property="og:title" content="${attribute(`${expo.name} | ${TAGLINE}`)}" />`,
    `<meta property="og:description" content="${attribute(expo.web.description)}" />`,
    `<meta property="og:url" content="${site}/" />`,
    `<meta property="og:image" content="${site}/icons/icon-512.png" />`,
  ];

  const html = readFileSync(path, 'utf8');
  if (!html.includes('</head>')) throw new Error('index.html 에서 </head> 를 찾지 못했습니다');
  writeFileSync(path, html.replace('</head>', `${head.map((line) => `  ${line}\n`).join('')}</head>`));

  // GitHub Pages 는 없는 주소에 404.html 을 내준다. 같은 앱을 띄워 그 주소의 화면을 보여준다
  copyFileSync(path, join(OUT, '404.html'));
  // 밑줄로 시작하는 폴더(_expo)와 node_modules 경로의 파일까지 그대로 내주게 한다
  writeFileSync(join(OUT, '.nojekyll'), '');
}

function measure(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const inner = measure(path);
      files += inner.files;
      bytes += inner.bytes;
    } else {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

/** 만든 폴더를 gh-pages 브랜치의 새 커밋으로 올린다. 작업 중인 브랜치와 파일은 건드리지 않는다 */
function publish() {
  const source = git(['rev-parse', '--short', 'HEAD']);
  const message = option('--message', `Deploy web demo from ${source}`);

  let parent = null;
  if (git(['ls-remote', '--heads', 'origin', BRANCH])) {
    git(['fetch', '--quiet', 'origin', BRANCH]);
    parent = git(['rev-parse', 'FETCH_HEAD']);
  }

  const scratch = mkdtempSync(join(tmpdir(), 'web-demo-'));
  try {
    const env = {
      ...process.env,
      GIT_DIR: git(['rev-parse', '--absolute-git-dir']),
      GIT_WORK_TREE: OUT,
      GIT_INDEX_FILE: join(scratch, 'index'),
    };
    // 내 컴퓨터의 전역 무시 목록(node_modules 등) 때문에 빠지는 파일이 없도록 --force 로 모두 담는다
    git(['add', '--all', '--force', '.'], { cwd: OUT, env });
    const tree = git(['write-tree'], { cwd: OUT, env });
    if (parent && git(['rev-parse', `${parent}^{tree}`]) === tree) {
      console.log('바뀐 내용이 없어 올리지 않았습니다.');
      return;
    }
    const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message]);
    git(['push', 'origin', `${commit}:refs/heads/${BRANCH}`], { stdio: 'inherit' });
    console.log(`${BRANCH} 브랜치에 올렸습니다 (${commit.slice(0, 7)}). 주소: ${origin}${base}/`);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

exportWeb();
await writeIcons();
writeManifest();
patchHtml();

const { files, bytes } = measure(OUT);
console.log(`웹 데모: 파일 ${files}개, ${(bytes / 1024 / 1024).toFixed(1)}MB → dist-demo/ (주소 ${origin}${base}/)`);

if (publishAfterBuild) publish();
