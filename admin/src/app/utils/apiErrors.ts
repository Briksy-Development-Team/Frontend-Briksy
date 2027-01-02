// Redux turns thrown errors into plain objects, so check the field, not the class.
const axiosMessage = (error: unknown): string | undefined => {
  const message = (error as { message?: unknown } | null)?.message;
  return typeof message === "string" ? message : undefined;
};

export const getApiErrorMessage = (error: unknown, fallback = "Unable to save changes."): string => {
  const axiosError = error as { response?: { status?: number; data?: { code?: string; message?: string; errors?: Record<string, string[] | string> } } };
  const response = axiosError?.response?.data;
  if (axiosError?.response?.status === 403) {
    return response?.code === "subscription_read_only"
      ? "This feature is paused while your subscription is inactive. Choose a plan to continue."
      : "You do not currently have access to this feature. Please contact your administrator if you need access.";
  }
  const fieldMessages = response?.errors
    ? Object.values(response.errors).flatMap((value) => Array.isArray(value) ? value : [value]).filter(Boolean)
    : [];
  return fieldMessages.join(" ") || response?.message || axiosMessage(error) || fallback;
};

export const getApiFieldError = (error: unknown, field: string): string | undefined => {
  const errors = (error as { response?: { data?: { errors?: Record<string, string[] | string> } } })?.response?.data?.errors;
  const value = errors?.[field];
  return Array.isArray(value) ? value[0] : value;
};
