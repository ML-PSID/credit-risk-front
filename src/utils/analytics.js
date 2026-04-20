import { LABELS } from '../data/creditRiskData'

const PAY_STATUS_FIELDS = ['PAY_0', 'PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6']
const BILL_FIELDS = ['BILL_AMT1', 'BILL_AMT2', 'BILL_AMT3', 'BILL_AMT4', 'BILL_AMT5', 'BILL_AMT6']
const PAY_FIELDS = ['PAY_AMT1', 'PAY_AMT2', 'PAY_AMT3', 'PAY_AMT4', 'PAY_AMT5', 'PAY_AMT6']

export const FILTER_DEFAULT = {
  ageMin: 21,
  ageMax: 74,
  sex: [1, 2],
  education: [1, 2, 3, 4],
  marriage: [1, 2, 3],
  defaultState: 'all',
}

function round(value, digits = 2) {
  const p = 10 ** digits
  return Math.round(value * p) / p
}

function median(values) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}

function safeRate(part, total) {
  if (total === 0) return 0
  return part / total
}

export function filterDataset(dataset, filters) {
  return dataset.filter((row) => {
    if (row.AGE < filters.ageMin || row.AGE > filters.ageMax) return false
    if (!filters.sex.includes(row.SEX)) return false
    if (!filters.education.includes(row.EDUCATION)) return false
    if (!filters.marriage.includes(row.MARRIAGE)) return false
    if (filters.defaultState === 'default' && row.defaultPaymentNextMonth !== 1) return false
    if (filters.defaultState === 'non-default' && row.defaultPaymentNextMonth !== 0) return false
    return true
  })
}

function buildHistogram(values, step, min, max) {
  const bins = []
  for (let start = min; start <= max; start += step) {
    bins.push({
      bin: `${start}-${start + step - 1}`,
      low: start,
      high: start + step,
      default: 0,
      nonDefault: 0,
    })
  }

  values.forEach((value) => {
    const idx = Math.min(bins.length - 1, Math.max(0, Math.floor((value.value - min) / step)))
    if (value.defaultPaymentNextMonth === 1) bins[idx].default += 1
    else bins[idx].nonDefault += 1
  })

  return bins
}

function defaultRateByDimension(rows, key, labelsMap) {
  const accumulator = new Map()
  rows.forEach((row) => {
    const val = row[key]
    const current = accumulator.get(val) || { total: 0, defaults: 0 }
    current.total += 1
    if (row.defaultPaymentNextMonth === 1) current.defaults += 1
    accumulator.set(val, current)
  })

  return Array.from(accumulator.entries())
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([val, stats]) => ({
      label: labelsMap[val],
      rate: round(safeRate(stats.defaults, stats.total) * 100, 1),
      total: stats.total,
    }))
}

function monthlyFinance(rows) {
  const defaults = PAY_STATUS_FIELDS.map((_, idx) => ({
    month: LABELS.payMonths[idx],
    bill: 0,
    paid: 0,
    count: 0,
  }))
  const nonDefaults = PAY_STATUS_FIELDS.map((_, idx) => ({
    month: LABELS.payMonths[idx],
    bill: 0,
    paid: 0,
    count: 0,
  }))

  rows.forEach((row) => {
    const target = row.defaultPaymentNextMonth === 1 ? defaults : nonDefaults
    for (let i = 0; i < BILL_FIELDS.length; i += 1) {
      target[i].bill += row[BILL_FIELDS[i]]
      target[i].paid += row[PAY_FIELDS[i]]
      target[i].count += 1
    }
  })

  return defaults.map((entry, idx) => {
    const pair = nonDefaults[idx]
    return {
      month: entry.month,
      billDefault: round(entry.bill / Math.max(entry.count, 1), 0),
      paidDefault: round(entry.paid / Math.max(entry.count, 1), 0),
      billNonDefault: round(pair.bill / Math.max(pair.count, 1), 0),
      paidNonDefault: round(pair.paid / Math.max(pair.count, 1), 0),
    }
  })
}

function buildPayHeatmap(rows) {
  const statuses = [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  const groups = ['default', 'nonDefault']
  const map = new Map()

  LABELS.payMonths.forEach((month) => {
    groups.forEach((group) => {
      statuses.forEach((status) => {
        map.set(`${month}-${group}-${status}`, 0)
      })
    })
  })

  rows.forEach((row) => {
    PAY_STATUS_FIELDS.forEach((field, idx) => {
      const month = LABELS.payMonths[idx]
      const group = row.defaultPaymentNextMonth === 1 ? 'default' : 'nonDefault'
      const key = `${month}-${group}-${row[field]}`
      map.set(key, (map.get(key) || 0) + 1)
    })
  })

  const cells = []
  let maxValue = 0
  LABELS.payMonths.forEach((month) => {
    groups.forEach((group) => {
      statuses.forEach((status) => {
        const value = map.get(`${month}-${group}-${status}`) || 0
        maxValue = Math.max(maxValue, value)
        cells.push({ month, group, status, value })
      })
    })
  })

  return { cells, maxValue }
}

function computePearson(rows, keyA, keyB) {
  const n = rows.length
  if (n < 2) return 0

  let sumA = 0
  let sumB = 0
  let sumAB = 0
  let sumA2 = 0
  let sumB2 = 0

  rows.forEach((row) => {
    const a = row[keyA]
    const b = row[keyB]
    sumA += a
    sumB += b
    sumAB += a * b
    sumA2 += a * a
    sumB2 += b * b
  })

  const numerator = n * sumAB - sumA * sumB
  const denominator = Math.sqrt((n * sumA2 - sumA ** 2) * (n * sumB2 - sumB ** 2))
  if (!Number.isFinite(denominator) || denominator === 0) return 0
  return numerator / denominator
}

function correlationMatrix(rows) {
  const dimensions = [
    { key: 'defaultPaymentNextMonth', label: 'Default' },
    { key: 'LIMIT_BAL', label: 'Limit' },
    { key: 'AGE', label: 'Age' },
    { key: 'PAY_0', label: 'PAY_0' },
    { key: 'PAY_2', label: 'PAY_2' },
    { key: 'BILL_AMT1', label: 'Bill_1' },
    { key: 'PAY_AMT1', label: 'Pay_1' },
  ]

  const cells = []
  dimensions.forEach((rowKey) => {
    dimensions.forEach((colKey) => {
      cells.push({
        row: rowKey.label,
        col: colKey.label,
        value: round(computePearson(rows, rowKey.key, colKey.key), 2),
      })
    })
  })
  return { vars: dimensions.map((d) => d.label), cells }
}

function sampleScatter(rows) {
  const stride = Math.max(1, Math.floor(rows.length / 1400))
  const points = []
  for (let i = 0; i < rows.length; i += stride) {
    const row = rows[i]
    points.push({
      bill: row.BILL_AMT1,
      paid: row.PAY_AMT1,
      defaultGroup: row.defaultPaymentNextMonth === 1 ? 'Défaut' : 'Hors défaut',
    })
  }
  return points
}

export function buildDashboardData(rows) {
  const total = rows.length
  const defaultCount = rows.filter((row) => row.defaultPaymentNextMonth === 1).length
  const averageAge = round(rows.reduce((sum, row) => sum + row.AGE, 0) / Math.max(total, 1), 1)
  const medianLimit = round(median(rows.map((row) => row.LIMIT_BAL)), 0)

  const billTotal = rows.reduce((sum, row) => sum + BILL_FIELDS.reduce((s, f) => s + row[f], 0), 0)
  const paidTotal = rows.reduce((sum, row) => sum + PAY_FIELDS.reduce((s, f) => s + row[f], 0), 0)
  const paymentRatio = round(safeRate(paidTotal, billTotal) * 100, 1)

  return {
    total,
    kpis: [
      { key: 'defaultRate', label: 'Taux de défaut', value: `${round(safeRate(defaultCount, total) * 100, 1)}%` },
      { key: 'averageAge', label: 'Âge moyen', value: `${averageAge} ans` },
      { key: 'medianLimit', label: 'Limit médiane', value: `${medianLimit.toLocaleString('fr-FR')} NT$` },
      { key: 'paymentRatio', label: 'Ratio paiement/facture', value: `${paymentRatio}%` },
    ],
    defaultDistribution: [
      { label: 'Défaut', value: defaultCount },
      { label: 'Hors défaut', value: total - defaultCount },
    ],
    ageHistogram: buildHistogram(
      rows.map((row) => ({ value: row.AGE, defaultPaymentNextMonth: row.defaultPaymentNextMonth })),
      4,
      20,
      76,
    ),
    limitHistogram: buildHistogram(
      rows.map((row) => ({ value: row.LIMIT_BAL, defaultPaymentNextMonth: row.defaultPaymentNextMonth })),
      50000,
      0,
      600000,
    ).map((bin) => ({
      ...bin,
      bin: `${Math.round(bin.low / 1000)}k-${Math.round((bin.high - 1) / 1000)}k`,
    })),
    bySex: defaultRateByDimension(rows, 'SEX', LABELS.sex),
    byEducation: defaultRateByDimension(rows, 'EDUCATION', LABELS.education),
    byMarriage: defaultRateByDimension(rows, 'MARRIAGE', LABELS.marriage),
    payHeatmap: buildPayHeatmap(rows),
    monthlyFinance: monthlyFinance(rows),
    scatter: sampleScatter(rows),
    correlation: correlationMatrix(rows),
  }
}
