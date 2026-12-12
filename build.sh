#!/usr/bin/env bash
# Build và push image amd64.
# Tag mới = tag cao nhất giữa k8s-deployment.yaml và README, rồi:
# - cùng tháng: tăng số cuối (2026.10.10 -> 2026.10.11)
# - sang tháng khác: năm.tháng.1 (2026.5.48 vào tháng 10 -> 2026.10.1)
set -euo pipefail
cd "$(dirname "$0")"

REPO="registry.s2.technology/khaothi/khao-thi"

extract_tag() {
  grep -oE "${REPO}:[0-9]+\.[0-9]+\.[0-9]+" "$1" | head -n1 | cut -d: -f2
}

version_greater() {
  local ay am ab by bm bb
  IFS=. read -r ay am ab <<< "$1"
  IFS=. read -r by bm bb <<< "$2"
  if (( 10#$ay != 10#$by )); then (( 10#$ay > 10#$by )); return; fi
  if (( 10#$am != 10#$bm )); then (( 10#$am > 10#$bm )); return; fi
  (( 10#$ab > 10#$bb ))
}

k8s_tag="$(extract_tag k8s-deployment.yaml || true)"
readme_tag="$(extract_tag README.md || true)"

if [[ -z "${k8s_tag}" ]]; then
  echo "Không đọc được tag image trong k8s-deployment.yaml" >&2
  exit 1
fi

latest="${k8s_tag}"
if [[ -n "${readme_tag}" ]] && version_greater "${readme_tag}" "${latest}"; then
  latest="${readme_tag}"
fi

year="$(date +%Y)"
month="$((10#$(date +%m)))"
IFS=. read -r ly lm ln <<< "${latest}"

if (( year == 10#$ly && month == 10#$lm )); then
  next="${year}.${month}.$((10#$ln + 1))"
else
  next="${year}.${month}.1"
fi

echo "Tag deploy (k8s): ${k8s_tag}"
echo "Tag README:       ${readme_tag:-<không có>}"
echo "Tag gốc:          ${latest}"
echo "Tag sẽ build:     ${next}"
echo

# Giữ provenance để Harbor phục vụ được HEAD. Tắt provenance thì tag đẩy lên không pull được (412).
docker buildx build . --push --platform linux/amd64 --tag "${REPO}:${next}"

tmp="$(mktemp)"
for file in README.md k8s-deployment.yaml; do
  sed -E "s|${REPO}:[0-9]+\.[0-9]+\.[0-9]+|${REPO}:${next}|g" "$file" > "$tmp"
  mv "$tmp" "$file"
  tmp="$(mktemp)"
done
rm -f "$tmp"

echo
echo "Đã push ${REPO}:${next}"
echo "Đã cập nhật tag trong README.md và k8s-deployment.yaml"
