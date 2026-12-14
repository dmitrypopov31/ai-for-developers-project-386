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

/** Встреча — забронированный интервал; метки времени — строки ISO 8601 UTC. */
export interface Meeting {
  id: number
  meetingTypeId: number
  start: string
  end: string
  guestName: string
  guestEmail: string
}

/** Хранилище: единственный источник Types и Встреч для фабрики сервера. */
export interface MeetingTypeStore {
  createMeetingType(input: NewMeetingType): Promise<MeetingType>
  listMeetingTypes(): Promise<MeetingType[]>
  getMeetingType(id: number): Promise<MeetingType | null>

  /** Встречи, пересекающие полуоткрытый интервал [from, to); примыкание не считается. */
  listMeetingsInRange(from: string, to: string): Promise<Meeting[]>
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

const meetingsSchema = `
  CREATE TABLE IF NOT EXISTS meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting_type_id INTEGER NOT NULL,
    start TEXT NOT NULL,
    end TEXT NOT NULL,
    guest_name TEXT NOT NULL,
    guest_email TEXT NOT NULL
  )
`

const toMeetingType = (row: Record<string, SQLOutputValue>): MeetingType => ({
  id: Number(row.id),
  title: String(row.title),
  description: row.description === null ? null : String(row.description),
  durationMinutes: Number(row.duration_minutes),
})

const toMeeting = (row: Record<string, SQLOutputValue>): Meeting => ({
  id: Number(row.id),
  meetingTypeId: Number(row.meeting_type_id),
  start: String(row.start),
  end: String(row.end),
  guestName: String(row.guest_name),
  guestEmail: String(row.guest_email),
})

/** SQLite-хранилище на встроенном драйвере node:sqlite. */
export function createSqliteStore(databasePath: string): MeetingTypeStore {
  const db = new DatabaseSync(databasePath)
  db.exec(schema)
  db.exec(meetingsSchema)

  const insert = db.prepare(
    'INSERT INTO meeting_types (title, description, duration_minutes) VALUES (?, ?, ?)',
  )
  const selectAll = db.prepare(
    'SELECT id, title, description, duration_minutes FROM meeting_types ORDER BY id',
  )
  const selectById = db.prepare(
    'SELECT id, title, description, duration_minutes FROM meeting_types WHERE id = ?',
  )
  const selectMeetingsInRange = db.prepare(
    'SELECT id, meeting_type_id, start, end, guest_name, guest_email FROM meetings WHERE start < @to AND end > @from ORDER BY start',
  )

  return {
    async createMeetingType(input) {
      const result = insert.run(input.title, input.description, input.durationMinutes)
      return { id: Number(result.lastInsertRowid), ...input }
    },

    async listMeetingTypes() {
      return selectAll.all().map(toMeetingType)
    },

    async getMeetingType(id) {
      const row = selectById.get(id) as Record<string, SQLOutputValue> | undefined
      return row === undefined ? null : toMeetingType(row)
    },

    async listMeetingsInRange(from, to) {
      return selectMeetingsInRange.all({ from, to }).map(toMeeting)
    },

    close() {
      db.close()
    },
  }
}
