const CSV_TEMPLATE = `email,first_name,last_name,role,branch_slug,batch_year,current_company,current_position
faculty1@gautamiconnect.com,Jane,Doe,faculty,main-campus,2020,,
student1@gautamiconnect.com,John,Smith,student,main-campus,2024,,`;

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current);
  return values;
}

export function parseUserCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((header) => header.trim().toLowerCase());

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() ?? "";
    });
    return row;
  });
}

export function csvRowsToUsers(rows: Record<string, string>[]) {
  return rows.map((row) => {
    const user: Record<string, unknown> = {
      email: row.email,
      first_name: row.first_name,
      last_name: row.last_name,
    };

    if (row.role) user.role = row.role;
    if (row.password) user.password = row.password;
    if (row.branch_slug || row.branch) user.branch_slug = row.branch_slug || row.branch;
    if (row.batch_year) user.batch_year = parseInt(row.batch_year, 10);
    if (row.current_company) user.current_company = row.current_company;
    if (row.current_position) user.current_position = row.current_position;
    if (row.bio) user.bio = row.bio;

    return user;
  });
}

export function downloadUserCsvTemplate() {
  const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "users-import-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}
