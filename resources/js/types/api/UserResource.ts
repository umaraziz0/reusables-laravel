/** Mirrors `App\Http\Resources\UserResource`. */
export type UserResource = {
  readonly uuid: string | null;
  readonly name: string;
  readonly email: string;
  readonly country_code: string | null;
  readonly phone_number: string | null;
  readonly created_at: string | null;
};
