import type { Career, NbaRecord, RecordStatKey } from './types'
import { NBA_RECORDS } from '../data/records'

export interface RecordProgress {
  record: NbaRecord
  /** Valeur actuelle du joueur pour ce record. */
  actuel: number
  /** Progression 0–1 (bornée à 1). */
  ratio: number
  battu: boolean
}

/** Lit la valeur du joueur correspondant à un record. */
export function valueForRecord(career: Career, statKey: RecordStatKey): number {
  switch (statKey) {
    case 'pts':
      return career.cumul.pts
    case 'reb':
      return career.cumul.reb
    case 'ast':
      return career.cumul.ast
    case 'titres':
      return career.cumul.titres
    case 'mvp':
      return career.cumul.mvp
    case 'allStar':
      return career.cumul.allStar
    case 'stl':
      return career.cumul.stl
    case 'blk':
      return career.cumul.blk
    case 'tpm':
      return career.cumul.tpm
    case 'tripleDoubles':
      return career.cumul.tripleDoubles
    case 'ptsPlayoffs':
      return career.cumul.ptsPlayoffs
    case 'finalsMvp':
      return career.cumul.finalsMvp
    case 'allNBA':
      return career.cumul.allNBA
    case 'ptsSaison':
      return career.careerHighs.ptsSaison
    case 'ptsMatch':
      return career.careerHighs.ptsMatch
    case 'rebMatch':
      return career.careerHighs.rebMatch
    case 'astMatch':
      return career.careerHighs.astMatch
  }
}

/** Progression du joueur vers chaque record NBA réel. */
export function recordsProgress(career: Career): RecordProgress[] {
  return NBA_RECORDS.map((record) => {
    const actuel = valueForRecord(career, record.statKey)
    return {
      record,
      actuel,
      ratio: record.valeur > 0 ? Math.min(1, actuel / record.valeur) : 0,
      battu: actuel >= record.valeur,
    }
  })
}

/**
 * Détecte les records franchis entre deux états de carrière (avant/après une saison).
 * Renvoie les libellés de célébration et les identifiants nouvellement battus.
 */
export function detectRecordBreaks(
  before: Career,
  after: Career,
): { labels: string[]; ids: string[] } {
  const labels: string[] = []
  const ids: string[] = []
  for (const record of NBA_RECORDS) {
    const prev = valueForRecord(before, record.statKey)
    const next = valueForRecord(after, record.statKey)
    if (prev < record.valeur && next >= record.valeur && !after.recordsBattus.includes(record.id)) {
      labels.push(`Record NBA battu : ${record.label} (dépasse ${record.detenteur}) 🐐`)
      ids.push(record.id)
    }
  }
  return { labels, ids }
}
