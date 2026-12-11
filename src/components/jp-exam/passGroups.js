export function sectionMax(section) {
  const raw = section?.max_score != null && section.max_score !== ''
    ? section.max_score
    : section?.question_score;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function groupPassScore(group) {
  const raw = group?.pass_score != null && group.pass_score !== '' ? group.pass_score : group?.min_score;
  if (raw == null || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export function initialPassGroups(stored) {
  if (!Array.isArray(stored)) return [];
  return stored.map((group) => ({
    section_ids: [...new Set((group.section_ids || []).map((id) => Number(id)).filter(Boolean))],
    pass_score: groupPassScore(group),
  }));
}

export function passGroupError(group, sections) {
  const ids = [...new Set((group?.section_ids || []).map((id) => Number(id)).filter(Boolean))];
  const score = groupPassScore(group);
  if (ids.length < 2) return 'Hãy chọn ít nhất hai phần để cộng điểm.';
  if (score == null) return 'Hãy nhập điểm đậu.';
  const points = ids.map((id) => sectionMax((sections || []).find((section) => Number(section.id) === id)));
  if (points.length && points.every((point) => point != null)) {
    const max = points.reduce((sum, point) => sum + point, 0);
    if (score > max) return `Điểm đậu không được lớn hơn tổng điểm các phần (${max}).`;
  }
  return '';
}

export function preparePassGroups(groups, sections) {
  const complete = [];
  const errors = [];
  for (const group of groups || []) {
    const hasSections = (group.section_ids || []).length > 0;
    const hasScore = groupPassScore(group) != null;
    if (!hasSections && !hasScore) continue;
    const error = passGroupError(group, sections);
    if (error) errors.push(error);
    else {
      complete.push({
        section_ids: [...new Set(group.section_ids.map((id) => Number(id)).filter(Boolean))],
        pass_score: groupPassScore(group),
      });
    }
  }
  return { groups: complete, errors };
}

const roundScore = (value) => Math.round(Number(value) * 100) / 100;

export function judgeExamResult({ total, passScore, sections, passGroups, failGroups }) {
  const rows = (sections || []).map((section) => {
    const earned = section?.earned == null || section.earned === '' ? null : Number(section.earned);
    return {
      id: Number(section.id),
      name: section.name || '',
      pass_score: section.pass_score == null || section.pass_score === '' ? null : Number(section.pass_score),
      earned: Number.isFinite(earned) ? roundScore(earned) : null,
    };
  });
  const scored = rows.filter((section) => section.earned != null);
  const totalScore = total == null || total === '' ? null : Number(total);
  const hasTotal = Number.isFinite(totalScore);
  if (!scored.length && !hasTotal) {
    return { judged: false, passed: null, fails: [] };
  }
  const fails = [];
  let hasRule = false;
  const passLine = passScore == null || passScore === '' ? null : Number(passScore);
  if (passLine != null && hasTotal) {
    hasRule = true;
    if (totalScore < passLine) {
      fails.push({ kind: 'total', label: 'Điểm đậu toàn bài', earned: roundScore(totalScore), min: passLine });
    }
  }
  const earnedById = new Map(scored.map((section) => [section.id, section.earned]));
  for (const section of scored) {
    if (section.pass_score == null || !Number.isFinite(section.pass_score)) continue;
    hasRule = true;
    if (section.earned < section.pass_score) {
      fails.push({ kind: 'section', label: `Điểm đậu phần ${section.name}`, earned: section.earned, min: section.pass_score });
    }
  }
  for (const group of passGroups || failGroups || []) {
    const ids = [...new Set((group.section_ids || []).map((id) => Number(id)).filter(Boolean))];
    const min = groupPassScore(group);
    if (ids.length < 2 || min == null) continue;
    if (ids.some((id) => !earnedById.has(id))) continue;
    hasRule = true;
    const earned = roundScore(ids.reduce((sum, id) => sum + earnedById.get(id), 0));
    if (earned < min) {
      const names = ids.map((id) => rows.find((section) => section.id === id)?.name).filter(Boolean).join(' + ');
      fails.push({ kind: 'group', label: `Điểm đậu cộng dồn ${names || 'nhóm phần'}`, earned, min });
    }
  }
  if (!hasRule) return { judged: false, passed: null, fails: [] };
  return { judged: true, passed: fails.length === 0, fails };
}

