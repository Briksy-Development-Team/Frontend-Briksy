export const getApiErrorMessage = (error: unknown, fallback = "Unable to save changes."): string => {
  const response = (error as { response?: { data?: { message?: string; errors?: Record<string, string[] | string> } } })?.response?.data;
  const fieldMessages = response?.errors
    ? Object.values(response.errors).flatMap((value) => Array.isArray(value) ? value : [value]).filter(Boolean)
    : [];
  return fieldMessages.join(" ") || response?.message || (error instanceof Error ? error.message : fallback);
};

export const getApiFieldError = (error: unknown, field: string): string | undefined => {
  const errors = (error as { response?: { data?: { errors?: Record<string, string[] | string> } } })?.response?.data?.errors;
  const value = errors?.[field];
  return Array.isArray(value) ? value[0] : value;
};
