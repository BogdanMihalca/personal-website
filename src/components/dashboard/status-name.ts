/** "PUBLISHED" to "Published" */
export const statusName = (status: string) =>
  status[0] + status.slice(1).toLowerCase();
