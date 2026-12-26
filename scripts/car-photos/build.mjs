#!/usr/bin/env node
/**
 * 차량 사진을 내려받아 앱에 넣을 파일로 만든다.
 *
 *   npm run car-photos                    picks.json 에 적힌 사진 가운데 바뀐 것만 처리
 *   npm run car-photos -- --only bmw-x7   키가 이 글자로 시작하는 사진만 새로 받는다(나머지는 그대로 둔다)
 *   npm run car-photos -- --force         모든 사진을 다시 받아 다시 만든다
 *   npm run car-photos -- --offline       내려받지 않고 credits.json 으로 generated.ts 만 다시 만든다
 *
 * 입력  scripts/car-photos/picks.json
 *         { "<사진 키>": { "file": "<위키미디어 공용 파일 이름>", "note": "<다른 모습일 때 설명>" } }
 *         사진 키는 "<차종 id>/<세대 id>" 이고, 그 세대의 첫 모습을 가리킨다. 부분변경으로 겉모습이 달라진
 *         세대는 "<차종 id>/<세대 id>@<연식>" 을 더 적는다. 그 연식부터는 이 사진이 나온다.
 *           "bmw-5/g30":      { "file": "…" }                        2017년식부터 (세대의 첫 모습)
 *           "bmw-5/g30@2021": { "file": "…", "launch": "2020-10" }   2021년식부터 (부분변경 뒤)
 *         launch 는 부분변경 모델이 국내에 나온 해와 달이고, 키의 연식은 여기서 나온다. 1~6월에 나왔으면
 *         그해 연식부터, 7~12월에 나왔으면 다음 해 연식부터다. 둘이 어긋나면 멈춘다. 일부러 다르게 둘 때는
 *         launchNote 에 까닭을 적는다. 국내 출시 시점을 확인하지 못한 곳에는 launch 를 적지 않는다.
 *         어느 한쪽 모습의 사진을 구하지 못했으면 file 대신 use 에 같은 세대의 다른 키를 적어 그 사진을
 *         빌려 쓴다. 이때는 무엇이 다른지 note 를 꼭 적는다(사진 아래에 함께 표시된다).
 *           "k9/kh@2014":     { "use": "k9/kh", "note": "부분변경 전 모습" }
 *       scripts/car-photos/plates.json    사진에서 흐리게 할 곳 (번호판은 find-plates.py 가 찾는다)
 *         { "<사진 키>": { "file": "<파일 이름>", "boxes": [[x, y, 폭, 높이], ...], "extra": [...], "people": [...] } }
 *         값은 사진 크기에 대한 비율이다. 검출기가 놓친 번호판은 extra 에, 배경에 찍힌 사람은 people 에 손으로 적는다
 * 출력  assets/cars/*.webp                 크기를 줄이고 번호판·행인을 흐리게 한 사진
 *       scripts/car-photos/credits.json    사진별 저작자·라이선스 기록
 *       src/data/photos/generated.ts       앱이 읽는 목록
 *
 * 사진은 위키미디어 공용(https://commons.wikimedia.org)에서 받는다. 상업적 이용과 수정이 허용되는
 * 라이선스(CC BY, CC BY-SA, CC0, 공개 도메인)가 아니면 받지 않고 멈춘다.
 *
 * 위키미디어는 자동화 도구가 연락처(웹 주소나 이메일)가 담긴 User-Agent 를 보내도록 요구한다. 연락처가
 * 없으면 요청이 거절(429)된다. 기본값은 이 저장소 주소이고, CAR_PHOTOS_USER_AGENT 환경 변수로 바꿀 수 있다.
 * 프록시 뒤에서는 NODE_USE_ENV_PROXY=1 을 붙여 실행한다.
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
const PLATES_PATH = join(HERE, 'plates.json');
const CREDITS_PATH = join(HERE, 'credits.json');
const CACHE_DIR = join(HERE, '.cache');
/** 어느 사진이 어느 캐시 파일인지 (find-plates.py 가 읽는다) */
const SOURCES_PATH = join(CACHE_DIR, 'sources.json');
const ASSET_DIR = join(ROOT, 'assets', 'cars');
const GENERATED_PATH = join(ROOT, 'src', 'data', 'photos', 'generated.ts');

const API = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT =
  process.env.CAR_PHOTOS_USER_AGENT || 'ChagapCarPhotosBot/1.0 (https://github.com/JuhwanYoo/usedcar_application)';

/** 위키미디어에 요청하는 미리보기 폭. 정해진 단계 값이어야 한다 */
const FETCH_WIDTH = 960;
/** 앱에 싣는 사진 폭 */
const OUTPUT_WIDTH = 640;
const WEBP_QUALITY = 62;
const AUTHOR_MAX_LENGTH = 80;
const BATCH_SIZE = 40;
const REQUEST_GAP_MS = 300;
const MAX_ATTEMPTS = 8;
const MAX_WAIT_MS = 60_000;
/** 번호판을 흐릴 때: 찾은 자리보다 넓히는 정도와 흐림 세기(자리 높이에 대한 비율) */
const PLATE_MARGIN_X = 0.12;
const PLATE_MARGIN_Y = 0.2;
const PLATE_BLUR_RATIO = 0.45;
const PLATE_MIN_BLUR = 3;
/**
 * 배경에 찍힌 사람을 흐릴 때의 세기(자리의 짧은 변에 대한 비율).
 * 번호판처럼 한 가지 색으로 뭉개면 네모가 도드라져서, 누구인지 알아볼 수 없을 만큼만 번지게 한다.
 */
const PERSON_BLUR_RATIO = 0.3;

/** 상업적 이용과 수정이 허용되는 라이선스 */
const ALLOWED_LICENSE = /^(CC0|Public domain|CC BY(-SA)? \d\.\d)/;

const args = process.argv.slice(2);
const offline = args.includes('--offline');
const force = args.includes('--force');
const onlyIndex = args.indexOf('--only');
const onlyPrefix = onlyIndex >= 0 ? args[onlyIndex + 1] : null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
}

/** 사진 키: '<차종 id>/<세대 id>' 또는 '<차종 id>/<세대 id>@<연식>' */
const KEY_PATTERN = /^([^/@]+)\/([^/@]+)(?:@(\d{4}))?$/;

/** 'bmw-x7/g07' → 'bmw_x7__g07', 'bmw-5/g30@2021' → 'bmw_5__g30__2021' (안드로이드 리소스 이름에 쓸 수 있는 글자만) */
function assetName(key) {
  const [, modelId, generationId, fromYear] = KEY_PATTERN.exec(key);
  const clean = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  return `${clean(modelId)}__${clean(generationId)}${fromYear ? `__${fromYear}` : ''}`;
}

/** 부분변경 모델이 국내에 나온 해와 달: '2020-10' */
const LAUNCH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** 그 달에 나온 모습이 처음 나오는 연식. 상반기에 나왔으면 그해, 하반기에 나왔으면 다음 해 (그해에 팔린 차가 많은 쪽) */
function yearFromLaunch(launch) {
  const [, year, month] = LAUNCH_PATTERN.exec(launch);
  return Number(month) <= 6 ? Number(year) : Number(year) + 1;
}

/** 같은 세대의 사진 키인지 (연식만 다른지) */
function sameGeneration(a, b) {
  return a.split('@')[0] === b.split('@')[0];
}

/** picks.json 의 모양을 확인한다. 잘못된 곳이 있으면 멈춘다 */
function checkPicks(picks) {
  const names = new Map();
  for (const [key, pick] of Object.entries(picks)) {
    if (!KEY_PATTERN.test(key)) throw new Error(`키 형식이 잘못됐어요: ${key}`);
    const name = assetName(key);
    if (names.has(name)) throw new Error(`파일 이름이 겹쳐요: ${key} 와 ${names.get(name)}`);
    names.set(name, key);
    if (Boolean(pick.file) === Boolean(pick.use)) throw new Error(`file 과 use 가운데 하나만 적어야 해요: ${key}`);
    if (pick.launch !== undefined) {
      const fromYear = KEY_PATTERN.exec(key)[3];
      if (!fromYear) throw new Error(`launch 는 연식이 붙은 키에만 적어요: ${key}`);
      if (!LAUNCH_PATTERN.test(pick.launch)) throw new Error(`launch 는 "2020-10" 처럼 해와 달로 적어요: ${key}`);
      const expected = yearFromLaunch(pick.launch);
      if (expected !== Number(fromYear) && !pick.launchNote) {
        throw new Error(
          `연식이 출시 시점과 맞지 않아요: ${key} (${pick.launch} 출시면 ${expected}년식부터). ` +
            '일부러 다르게 뒀다면 launchNote 에 까닭을 적어 주세요',
        );
      }
    } else if (pick.launchNote) {
      throw new Error(`launchNote 는 launch 와 함께 적어요: ${key}`);
    }
    if (!pick.use) continue;
    const target = picks[pick.use];
    if (!target?.file) throw new Error(`빌려 쓸 사진이 없어요: ${key} → ${pick.use}`);
    if (pick.use === key || !sameGeneration(key, pick.use)) {
      throw new Error(`같은 세대의 다른 사진만 빌려 쓸 수 있어요: ${key} → ${pick.use}`);
    }
    if (!pick.note) throw new Error(`빌려 쓰는 사진에는 무엇이 다른지 note 를 적어야 해요: ${key}`);
  }
}

/** 잠깐 기다렸다 다시 보낼 만한 응답인지 (요청이 몰렸거나 서버가 바쁠 때) */
function retryWaitMs(response, attempt) {
  if (response.status !== 429 && response.status < 500) return null;
  const retryAfter = Number(response.headers.get('retry-after'));
  const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** attempt;
  return Math.min(wait, MAX_WAIT_MS) + Math.random() * 1000;
}

async function request(url, init, attempt = 1) {
  const response = await fetch(url, { ...init, headers: { 'User-Agent': USER_AGENT, ...(init?.headers ?? {}) } });
  const wait = retryWaitMs(response, attempt);
  if (wait !== null && attempt < MAX_ATTEMPTS) {
    await response.arrayBuffer().catch(() => {});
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
  let data;
  for (let attempt = 1; ; attempt += 1) {
    const response = await request(API, { method: 'POST', body });
    data = await response.json();
    if (!data.error) break;
    // 서버가 바쁘다는 응답이면 조금 기다렸다 다시 묻는다
    if (!/maxlag|busy|ratelimited/.test(data.error.code ?? '') || attempt >= MAX_ATTEMPTS) {
      throw new Error(`위키미디어 API 오류: ${data.error.code} ${data.error.info ?? ''}`);
    }
    await sleep(5000 * attempt);
  }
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

/**
 * 이 사진에서 흐리게 할 곳. 사진 파일이 바뀌었으면 예전 위치는 쓰지 않는다.
 * 번호판은 find-plates.py 가 찾은 곳(boxes)과 손으로 더한 곳(extra)을 합친 것이고,
 * 사람은 손으로 적은 곳(people)이다. 번호판 확인을 아직 거치지 않은 사진이면 null 을 돌려준다.
 */
function blurAreas(plates, key, file) {
  const entry = plates[key];
  if (!entry || entry.file !== file) {
    return null;
  }
  return { plates: [...entry.boxes, ...(entry.extra ?? [])], people: entry.people ?? [] };
}

/** 지난번에 만든 사진(credits.json 의 기록)이 지금 흐리게 할 곳과 같은지 */
function sameAreas(done, areas) {
  return (
    JSON.stringify(done.plates ?? null) === JSON.stringify(areas?.plates ?? null) &&
    JSON.stringify(done.people ?? []) === JSON.stringify(areas?.people ?? [])
  );
}

/**
 * 크기를 줄이고, 번호판과 행인 자리를 알아볼 수 없게 흐린다.
 * areas 의 plates·people 은 사진 폭·높이에 대한 비율로 적은 [x, y, 폭, 높이] 목록이다.
 */
async function render(original, areas) {
  const { data, info } = await sharp(original)
    .rotate()
    .resize({ width: OUTPUT_WIDTH, withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = { width: info.width, height: info.height, channels: info.channels };

  const boxes = [
    ...(areas?.plates ?? []).map((box) => ({ box, person: false })),
    ...(areas?.people ?? []).map((box) => ({ box, person: true })),
  ];
  const overlays = [];
  for (const { box, person } of boxes) {
    const [x, y, w, h] = box;
    // 번호판 테두리까지 덮도록 조금 넉넉하게 잡는다
    const left = Math.max(0, Math.floor((x - w * PLATE_MARGIN_X) * raw.width));
    const top = Math.max(0, Math.floor((y - h * PLATE_MARGIN_Y) * raw.height));
    const right = Math.min(raw.width, Math.ceil((x + w * (1 + PLATE_MARGIN_X)) * raw.width));
    const bottom = Math.min(raw.height, Math.ceil((y + h * (1 + PLATE_MARGIN_Y)) * raw.height));
    const width = right - left;
    const height = bottom - top;
    if (width < 2 || height < 2) continue;
    const region = await sharp(data, { raw })
      .extract({ left, top, width, height })
      .blur(Math.max(PLATE_MIN_BLUR, person ? Math.min(width, height) * PERSON_BLUR_RATIO : height * PLATE_BLUR_RATIO))
      .raw()
      .toBuffer();
    overlays.push({ input: region, raw: { width, height, channels: raw.channels }, left, top });
  }

  return sharp(data, { raw })
    .composite(overlays)
    .webp({ quality: WEBP_QUALITY, effort: 5 })
    .toBuffer({ resolveWithObject: true });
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
      // 빌려 쓰는 항목은 사진과 출처를 원래 항목에서 가져오고, 설명만 제 것을 쓴다
      const photoKey = credits[key].use ?? key;
      const credit = credits[photoKey];
      const { note } = credits[key];
      lines.push(`  ${quote(key)}: {`);
      lines.push(`    source: require(${quote(`${assetFromGenerated}/${assetName(photoKey)}.webp`)}),`);
      lines.push(`    aspectRatio: ${(credit.width / credit.height).toFixed(3)},`);
      lines.push(`    author: ${quote(credit.author)},`);
      lines.push(`    license: ${quote(credit.license)},`);
      lines.push(`    licenseUrl: ${quote(credit.licenseUrl)},`);
      lines.push(`    sourceUrl: ${quote(credit.sourceUrl)},`);
      if (note) lines.push(`    note: ${quote(note)},`);
      lines.push('  },');
    }
    lines.push('};');
  }
  writeFileSync(GENERATED_PATH, `${lines.join('\n')}\n`);
}

async function main() {
  const picks = readJson(PICKS_PATH, {});
  const plates = readJson(PLATES_PATH, {});
  const credits = readJson(CREDITS_PATH, {});
  mkdirSync(ASSET_DIR, { recursive: true });
  mkdirSync(CACHE_DIR, { recursive: true });
  const sources = readJson(SOURCES_PATH, {});

  checkPicks(picks);
  /** 사진 파일을 따로 갖는 항목 (다른 항목의 사진을 빌려 쓰지 않는 것) */
  const ownKeys = Object.keys(picks).filter((key) => picks[key].file);

  // 목록에서 빠졌거나, 제 사진을 갖다가 빌려 쓰게 됐거나 그 반대가 된 항목은 기록을 지운다
  for (const key of Object.keys(credits)) {
    if (!picks[key] || Boolean(picks[key].use) !== Boolean(credits[key].use)) delete credits[key];
  }

  const todo = ownKeys.filter((key) => {
    if (offline) return false;
    if (onlyPrefix && !key.startsWith(onlyPrefix)) return false;
    if (force || onlyPrefix) return true;
    const done = credits[key];
    const upToDate =
      done &&
      done.file === picks[key].file &&
      existsSync(join(ASSET_DIR, `${assetName(key)}.webp`)) &&
      // 흐리게 할 곳이 새로 생겼거나 바뀌었으면 다시 만든다
      sameAreas(done, blurAreas(plates, key, picks[key].file));
    return !upToDate;
  });
  console.log(`사진 ${ownKeys.length}장 가운데 ${todo.length}장을 받습니다.`);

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
        sources[key] = { file: pick.file, cache: cacheName };
        const areas = blurAreas(plates, key, pick.file);
        const output = await render(original, areas);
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
          ...(areas ? { plates: areas.plates } : {}),
          ...(areas && areas.people.length > 0 ? { people: areas.people } : {}),
          ...(pick.note ? { note: pick.note } : {}),
        };
      } catch (error) {
        failures.push(`${key} (${pick.file}): ${error.message}`);
        delete credits[key];
      }
    }
    console.log(`  ${Math.min(start + BATCH_SIZE, todo.length)}/${todo.length}`);
  }

  // 다른 연식의 사진을 빌려 쓰는 항목은 사진을 만들지 않고, 어느 사진을 쓰는지만 적어 둔다
  for (const [key, pick] of Object.entries(picks)) {
    if (!pick.use) continue;
    if (credits[pick.use]) credits[key] = { use: pick.use };
    else delete credits[key];
  }

  // 설명(note)은 내려받지 않아도 바로 반영한다
  for (const key of Object.keys(credits)) {
    if (picks[key].note) credits[key].note = picks[key].note;
    else delete credits[key].note;
  }

  // 쓰지 않는 사진 파일을 지운다
  const wanted = new Set(
    Object.keys(credits)
      .filter((key) => !credits[key].use)
      .map((key) => `${assetName(key)}.webp`),
  );
  for (const file of readdirSync(ASSET_DIR)) {
    if (file.endsWith('.webp') && !wanted.has(file)) rmSync(join(ASSET_DIR, file));
  }

  const sorted = Object.fromEntries(Object.keys(credits).sort().map((key) => [key, credits[key]]));
  writeFileSync(CREDITS_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
  writeGenerated(sorted);
  for (const key of Object.keys(sources)) {
    if (!picks[key] || sources[key].file !== picks[key].file) delete sources[key];
  }
  writeFileSync(SOURCES_PATH, `${JSON.stringify(sources, null, 2)}\n`);

  const made = Object.keys(sorted).filter((key) => !sorted[key].use);
  const totalBytes = made.reduce((sum, key) => sum + (sorted[key].bytes ?? 0), 0);
  console.log(
    `사진 ${made.length}장, ${(totalBytes / 1024 / 1024).toFixed(1)}MB` +
      (made.length < Object.keys(sorted).length ? ` (빌려 쓰는 항목 ${Object.keys(sorted).length - made.length}개)` : ''),
  );

  const unchecked = made.filter((key) => !sorted[key].plates);
  if (unchecked.length > 0) {
    console.warn(`\n번호판 확인을 거치지 않은 사진 ${unchecked.length}장: ${unchecked.slice(0, 8).join(', ')}${unchecked.length > 8 ? ' …' : ''}`);
    console.warn('  python3 scripts/car-photos/find-plates.py 를 실행한 뒤 npm run car-photos 를 다시 실행하세요.');
  }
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
