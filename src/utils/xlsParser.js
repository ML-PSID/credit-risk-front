import * as XLSX from 'xlsx'

const REQUIRED_FIELDS = [
  'LIMIT_BAL',
  'SEX',
  'EDUCATION',
  'MARRIAGE',
  'AGE',
  'PAY_0',
  'PAY_2',
  'PAY_3',
  'PAY_4',
  'PAY_5',
  'PAY_6',
  'BILL_AMT1',
  'BILL_AMT2',
  'BILL_AMT3',
  'BILL_AMT4',
  'BILL_AMT5',
  'BILL_AMT6',
  'PAY_AMT1',
  'PAY_AMT2',
  'PAY_AMT3',
  'PAY_AMT4',
  'PAY_AMT5',
  'PAY_AMT6',
]

const TARGET_FIELD_CANDIDATES = ['default.payment.next.month', 'default_payment_next_month', 'default']

function numeric(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function normalizeRecord(record, index) {
  const targetField = TARGET_FIELD_CANDIDATES.find((candidate) => Object.hasOwn(record, candidate))
  if (!targetField) return null

  const normalized = {
    id: numeric(record.ID) || index + 1,
    defaultPaymentNextMonth: numeric(record[targetField]),
  }

  REQUIRED_FIELDS.forEach((field) => {
    normalized[field] = numeric(record[field])
  })

  if (!REQUIRED_FIELDS.every((field) => Number.isFinite(normalized[field]))) return null
  return normalized
}

export function parseCreditRiskWorkbook(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const firstSheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[firstSheetName]
  const records = XLSX.utils.sheet_to_json(worksheet, { defval: null })

  const normalized = records
    .map((record, index) => normalizeRecord(record, index))
    .filter(Boolean)

  if (!normalized.length) {
    throw new Error('Le fichier ne contient pas les colonnes attendues.')
  }

  return normalized
}
