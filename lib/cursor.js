
export function encodeCursor(fields) {
  return Buffer.from(JSON.stringify(fields)).toString("base64");
}

export function decodeCursor(cursor) {
  try {
    return JSON.parse(Buffer.from(cursor, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}
