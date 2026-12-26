#!/usr/bin/env node
/**
 * 차량 사진을 내려받아 앱에 넣을 파일로 만든다.
 *
 *   npm run car-photos                    picks.json 에 적힌 사진을 모두 처리
 *   npm run car-photos -- --only bmw-x7   키가 이 글자로 시작하는 사진만 새로 받는다(나머지는 그대로 둔다)
 *   npm run car-photos -- --offline       내려받지 않고 credits.json 으로 generated.ts 만 다시 만든다
 *
 * 입력  scripts/car-photos/picks.json
 *         { "<차종 id>/<세대 id>": { "file": "<위키미디어 공용 파일 이름>", "note": "<다른 모습일 때 설명>" } }
 * 출력  assets/cars/*.webp                 크기를 줄인 사진
 *       scripts/car-photos/credits.json    사진별 저작자·라이선스 기록
 *       src/data/photos/generated.ts       앱이 읽는 목록
 *
 * 사진은 위키미디어 공용(https://commons.wikimedia.org)에서 받는다. 상업적 이용과 수정이 허용되는
 * 라이선스(CC BY, CC BY-SA, CC0, 공개 도메인)가 아니면 받지 않고 멈춘다.
 *
 * 위키미디어는 자동화 도구가 연락처가 담긴 User-Agent 를 쓰기를 권한다. 필요하면
 * CAR_PHOTOS_USER_AGENT 환경 변수로 바꿀 수 있다. 프록시 뒤에서는 NODE_USE_ENV_PROXY=1 을 붙여 실행한다.
 */

import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const PICKS_PATH = join(HERE, 'picks.json');
const CREDITS_PATH = join(HERE, 'credits.json');
const CACHE_DIR = join(HERE, '.cache');
const ASSET_DIR = join(ROOT, 'assets', 'cars');
const GENERATED_PATH = join(ROOT, 'src', 'data', 'photos', 'generated.ts');

const API = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = process.env.CAR_PHOTOS_USER_AGENT || 'car-photo-builder/1.0 (asset build script)';

/** 위키미디어에 요청하는 미리보기 폭. 정해진 단계 값이어야 한다 */
const FETCH_WIDTH = 960;
/** 앱에 싣는 사진 폭 */
const OUTPUT_WIDTH = 640;
const WEBP_QUALITY = 62;
const AUTHOR_MAX_LENGTH = 80;
const BATCH_SIZE = 40;
const REQUEST_GAP_MS = 150;

/** 상업적 이용과 수정이 허용되는 라이선스 */
const ALLOWED_LICENSE = /^(CC0|Public domain|CC BY(-SA)? \d\.\d)/;

const args = process.argv.slice(2);
const offline = args.includes('--offline');
const onlyIndex = args.indexOf('--only');
const onlyPrefix = onlyIndex >= 0 ? args[onlyIndex + 1] : null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
}

/** 'bmw-x7/g07' → 'bmw_x7__g07' (안드로이드 리소스 이름에 쓸 수 있는 글자만) */
function assetName(key) {
  const [modelId, generationId] = key.split('/');
  const clean = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  return `${clean(modelId)}__${clean(generationId)}`;
}

async function request(url, init, attempt = 1) {
  const response = await fetch(url, { ...init, headers: { 'User-Agent': USER_AGENT, ...(init?.headers ?? {}) } });
  if ((response.status === 429 || response.status >= 500) && attempt < 5) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2000 * 2 ** attempt;
    console.warn(`  ${response.status} — ${Math.round(wait / 1000)}초 뒤 다시 시도`);
    await sleep(wait);
    return request(url, init, attempt + 1);
  }
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  return response;
}

function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match);
}

/** 위키 문서의 HTML 조각을 한 줄 글자로 */
function htmlToText(html) {
  return decodeEntities(String(html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanAuthor(artistHtml, uploader) {
  let author = htmlToText(artistHtml)
    // 서명 뒤에 붙는 '(talk)' 같은 꼬리를 뗀다
    .replace(/\s*\((talk|토론)\)\s*$/i, '')
    .replace(/^(photo(graph)? by|by|author:)\s+/i, '');
  if (!author || /^unknown( author)?$/i.test(author)) author = uploader ?? '';
  if (author.length > AUTHOR_MAX_LENGTH) author = `${author.slice(0, AUTHOR_MAX_LENGTH - 1).trimEnd()}…`;
  return author;
}

function normalizeLicense(shortName) {
  const name = String(shortName ?? '').trim();
  if (/^cc0/i.test(name)) return 'CC0';
  if (/^(public domain|pd)\b/i.test(name)) return 'Public domain';
  // 'CC BY-SA 3.0 de' 같은 지역판은 그대로 둔다
  return name.replace(/^cc[ -]by/i, 'CC BY');
}

function normalizeUrl(url) {
  const text = String(url ?? '').trim();
  if (!text) return '';
  return text.replace(/^\/\//, 'https://').replace(/^http:\/\//, 'https://');
}

/** 사진 여러 장의 정보를 한 번에 물어본다 */
async function fetchInfo(titles) {
  const body = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|user|extmetadata',
    iiurlwidth: String(FETCH_WIDTH),
    iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|AttributionRequired|Copyrighted',
    titles: titles.map((title) => `File:${title}`).join('|'),
  });
  const response = await request(API, { method: 'POST', body });
  const data = await response.json();
  // 밑줄·대소문자가 정리된 이름으로 돌아오므로, 물어본 이름과 다시 맞춘다
  const renamed = new Map();
  for (const item of data.query?.normalized ?? []) renamed.set(item.from, item.to);
  const pages = new Map();
  for (const page of data.query?.pages ?? []) pages.set(page.title, page);
  const result = new Map();
  for (const title of titles) {
    const asked = `File:${title}`;
    result.set(title, pages.get(renamed.get(asked) ?? asked) ?? null);
  }
  return result;
}

async function download(url, cachePath) {
  if (existsSync(cachePath)) return readFileSync(cachePath);
  const response = await request(url);
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(cachePath, buffer);
  await sleep(REQUEST_GAP_MS);
  return buffer;
}

function quote(text) {
  return `'${String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function writeGenerated(credits) {
  const keys = Object.keys(credits).sort();
  const lines = [
    '// 이 파일은 scripts/car-photos/build.mjs 가 만듭니다. 직접 고치지 마세요.',
    '// 사진을 바꾸려면 scripts/car-photos/picks.json 을 고친 뒤 `npm run car-photos` 를 실행합니다.',
    '',
    "import type { CarPhotoInfo } from './types';",
    '',
  ];
  if (keys.length === 0) {
    lines.push('export const CAR_PHOTOS: Record<string, CarPhotoInfo> = {};');
  } else {
    lines.push('export const CAR_PHOTOS: Record<string, CarPhotoInfo> = {');
    const assetFromGenerated = relative(dirname(GENERATED_PATH), ASSET_DIR).split('\\').join('/');
    for (const key of keys) {
      const credit = credits[key];
      lines.push(`  ${quote(key)}: {`);
      lines.push(`    source: require(${quote(`${assetFromGenerated}/${assetName(key)}.webp`)}),`);
      lines.push(`    aspectRatio: ${(credit.width / credit.height).toFixed(3)},`);
      lines.push(`    author: ${quote(credit.author)},`);
      lines.push(`    license: ${quote(credit.license)},`);
      lines.push(`    licenseUrl: ${quote(credit.licenseUrl)},`);
      lines.push(`    sourceUrl: ${quote(credit.sourceUrl)},`);
      if (credit.note) lines.push(`    note: ${quote(credit.note)},`);
      lines.push('  },');
    }
    lines.push('};');
  }
  writeFileSync(GENERATED_PATH, `${lines.join('\n')}\n`);
}

async function main() {
  const picks = readJson(PICKS_PATH, {});
  const credits = readJson(CREDITS_PATH, {});
  mkdirSync(ASSET_DIR, { recursive: true });
  mkdirSync(CACHE_DIR, { recursive: true });

  const names = new Map();
  for (const key of Object.keys(picks)) {
    if (!/^[^/]+\/[^/]+$/.test(key)) throw new Error(`키 형식이 잘못됐어요: ${key}`);
    const name = assetName(key);
    if (names.has(name)) throw new Error(`파일 이름이 겹쳐요: ${key} 와 ${names.get(name)}`);
    names.set(name, key);
  }

  // 목록에서 빠진 사진은 기록과 파일을 지운다
  for (const key of Object.keys(credits)) {
    if (!picks[key]) delete credits[key];
  }

  const todo = Object.keys(picks).filter((key) => {
    if (offline) return false;
    if (onlyPrefix && !key.startsWith(onlyPrefix)) return false;
    const done = credits[key];
    const upToDate = done && done.file === picks[key].file && existsSync(join(ASSET_DIR, `${assetName(key)}.webp`));
    return onlyPrefix ? true : !upToDate;
  });
  console.log(`사진 ${Object.keys(picks).length}장 가운데 ${todo.length}장을 받습니다.`);

  const failures = [];
  for (let start = 0; start < todo.length; start += BATCH_SIZE) {
    const batch = todo.slice(start, start + BATCH_SIZE);
    const info = await fetchInfo([...new Set(batch.map((key) => picks[key].file))]);
    await sleep(REQUEST_GAP_MS);

    for (const key of batch) {
      const pick = picks[key];
      try {
        const page = info.get(pick.file);
        const image = page?.imageinfo?.[0];
        if (!page || page.missing || !image) throw new Error('위키미디어 공용에 없는 파일');

        const meta = image.extmetadata ?? {};
        const license = normalizeLicense(meta.LicenseShortName?.value);
        if (!ALLOWED_LICENSE.test(license) || /\b(NC|ND)\b/.test(license)) {
          throw new Error(`쓸 수 없는 라이선스: ${license || '(표시 없음)'}`);
        }
        const author = cleanAuthor(meta.Artist?.value, image.user);
        if (/^CC BY/.test(license) && !author) throw new Error('저작자 표시가 없음');
        const licenseUrl = normalizeUrl(meta.LicenseUrl?.value);
        if (/^CC BY/.test(license) && !licenseUrl) throw new Error('라이선스 주소가 없음');

        const sourceUrl = image.thumburl ?? image.url;
        const cacheName = `${createHash('sha1').update(sourceUrl).digest('hex')}.img`;
        const original = await download(sourceUrl, join(CACHE_DIR, cacheName));
        const output = await sharp(original)
          .rotate()
          .resize({ width: OUTPUT_WIDTH, withoutEnlargement: true })
          .webp({ quality: WEBP_QUALITY, effort: 5 })
          .toBuffer({ resolveWithObject: true });
        writeFileSync(join(ASSET_DIR, `${assetName(key)}.webp`), output.data);

        credits[key] = {
          file: pick.file,
          author,
          license,
          licenseUrl,
          sourceUrl: normalizeUrl(image.descriptionurl),
          width: output.info.width,
          height: output.info.height,
          bytes: output.data.length,
          ...(pick.note ? { note: pick.note } : {}),
        };
      } catch (error) {
        failures.push(`${key} (${pick.file}): ${error.message}`);
        delete credits[key];
      }
    }
    console.log(`  ${Math.min(start + BATCH_SIZE, todo.length)}/${todo.length}`);
  }

  // 설명(note)은 내려받지 않아도 바로 반영한다
  for (const key of Object.keys(credits)) {
    if (picks[key].note) credits[key].note = picks[key].note;
    else delete credits[key].note;
  }

  // 쓰지 않는 사진 파일을 지운다
  const wanted = new Set(Object.keys(credits).map((key) => `${assetName(key)}.webp`));
  for (const file of readdirSync(ASSET_DIR)) {
    if (file.endsWith('.webp') && !wanted.has(file)) rmSync(join(ASSET_DIR, file));
  }

  const sorted = Object.fromEntries(Object.keys(credits).sort().map((key) => [key, credits[key]]));
  writeFileSync(CREDITS_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
  writeGenerated(sorted);

  const totalBytes = Object.values(sorted).reduce((sum, credit) => sum + (credit.bytes ?? 0), 0);
  console.log(`사진 ${Object.keys(sorted).length}장, ${(totalBytes / 1024 / 1024).toFixed(1)}MB`);
  if (failures.length > 0) {
    console.error(`\n받지 못한 사진 ${failures.length}장:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
