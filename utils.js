
export function mergeMessages(existing, incoming) {
  const map = new Map();

  [...existing, ...incoming].forEach(message => {
    map.set(String(message._id), message);
  });

  return [...map.values()].sort((a, b) =>
    new Date(a.createdAt) - new Date(b.createdAt) ||
    String(a._id).localeCompare(String(b._id))
  );
}

export function formatLastSeen(value) {
  if (!value) return "last seen recently";

  const date = new Date(value);
  const now = new Date();

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  if (date.toDateString() === now.toDateString()) {
    return `last seen today at ${time}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return `last seen yesterday at ${time}`;
  }

  return `last seen ${date.toLocaleDateString([], {
    day: "numeric",
    month: "short"
  })} at ${time}`;
}
