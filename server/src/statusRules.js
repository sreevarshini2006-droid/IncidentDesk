const NEXT = { Open: ['In Progress'], 'In Progress': ['Resolved'], Resolved: ['Open'] };
export const canMove = (from, to) => from === to || Boolean(NEXT[from]?.includes(to));
