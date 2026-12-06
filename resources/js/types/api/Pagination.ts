import { Schema } from 'effect';

// --- Schemas --- //

/** One entry of a paginator's `links` list, as Laravel serializes it. */
export const PaginationLink = Schema.Struct({
  url: Schema.NullOr(Schema.String),
  label: Schema.String,
  active: Schema.Boolean,
});

/** The `links` block of a paginated API resource collection. */
export const PaginationLinks = Schema.Struct({
  first: Schema.NullOr(Schema.String),
  last: Schema.NullOr(Schema.String),
  prev: Schema.NullOr(Schema.String),
  next: Schema.NullOr(Schema.String),
});

/** The `meta` block of a paginated API resource collection. */
export const PaginationMeta = Schema.Struct({
  current_page: Schema.Int,
  from: Schema.NullOr(Schema.Int),
  last_page: Schema.Int,
  links: Schema.Array(PaginationLink),
  path: Schema.String,
  per_page: Schema.Int,
  to: Schema.NullOr(Schema.Int),
  total: Schema.Int,
});

/** A paginated API resource collection of `item`. */
export const Pagination = <Item extends Schema.Constraint>(item: Item) =>
  Schema.Struct({
    data: Schema.Array(item),
    links: PaginationLinks,
    meta: PaginationMeta,
  });

/** Laravel's `LengthAwarePaginator` of `item`, serialized without an API resource. */
export const LengthAwarePaginator = <Item extends Schema.Constraint>(
  item: Item,
) =>
  Schema.Struct({
    ...PaginationMeta.fields,
    data: Schema.Array(item),
    first_page_url: Schema.String,
    last_page_url: Schema.String,
    next_page_url: Schema.NullOr(Schema.String),
    prev_page_url: Schema.NullOr(Schema.String),
  });

// --- Types --- //

export type PaginationLink = typeof PaginationLink.Type;

export type PaginationLinks = typeof PaginationLinks.Type;

export type PaginationMeta = typeof PaginationMeta.Type;

export type Pagination<T> = {
  readonly data: ReadonlyArray<T>;
  readonly links: PaginationLinks;
  readonly meta: PaginationMeta;
};

export type LengthAwarePaginator<T> = PaginationMeta & {
  readonly data: ReadonlyArray<T>;
  readonly first_page_url: string;
  readonly last_page_url: string;
  readonly next_page_url: string | null;
  readonly prev_page_url: string | null;
};
