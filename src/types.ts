export interface CalendarEvent {
  uid: string;
  summary: string;
  description?: string;
  location?: string;
  start: Date;
  end: Date;
  /** If true, DTSTART/DTEND use VALUE=DATE format (YYYYMMDD), no time component. */
  allDay?: boolean;
  /** Comma-separated category tags (free-form strings; may contain special chars). */
  categories?: string[];
  /** RFC 5545 RRULE string, e.g. "FREQ=WEEKLY;BYDAY=MO,WE". */
  rrule?: string;
  /** ISO 8601 timestamp string when event was created (UTC). */
  created: Date;
}
