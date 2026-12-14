const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:3001/api";

type QueryOptions = {
  count?: "exact";
  head?: boolean;
};

class MongoQueryBuilder {
  private tableName: string;
  private method: "GET" | "POST" | "PATCH" | "DELETE" = "GET";
  private values: any = null;
  private filters: Record<string, any> = {};
  private orderBy: Record<string, 1 | -1> | null = null;
  private limitCount: number | null = null;
  private count = false;
  private head = false;
  private singleMode: "single" | "maybeSingle" | null = null;
  private include: string | null = null;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(_columns = "*", options?: QueryOptions) {
    this.count = options?.count === "exact";
    this.head = options?.head === true;
    return this;
  }

  insert(values: any) {
    this.method = "POST";
    this.values = values;
    return this;
  }

  update(values: any) {
    this.method = "PATCH";
    this.values = values;
    return this;
  }

  delete() {
    this.method = "DELETE";
    return this;
  }

  eq(column: string, value: any) {
    this.filters[column] = value;
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = { [column]: options?.ascending === false ? -1 : 1 };
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.singleMode = "single";
    return this;
  }

  maybeSingle() {
    this.singleMode = "maybeSingle";
    return this;
  }

  private async execute() {
    const url = `${API_URL}/${this.tableName}`;
    const options: RequestInit = {
      method: this.method,
      headers: { "Content-Type": "application/json" },
    };

    if (this.method === "GET") {
      const params = new URLSearchParams();
      params.set("filters", JSON.stringify(this.filters));
      if (this.orderBy) params.set("order", JSON.stringify(this.orderBy));
      if (this.limitCount !== null) params.set("limit", String(this.limitCount));
      if (this.count) params.set("count", "true");
      if (this.head) params.set("head", "true");
      if (this.tableName === "saved_trips") params.set("include", "destinations");
      const response = await fetch(`${url}?${params}`, options);
      return this.formatResponse(response);
    }

    options.body = JSON.stringify({
      values: this.values,
      filters: this.filters,
    });
    const response = await fetch(url, options);
    return this.formatResponse(response);
  }

  private async formatResponse(response: Response) {
    let body: any;
    try {
      body = await response.json();
    } catch {
      body = {};
    }

    if (!response.ok) {
      return { data: null, error: new Error(body.error || "MongoDB API request failed"), count: null };
    }

    let data = body.data ?? null;
    if (this.singleMode === "single") {
      if (!data || (Array.isArray(data) && data.length === 0)) {
        return { data: null, error: new Error("No rows found"), count: null };
      }
      data = Array.isArray(data) ? data[0] : data;
    } else if (this.singleMode === "maybeSingle") {
      data = Array.isArray(data) ? data[0] ?? null : data;
    }

    return { data, error: null, count: body.count ?? null };
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export const mongoApi = {
  from(tableName: string) {
    return new MongoQueryBuilder(tableName);
  },
};
