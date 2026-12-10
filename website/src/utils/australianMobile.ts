export const normalizeAustralianMobile = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("6104")) return "+61 ";
  const local = digits.startsWith("61") ? digits.slice(2) : digits.startsWith("0") ? digits.slice(1) : digits;
  const limited = local.slice(0, 9);
  if (!limited) return "+61 ";
  return `+61 ${limited.slice(0, 3)}${limited.length > 3 ? ` ${limited.slice(3, 6)}` : ""}${limited.length > 6 ? ` ${limited.slice(6, 9)}` : ""}`;
};

export const isAustralianMobile = (value: string): boolean => /^\+61 4\d{2} \d{3} \d{3}$/.test(value.trim());

export const australianMobileError = "Please enter a valid Australian mobile number, e.g. 0412 345 678.";
