export interface ChartColors {
  primary: string;
  secondary: string;
  accent: string;
  muted: string;
  background: string;
  text: string;
  border: string;
}

export const getChartColors = (isDark: boolean): ChartColors => isDark
  ? {
      primary:    'hsl(186 80% 55%)',
      secondary:  'hsl(195 85% 45%)',
      accent:     'hsl(172 66% 50%)',
      muted:      'hsl(215 20% 65%)',
      background: 'hsl(222 47% 11%)',
      text:       'hsl(210 40% 98%)',
      border:     'hsl(217 33% 18%)',
    }
  : {
      primary:    'hsl(195 85% 45%)',
      secondary:  'hsl(186 80% 55%)',
      accent:     'hsl(172 66% 50%)',
      muted:      'hsl(215 16% 47%)',
      background: 'hsl(0 0% 100%)',
      text:       'hsl(222 47% 11%)',
      border:     'hsl(214 32% 91%)',
    };

export const buildChartOptions = (colors: ChartColors) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: colors.text, font: { size: 12 } } },
    tooltip: {
      backgroundColor: colors.background,
      titleColor: colors.text,
      bodyColor: colors.text,
      borderColor: colors.border,
      borderWidth: 1,
    },
  },
  scales: {
    x: { ticks: { color: colors.muted }, grid: { color: colors.border } },
    y: { ticks: { color: colors.muted }, grid: { color: colors.border } },
  },
});

type SortType = 'gender' | 'age' | 'marital' | 'education' | 'employment' | 'license' | 'default';

export const processChartData = (
  data: Record<string, number>,
  sortType?: SortType,
): Record<string, number> => {
  const filtered = Object.entries(data).reduce((acc, [key, value]) => {
    const cleanKey = key?.trim();
    if (cleanKey && cleanKey !== 'undefined' && cleanKey !== 'null' && cleanKey !== '' && value != null) {
      acc[cleanKey] = value;
    }
    return acc;
  }, {} as Record<string, number>);

  const findIndex = (val: string, order: string[]) => {
    const v = val.toLowerCase().trim();
    return order.findIndex(o => v.includes(o.toLowerCase()) || o.toLowerCase().includes(v));
  };

  const ORDER_MAP: Record<string, string[]> = {
    gender:     ['male', 'female', 'prefernot', 'other'],
    marital:    ['single', 'married', 'committed'],
    education:  ['elementary', 'secondary', 'diploma', 'bachelor', 'master', 'higher', 'phd'],
    employment: ['student', 'unemployed', 'yes', 'no'],
    license:    ['yes', 'no'],
  };

  const sortedKeys = Object.keys(filtered).sort((a, b) => {
    if (sortType && sortType !== 'default' && sortType !== 'age' && ORDER_MAP[sortType]) {
      const order = ORDER_MAP[sortType];
      const ai = findIndex(a, order);
      const bi = findIndex(b, order);
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
    }
    if (sortType === 'age') {
      const an = parseInt(a.match(/\d+/)?.[0] || '0');
      const bn = parseInt(b.match(/\d+/)?.[0] || '0');
      if (an !== bn) return an - bn;
    }
    return a.toLowerCase().localeCompare(b.toLowerCase());
  });

  return sortedKeys.reduce((acc, key) => { acc[key] = filtered[key]; return acc; }, {} as Record<string, number>);
};

export const generateDistinctColors = (count: number): string[] =>
  Array.from({ length: count }, (_, i) => {
    const hue = (i * (360 / count)) % 360;
    const saturation = 60 + (i % 3) * 15;
    const lightness  = 45 + (i % 4) * 10;
    return `hsl(${hue} ${saturation}% ${lightness}%)`;
  });

export const createPieData = (
  data: Record<string, number>,
  label: string,
  colors: ChartColors,
  useDistinct = false,
) => {
  const labels = Object.keys(data);
  const values = Object.values(data);
  const backgroundColor = useDistinct
    ? generateDistinctColors(labels.length)
    : [colors.primary, colors.secondary, colors.accent, 'hsl(160 60% 45%)', 'hsl(148 55% 40%)'].slice(0, labels.length);

  return {
    labels,
    datasets: [{ label, data: values, backgroundColor, borderColor: colors.border, borderWidth: 2 }],
  };
};

export const createBarData = (data: Record<string, number>, label: string, colors: ChartColors) => ({
  labels: Object.keys(data),
  datasets: [{
    label,
    data: Object.values(data),
    backgroundColor: colors.primary,
    borderColor: colors.secondary,
    borderWidth: 2,
  }],
});
