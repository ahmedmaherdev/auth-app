/**
 * Shape of a user document as returned by a lean Mongoose query
 * (repository reads never include the `id` virtual, only `_id`).
 */
export interface UserRecord {
  _id: unknown;
  email: string;
  name: string;
}
