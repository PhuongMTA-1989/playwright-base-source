/**
 * HTTP Status Codes Constants
 * Standard HTTP status codes for API testing
 * Laravel returns 422 for validation errors (ValidationException)
 */
export const STATUS_CODE = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 422, // Laravel ValidationException returns 422
  INTERNAL_SERVER_ERROR: 500,
}
