import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { FARZ_PRAYERS, OPTIONAL_PRAYERS } from "@/constants/studyItems";
import { formatLongDate, getDateRangeKeys } from "@/lib/date";
import { computeSummaryMetrics, sortEntries } from "@/lib/summary";
import { formatTimeLabel, getDurationMinutes } from "@/lib/time";
import type { DayData, ExportRange } from "@/types/models";

const section = (title: string, body: string) => `
  <section style="margin-bottom: 24px;">
    <h2 style="font-size: 18px; margin-bottom: 10px; color: #254f3d;">${title}</h2>
    ${body}
  </section>
`;

const table = (rows: string) => `
  <table style="width: 100%; border-collapse: collapse;">
    <tbody>${rows}</tbody>
  </table>
`;

const row = (label: string, value: string) => `
  <tr>
    <td style="border-bottom: 1px solid #ddd6c7; padding: 8px 0; color: #4d554f;">${label}</td>
    <td style="border-bottom: 1px solid #ddd6c7; padding: 8px 0; text-align: right;">${value}</td>
  </tr>
`;

const downloadBase64Pdf = (base64: string, filename: string) => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let index = 0; index < byteCharacters.length; index += 1) {
    byteNumbers[index] = byteCharacters.charCodeAt(index);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

const renderDaySection = (day: DayData) => {
  const metrics = computeSummaryMetrics(day);
  const timeRows =
    sortEntries(day.timeEntries)
      .map(
        (entry) =>
          `<li>${entry.title}: ${formatTimeLabel(entry.startTime)} - ${formatTimeLabel(entry.endTime)} (${getDurationMinutes(entry.startTime, entry.endTime)} mins)</li>`,
      )
      .join("") || "<li>No time entries recorded.</li>";

  const activityRows =
    day.dailyActivities
      .map((activity) => `<li>${activity.title}${activity.duration ? ` (${activity.duration} mins)` : ""}</li>`)
      .join("") || "<li>No activities logged.</li>";

  const studyRows =
    day.studies
      .map((study) => `<li>${study.name}: ${study.done ? "Done" : "Pending"} (${study.duration} mins)</li>`)
      .join("");

  const optionalRows = OPTIONAL_PRAYERS.map(
    (name) => `<li>${name[0].toUpperCase()}${name.slice(1)}: ${day.prayers.optional[name] ? "Yes" : "No"}</li>`,
  ).join("");

  return `
    <div style="page-break-inside: avoid; margin-bottom: 28px;">
      <h1 style="font-size: 24px; color: #1f2a24;">${formatLongDate(day.date)}</h1>
      ${section(
        "Time Tracking",
        `<ul>${timeRows}</ul><p><strong>Total tracked:</strong> ${metrics.totalTrackedMinutes} mins</p>`,
      )}
      ${section("Activities", `<ul>${activityRows}</ul>`)}
      ${section(
        "Prayers",
        table(
          FARZ_PRAYERS.map((name) => row(name.toUpperCase(), day.prayers[name])).join("") +
            row("Optional completed", `${metrics.optionalPrayersCompleted}/${OPTIONAL_PRAYERS.length}`),
        ) + `<ul>${optionalRows}</ul>`,
      )}
      ${section(
        "Quran & Study",
        `<p>Quran: ${day.quran.done ? "Yes" : "No"} (${day.quran.duration} mins)</p><ul>${studyRows}</ul>`,
      )}
      ${section("Reflection", `<p>${day.reflection || "No reflection saved."}</p>`)}
    </div>
  `;
};

export const exportReport = async ({
  dateKey,
  range,
  dayMap,
}: {
  dateKey: string;
  range: ExportRange;
  dayMap: Record<string, DayData>;
}) => {
  const days = getDateRangeKeys(dateKey, range)
    .map((key) => dayMap[key])
    .filter(Boolean);

  const html = `
    <html>
      <head>
        <style>
          @page { margin: 24px; }
          body { font-family: Helvetica, Arial, sans-serif; }
        </style>
      </head>
      <body style="font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #1f2a24;">
        <h1 style="font-size: 28px; margin-bottom: 4px;">Daily Life &amp; Ibadah Tracker</h1>
        <p style="margin-top: 0; color: #657067;">${range.toUpperCase()} report generated offline from local app data.</p>
        ${
          days.length
            ? days.map((day) => renderDaySection(day)).join("")
            : "<p>No records were available for this period.</p>"
        }
      </body>
    </html>
  `;

  const file = await Print.printToFileAsync({
    html,
    base64: Platform.OS === "web",
  });

  if (Platform.OS === "web") {
    if (!file.base64) {
      throw new Error("PDF data was not returned for web download.");
    }
    downloadBase64Pdf(file.base64, `daily-life-ibadah-tracker-${range}-${dateKey}.pdf`);
    return `daily-life-ibadah-tracker-${range}-${dateKey}.pdf`;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/pdf",
      dialogTitle: "Share report",
      UTI: ".pdf",
    });
  }
  return file.uri;
};
