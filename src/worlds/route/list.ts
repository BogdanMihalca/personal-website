/** City IDs that have a miniature model for the About route diorama. */
export const routeCityIds = new Set(["oradea", "barcelona"]);

export const hasRouteCity = (id: string) => routeCityIds.has(id);
