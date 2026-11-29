// Reads the message from our API error format: { error: { message, details } }
export function getErrorMessage(error, fallback = 'Something went wrong') {
  const apiError = error?.response?.data?.error;
  if (!apiError) return fallback;

  if (apiError.details?.length) {
    return apiError.details[0].message;
  }
  return apiError.message || fallback;
}
