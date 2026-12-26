#!/usr/bin/env python3
"""차량 사진에서 번호판 위치를 찾아 plates.json 에 적는다.

    python3 scripts/car-photos/find-plates.py              아직 확인하지 않은 사진만
    python3 scripts/car-photos/find-plates.py --redo       모든 사진을 다시
    python3 scripts/car-photos/find-plates.py --only bmw   키가 이 글자로 시작하는 사진만 다시

앱에 싣는 사진은 번호판을 알아볼 수 없게 흐리게 한다. 이 스크립트는 번호판이 어디 있는지만 찾고,
실제로 흐리게 하는 일은 build.mjs 가 한다. 그래서 순서는 이렇다.

    npm run car-photos                             사진을 받는다 (원본은 .cache 에 남는다)
    python3 scripts/car-photos/find-plates.py      번호판 위치를 plates.json 에 적는다
    npm run car-photos                             위치가 새로 생긴 사진만 다시 만든다

.cache 가 비어 있으면(저장소를 새로 받았을 때) 먼저 `npm run car-photos -- --force` 로 원본을 다시 받는다.

찾아내는 일은 공개 모델(open-image-models 의 YOLOv9 번호판 검출기)이 한다. 처음 실행할 때 모델 파일을
내려받는다. 값은 사진 폭·높이에 대한 비율로 적은 [x, y, 폭, 높이] 이고, 번호판이 없는 사진은 빈 목록으로 남긴다.

검출기가 놓친 번호판은 plates.json 의 그 사진 항목에 "extra": [[x, y, 폭, 높이]] 를 손으로 더한다.
배경에 찍힌 사람은 같은 모양으로 "people" 에 적는다(build.mjs 가 번호판보다 부드럽게 흐린다).
둘 다 이 스크립트가 지우지 않아서 --redo 로 다시 찾아도 남는다(사진 파일이 바뀌면 함께 사라진다).

picks.json 에서 다른 항목의 사진을 빌려 쓰는 항목("use")은 제 사진이 없으므로 건너뛴다.

준비:  pip install open-image-models onnxruntime opencv-python-headless
"""

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PICKS_PATH = HERE / "picks.json"
PLATES_PATH = HERE / "plates.json"
CACHE_DIR = HERE / ".cache"
SOURCES_PATH = CACHE_DIR / "sources.json"

MODEL = "yolo-v9-s-608-license-plate-end2end"
# 번호판을 놓치는 것보다 번호판 아닌 곳을 조금 더 흐리는 편이 낫다
MIN_CONFIDENCE = 0.2
# 이보다 낮으면 사람이 한 번 보도록 따로 알려준다
REVIEW_CONFIDENCE = 0.5


def read_json(path, fallback):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else fallback


def main():
    parser = argparse.ArgumentParser(description="차량 사진에서 번호판 위치를 찾는다")
    parser.add_argument("--redo", action="store_true", help="이미 확인한 사진도 다시 본다")
    parser.add_argument("--only", metavar="PREFIX", help="키가 이 글자로 시작하는 사진만 다시 본다")
    args = parser.parse_args()

    try:
        import cv2
        from open_image_models import create_detector
    except ImportError:
        sys.exit("먼저 설치하세요: pip install open-image-models onnxruntime opencv-python-headless")

    # 제 사진을 갖는 항목만 본다 (다른 항목의 사진을 빌려 쓰는 것은 뺀다)
    picks = {key: pick for key, pick in read_json(PICKS_PATH, {}).items() if pick.get("file")}
    plates = read_json(PLATES_PATH, {})
    sources = read_json(SOURCES_PATH, {})

    # 목록에서 빠졌거나 사진이 바뀐 항목은 지운다
    for key in list(plates):
        if key not in picks or plates[key].get("file") != picks[key]["file"]:
            del plates[key]

    todo = []
    for key, pick in picks.items():
        if args.only and not key.startswith(args.only):
            continue
        if key in plates and not (args.redo or args.only):
            continue
        todo.append(key)

    detector = create_detector(MODEL, conf_thresh=MIN_CONFIDENCE) if todo else None
    missing = []
    review = []
    found = 0
    for key in todo:
        source = sources.get(key)
        path = CACHE_DIR / source["cache"] if source and source.get("file") == picks[key]["file"] else None
        image = cv2.imread(str(path)) if path and path.exists() else None
        if image is None:
            missing.append(key)
            continue
        height, width = image.shape[:2]
        boxes = []
        for result in detector.predict(image):
            box = result.bounding_box
            boxes.append(
                [
                    round(box.x1 / width, 4),
                    round(box.y1 / height, 4),
                    round((box.x2 - box.x1) / width, 4),
                    round((box.y2 - box.y1) / height, 4),
                ]
            )
            if result.confidence < REVIEW_CONFIDENCE:
                review.append(f"{key} ({result.confidence:.2f})")
        boxes.sort()
        entry = {"file": picks[key]["file"], "boxes": boxes}
        # 손으로 더한 위치는 다시 찾아도 남긴다 (사진이 바뀐 항목은 위에서 이미 지웠다)
        for name in ("extra", "people"):
            if plates.get(key, {}).get(name):
                entry[name] = plates[key][name]
        plates[key] = entry
        found += len(boxes)

    lines = [f"  {json.dumps(key)}: {json.dumps(plates[key], ensure_ascii=False)}" for key in sorted(plates)]
    PLATES_PATH.write_text("{\n" + ",\n".join(lines) + "\n}\n" if lines else "{}\n", encoding="utf-8")

    with_plates = sum(1 for entry in plates.values() if entry["boxes"] or entry.get("extra"))
    print(f"이번에 본 사진 {len(todo) - len(missing)}장에서 번호판 {found}개를 찾았어요.")
    print(f"확인을 마친 사진 {len(plates)}장 (번호판이 있는 사진 {with_plates}장), 전체 {len(picks)}장")
    if review:
        print(f"\n확신이 낮은 곳 {len(review)}개 — 결과 사진을 한 번 살펴보세요:")
        for item in review:
            print(f"  {item}")
    if missing:
        print(f"\n원본이 없어 보지 못한 사진 {len(missing)}장: {', '.join(missing[:8])}{' …' if len(missing) > 8 else ''}")
        print("  npm run car-photos 로 사진을 먼저 받은 뒤 다시 실행하세요.")
        print("  (이미 만든 사진인데 .cache 가 비어 있다면 npm run car-photos -- --force)")
        sys.exit(1)


if __name__ == "__main__":
    main()
