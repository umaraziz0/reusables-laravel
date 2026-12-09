/** One entry of a paginator's `links` list, as Laravel serializes it. */
export type PaginationLink = {
  readonly url: string | null;
  readonly label: string;
  readonly active: boolean;
};

/** The `links` block of a paginated API resource collection. */
export type PaginationLinks = {
  readonly first: string | null;
  readonly last: string | null;
  readonly prev: string | null;
  readonly next: string | null;
};

/** The `meta` block of a paginated API resource collection. */
export type PaginationMeta = {
  readonly current_page: number;
  readonly from: number | null;
  readonly last_page: number;
  readonly links: ReadonlyArray<PaginationLink>;
  readonly path: string;
  readonly per_page: number;
  readonly to: number | null;
  readonly total: number;
};

/** A paginated API resource collection of `T`. */
export type Pagination<T> = {
  readonly data: ReadonlyArray<T>;
  readonly links: PaginationLinks;
  readonly meta: PaginationMeta;
};

/** Laravel's `LengthAwarePaginator` of `T`, serialized without an API resource. */
export type LengthAwarePaginator<T> = PaginationMeta & {
  readonly data: ReadonlyArray<T>;
  readonly first_page_url: string;
  readonly last_page_url: string;
  readonly next_page_url: string | null;
  readonly prev_page_url: string | null;
};
