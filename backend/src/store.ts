import { DatabaseSync, type SQLOutputValue } from 'node:sqlite'

/** Тип встречи — формат звонка из каталога. */
export interface MeetingType {
  id: number
  title: string
  description: string | null
  durationMinutes: number
}

/** Данные нового Типа встречи после валидации. */
export interface NewMeetingType {
  title: string
  description: string | null
  durationMinutes: number
}

/** Хранилище: единственный источник Types и Встреч для фабрики сервера. */
export interface MeetingTypeStore {
  createMeetingType(input: NewMeetingType): Promise<MeetingType>
  listMeetingTypes(): Promise<MeetingType[]>
  close(): void
}

const schema = `
  CREATE TABLE IF NOT EXISTS meeting_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    duration_minutes INTEGER NOT NULL
  )
`

const toMeetingType = (row: Record<string, SQLOutputValue>): MeetingType => ({
  id: Number(row.id),
  title: String(row.title),
  description: row.description === null ? null : String(row.description),
  durationMinutes: Number(row.duration_minutes),
})

/** SQLite-хранилище на встроенном драйвере node:sqlite. */
export function createSqliteStore(databasePath: string): MeetingTypeStore {
  const db = new DatabaseSync(databasePath)
  db.exec(schema)

  const insert = db.prepare(
    'INSERT INTO meeting_types (title, description, duration_minutes) VALUES (?, ?, ?)',
  )
  const selectAll = db.prepare(
    'SELECT id, title, description, duration_minutes FROM meeting_types ORDER BY id',
  )

  return {
    async createMeetingType(input) {
      const result = insert.run(input.title, input.description, input.durationMinutes)
      return { id: Number(result.lastInsertRowid), ...input }
    },

    async listMeetingTypes() {
      return selectAll.all().map(toMeetingType)
    },

    close() {
      db.close()
    },
  }
}
