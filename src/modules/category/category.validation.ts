export type ParsedCategoriesQuery = {
  page: number;
  limit: number;
  skip: number;
};

const parsePositiveInt = (value: unknown, field: string) => {
  if (value === undefined || value === "") {
    return undefined;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${field} must be a positive integer`);
  }

  return parsed;
};

/** Parses and validates ?page=&limit= for the categories list API. */
export const getCategoriesQueryValidation = (query: {
  page?: unknown;
  limit?: unknown;
}): ParsedCategoriesQuery => {
  const page = parsePositiveInt(query.page, "Page") ?? 1;
  const limit = parsePositiveInt(query.limit, "Limit") ?? 12;

  if (limit > 100) {
    throw new Error("Limit cannot exceed 100");
  }

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};
