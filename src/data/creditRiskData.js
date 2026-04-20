const EDUCATION_VALUES = [1, 2, 3, 4]
const MARRIAGE_VALUES = [1, 2, 3]

function createSeededRandom(seed = 42) {
  let value = seed
  return function random() {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

function pickWeighted(random, choices) {
  const total = choices.reduce((sum, c) => sum + c.weight, 0)
  let threshold = random() * total
  for (const choice of choices) {
    threshold -= choice.weight
    if (threshold <= 0) return choice.value
  }
  return choices[choices.length - 1].value
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function randomNormal(random, mean, stdDev) {
  let u = 0
  let v = 0
  while (u === 0) u = random()
  while (v === 0) v = random()
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  return mean + z * stdDev
}

function payStatusFromRisk(random, riskScore) {
  const lateProbability = clamp(0.1 + riskScore * 0.55, 0.08, 0.85)
  if (random() > lateProbability) return -1
  const delay = Math.floor(random() * 9) + 1
  return clamp(delay, 1, 9)
}

function deriveDefaultFlag(random, delayedCount, paymentPressure, utilization) {
  let score = 0
  score += delayedCount * 0.5
  score += paymentPressure * 2.2
  score += utilization * 1.8
  score += (random() - 0.5) * 0.8
  return score > 2.35 ? 1 : 0
}

export function generateCreditRiskDataset(size = 30000) {
  const random = createSeededRandom(2026)
  const dataset = []

  for (let i = 0; i < size; i += 1) {
    const sex = random() < 0.61 ? 2 : 1
    const education = pickWeighted(random, [
      { value: 1, weight: 0.16 },
      { value: 2, weight: 0.48 },
      { value: 3, weight: 0.31 },
      { value: 4, weight: 0.05 },
    ])
    const marriage = pickWeighted(random, [
      { value: 1, weight: 0.45 },
      { value: 2, weight: 0.48 },
      { value: 3, weight: 0.07 },
    ])

    const age = Math.round(clamp(randomNormal(random, 35.5, 9.8), 21, 74))
    const limitBase = pickWeighted(random, [
      { value: 50000, weight: 0.22 },
      { value: 100000, weight: 0.28 },
      { value: 150000, weight: 0.2 },
      { value: 200000, weight: 0.15 },
      { value: 300000, weight: 0.1 },
      { value: 500000, weight: 0.05 },
    ])
    const limitBalance = Math.round(limitBase * (0.7 + random() * 0.8))

    const statusKeys = ['PAY_0', 'PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6']
    const billKeys = ['BILL_AMT1', 'BILL_AMT2', 'BILL_AMT3', 'BILL_AMT4', 'BILL_AMT5', 'BILL_AMT6']
    const payAmountKeys = ['PAY_AMT1', 'PAY_AMT2', 'PAY_AMT3', 'PAY_AMT4', 'PAY_AMT5', 'PAY_AMT6']

    const monthlyBills = []
    const monthlyPaid = []
    const monthlyStatus = []

    let priorBill = limitBalance * (0.33 + random() * 0.45)
    for (let m = 0; m < 6; m += 1) {
      const utilizationShock = 0.86 + random() * 0.36
      const bill = Math.round(clamp(priorBill * utilizationShock, 0, limitBalance * 1.35))
      const pressure = bill / (limitBalance || 1)
      const status = payStatusFromRisk(random, pressure)

      const payRatioBase = status === -1 ? 0.58 + random() * 0.35 : 0.08 + random() * 0.34
      const paid = Math.round(clamp(bill * payRatioBase, 0, bill * 1.15))

      monthlyBills.push(bill)
      monthlyPaid.push(paid)
      monthlyStatus.push(status)
      priorBill = bill + (bill - paid) * 0.45
    }

    const delayedCount = monthlyStatus.filter((s) => s > 0).length
    const totalBill = monthlyBills.reduce((sum, v) => sum + v, 0)
    const totalPaid = monthlyPaid.reduce((sum, v) => sum + v, 0)
    const paymentPressure = totalBill > 0 ? 1 - totalPaid / totalBill : 0
    const utilization = Math.max(...monthlyBills) / (limitBalance || 1)

    const defaultNextMonth = deriveDefaultFlag(random, delayedCount, paymentPressure, utilization)

    const row = {
      id: i + 1,
      LIMIT_BAL: limitBalance,
      SEX: sex,
      EDUCATION: EDUCATION_VALUES.includes(education) ? education : 4,
      MARRIAGE: MARRIAGE_VALUES.includes(marriage) ? marriage : 3,
      AGE: age,
      defaultPaymentNextMonth: defaultNextMonth,
    }

    statusKeys.forEach((key, idx) => {
      row[key] = monthlyStatus[idx]
    })
    billKeys.forEach((key, idx) => {
      row[key] = monthlyBills[idx]
    })
    payAmountKeys.forEach((key, idx) => {
      row[key] = monthlyPaid[idx]
    })

    dataset.push(row)
  }

  return dataset
}

export const creditRiskDataset = generateCreditRiskDataset(30000)

export const LABELS = {
  sex: {
    1: 'Homme',
    2: 'Femme',
  },
  education: {
    1: 'Master/Doctorat',
    2: 'Licence/Bachelor',
    3: 'Lycée',
    4: 'Autre',
  },
  marriage: {
    1: 'Marié',
    2: 'Célibataire',
    3: 'Autre',
  },
  payMonths: ['Sep', 'Aoû', 'Juil', 'Juin', 'Mai', 'Avr'],
}
