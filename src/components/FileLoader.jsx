import { useState } from 'react'
import { parseCreditRiskWorkbook } from '../utils/xlsParser'

export default function FileLoader({ onDataLoaded }) {
  const [status, setStatus] = useState('')

  async function handleFile(event) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const buffer = await file.arrayBuffer()
      const parsed = parseCreditRiskWorkbook(buffer)
      onDataLoaded(parsed)
      setStatus(`${parsed.length.toLocaleString('fr-FR')} lignes importées`)
    } catch (error) {
      setStatus(`Erreur: ${error.message}`)
    }
  }

  return (
    <div className="file-loader">
      <p>Importer le dataset réel (.xls/.xlsx) pour remplacer la base de démonstration:</p>
      <label className="upload-btn">
        Choisir un fichier
        <input type="file" accept=".xls,.xlsx,.csv" onChange={handleFile} />
      </label>
      {status ? <p className="muted">{status}</p> : null}
    </div>
  )
}
