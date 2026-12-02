import { Schema } from 'effect';

/** Mirrors `App\Http\Resources\UserResource`. */
export const UserResource = Schema.Struct({
  uuid: Schema.NullOr(Schema.String),
  name: Schema.String,
  email: Schema.String,
  country_code: Schema.NullOr(Schema.String),
  phone_number: Schema.NullOr(Schema.String),
  created_at: Schema.NullOr(Schema.String),
});

export type UserResource = typeof UserResource.Type;
