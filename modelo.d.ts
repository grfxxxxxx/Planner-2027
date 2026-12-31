// Modelo dos campos novos. Os antigos não mudaram.
interface Atividade { id: string; d: string /* AAAA-MM-DD */; tipo: string; min: number; km?: number; fc?: number; ex?: { n: string; nome?: string; s?: number; r?: number; kg?: number | null }[]; fonte?: 'gpx' }
interface Medicamento { n: string; h: string[] /* HH:MM */; ate: string /* "" = contínuo */ }
interface Escola { id: string; tipo: 'Tarefa' | 'Prova'; mat: string; n: string; prazo: string; d: boolean; rev: { t: string; d: boolean }[] }
interface Novos { ativ: Atividade[]; presets: string[]; meds: Medicamento[]; escola: Escola[] } // dose tomada: took[data] inclui "nome@HH:MM"
// Agendamento: não é salvo, é calculado de escola e meds
interface Alarme { k: string; q: number; t: string }
// Integração futura com relógio (exige app nativo ou servidor)
interface FonteAtividade { nome: 'gpx' | 'healthconnect' | 'strava'; importar(): Promise<Omit<Atividade, 'id'>[]> }
