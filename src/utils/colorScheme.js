import * as d3 from 'd3';

export const bivariateColorScheme = [
  ['#e8e8e8', '#e4acac', '#c85a5a'],
  ['#b8d6be', '#ad9ea5', '#985356'],
  ['#73ae80', '#9972af', '#6c2167']
];

export function computeBivariateThresholds(data, eduAccessor = d => d.education, incAccessor = d => d.income) {
  const eduVals = data.map(eduAccessor).filter(v => v != null && !Number.isNaN(v)).sort(d3.ascending);
  const incVals = data.map(incAccessor).filter(v => v != null && !Number.isNaN(v)).sort(d3.ascending);

  if (!eduVals.length || !incVals.length) return { education: [0, 0], income: [0, 0] };

  const eduQ1 = d3.quantile(eduVals, 1 / 3);
  const eduQ2 = d3.quantile(eduVals, 2 / 3);
  const incQ1 = d3.quantile(incVals, 1 / 3);
  const incQ2 = d3.quantile(incVals, 2 / 3);

  return {
    education: [eduQ1, eduQ2],
    income: [incQ1, incQ2]
  };
}

function getBinIndex(value, [t1, t2]) {
  if (value == null || Number.isNaN(value)) return -1;
  if (value <= t1) return 0;
  if (value <= t2) return 1;
  return 2;
}

export function getBivariateColor(educationValue, incomeValue, thresholds) {
  if (!thresholds || !thresholds.education || !thresholds.income) return '#cccccc';
  const row = getBinIndex(educationValue, thresholds.education);
  const col = getBinIndex(incomeValue, thresholds.income);
  if (row < 0 || col < 0) return '#cccccc';
  return bivariateColorScheme[row][col];
}

export function getRandomBivariateColor() {
  const r = Math.floor(Math.random() * 3);
  const c = Math.floor(Math.random() * 3);
  return bivariateColorScheme[r][c];
}