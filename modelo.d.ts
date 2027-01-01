// Modelo dos campos novos. Os antigos não mudaram.
interface Atividade { id: string; d: string /* AAAA-MM-DD */; tipo: string; min: number; km?: number; fc?: number; ex?: { n: string; nome?: string; s?: number; r?: number; kg?: number | null }[] }
interface Medicamento { n: string; h: string[] /* HH:MM */; ini?: string; ate: string /* "" = contínuo */ }
interface Escola { id: string; tipo: 'Tarefa' | 'Prova'; mat: string; n: string; prazo: string; d: boolean; rev: { t: string; d: boolean }[] }
interface Novos { ativ: Atividade[]; meds: Medicamento[]; escola: Escola[]; ganhos: { id: string; t: string; v: number; d: string }[] } // dose tomada: took[data] inclui "nome@HH:MM"
// Agendamento: não é salvo, é calculado de escola e meds
interface Alarme { k: string; q: number; t: string }
