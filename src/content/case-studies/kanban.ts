export const guarantees = [
  {
    number: "01",
    title: "Move immediately",
    copy: "The optimistic placement gives instant feedback.",
  },
  {
    number: "02",
    title: "Keep the intent",
    copy: "An uncertain move retains its original request for retry.",
  },
  {
    number: "03",
    title: "Compare revisions",
    copy: "An old reply cannot replace newer confirmed placement.",
  },
  {
    number: "04",
    title: "Catch up",
    copy: "A newer board revision triggers a fresh snapshot.",
  },
] as const;

export const decisions = [
  {
    signal: "Lost reply",
    title: "No reply does not mean no move.",
    copy: "Tab B shows the saved move, but tab A receives no confirmation. After one automatic retry also fails, it offers “Retry move”. The client knows the request it sent; it does not yet know the outcome.",
    decision:
      "I keep the original operation ID, payload, and expected move revision for retries. An immediate rollback presented as failure could contradict a move already saved. The API stores a receipt with the committed move, so a retry returns that success without moving the card again. The client then refreshes the board.",
    result: "Same intent · same operation ID",
  },
  {
    signal: "Late reply",
    title: "An older success stays in the past.",
    copy: "Tab A moves a card to In Progress. Tab B sees it, then moves it to Done. A newer snapshot reaches tab A before its first successful reply. The optimistic move may still be visible while that reply is held.",
    decision:
      "I compare the reply’s move revision with the current confirmed task inside the state updater. An older or equal revision cannot replace the newer placement. When the pending move settles, the card ends up in Done. This depends on the API supplying ordered move revisions.",
    result: "Compare revisions · preserve newer placement",
  },
  {
    signal: "Reconnect",
    title: "Catch up on the board, not every event.",
    copy: "With live updates paused, tab A still shows Todo while tab B has moved the card to Done. Tab A has no failed move to retry; it only has an old board snapshot.",
    decision:
      "On reconnect, the server announces its current board revision over SSE. I compare it with the cached revision and fetch a fresh snapshot only when behind. For this small board, a snapshot covers the gap without event replay and cursor recovery. The cost is downloading the board even when only one card changed.",
    result: "Newer board revision · fresh snapshot",
  },
] as const;

export const delivery = [
  ["Web", "React 19 · TypeScript · TanStack Query"],
  ["API", "NestJS · Fastify · shared contracts"],
  ["Data", "PostgreSQL · Prisma migrations"],
  ["Confidence", "Unit · component · API · database tests"],
  ["Delivery", "GitHub Actions · Vercel · Render"],
] as const;
