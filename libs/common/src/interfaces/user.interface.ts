export interface IUser {
  [x: string]: any;
  /**
   * The unique identifier for the user (string representation of _id).
   */
  id: string;

  /**
   * The user's first name.
   */
  firstName: string;

  /**
   * The user's last name.
   */
  lastName: string;

  /**
   * The user's email address.
   */
  email: string;

  /**
   * The number of articles the user has posted.
   */
  articleCount: number;

  /**
   * The user's hashed password. This is marked as optional as it should
   * never be included in objects sent back to the client.
   */
  password?: string;
}
