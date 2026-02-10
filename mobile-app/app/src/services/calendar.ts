import * as Calendar from "expo-calendar";

export async function syncStudyBlockToCalendar(
  title: string,
  startDate: Date,
  endDate: Date
) {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== "granted") {
    throw new Error("Calendar permission not granted");
  }

  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const defaultCalendar = calendars.find((cal) => cal.isPrimary) || calendars[0];
  if (!defaultCalendar) {
    throw new Error("No calendar available");
  }

  const existing = await Calendar.getEventsAsync([defaultCalendar.id], startDate, endDate);
  const conflict = existing.length > 0;

  return Calendar.createEventAsync(defaultCalendar.id, {
    title,
    startDate,
    endDate,
    timeZone: "local",
  }).then((eventId) => ({ eventId, conflict }));
}
