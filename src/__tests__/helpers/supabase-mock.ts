type QueryResult = {
  data?: unknown;
  error?: unknown;
  count?: number | null;
};

/**
 * Chainable Supabase query builder mock.
 * Terminal methods: maybeSingle / single / thenable await on update|insert|select.
 */
export function createQueryBuilder(result: QueryResult = {}) {
  const resolved = {
    data: result.data ?? null,
    error: result.error ?? null,
    count: result.count ?? null,
  };

  const builder: Record<string, unknown> = {};

  const passthrough = [
    "select",
    "insert",
    "update",
    "delete",
    "eq",
    "neq",
    "is",
    "in",
    "order",
    "range",
    "limit",
    "match",
  ] as const;

  for (const method of passthrough) {
    builder[method] = jest.fn(() => builder);
  }

  builder.maybeSingle = jest.fn(async () => ({
    data: resolved.data,
    error: resolved.error,
  }));
  builder.single = jest.fn(async () => ({
    data: resolved.data,
    error: resolved.error,
  }));

  // Allows `await admin.from(...).update(...).eq(...)`
  builder.then = (
    onFulfilled?: (value: typeof resolved) => unknown,
    onRejected?: (reason: unknown) => unknown
  ) => Promise.resolve(resolved).then(onFulfilled, onRejected);

  return builder as {
    select: jest.Mock;
    insert: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
    eq: jest.Mock;
    is: jest.Mock;
    order: jest.Mock;
    range: jest.Mock;
    maybeSingle: jest.Mock;
    single: jest.Mock;
    then: typeof builder.then;
  };
}

export type TableMockMap = Record<
  string,
  Array<() => ReturnType<typeof createQueryBuilder>>
>;

/**
 * createAdminClient mock that serves sequential builders per table.
 */
export function createAdminClientMock(tables: TableMockMap) {
  const queues: Record<
    string,
    Array<() => ReturnType<typeof createQueryBuilder>>
  > = {};
  for (const [table, factories] of Object.entries(tables)) {
    queues[table] = [...factories];
  }

  return {
    from: jest.fn((table: string) => {
      const next = queues[table]?.shift();
      if (!next) {
        throw new Error(`Unexpected from("${table}") — queue empty`);
      }
      return next();
    }),
    storage: {
      from: jest.fn(() => ({
        createSignedUrl: jest.fn(async () => ({
          data: { signedUrl: null },
          error: null,
        })),
      })),
    },
  };
}
