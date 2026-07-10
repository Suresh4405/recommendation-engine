export async function gqlFetch(query, variables = {}) {
  const res = await fetch("/api/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  const json = await res.json();
  if (json.errors) {
    console.error(json.errors);
    throw new Error(json.errors[0]?.message || "GraphQL error");
  }
  return json.data;
}


export function getGuestId() {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)guestId=([^;]*)/);
  return match ? match[1] : null;
}
