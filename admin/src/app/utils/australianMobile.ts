export const normalizeAustralianMobile = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("6104")) return "+61 ";
  const local = digits.startsWith("61") ? digits.slice(2) : digits.startsWith("0") ? digits.slice(1) : digits;
  const limited = local.startsWith("4") ? local.slice(0, 9) : local;
  if (!limited) return "";
  const first = limited.slice(0, 3);
  const second = limited.slice(3, 6);
  const third = limited.slice(6, 9);
  return `+61 ${first}${second ? ` ${second}` : ""}${third ? ` ${third}` : ""}`;
};

export const isAustralianMobile = (value: string): boolean => /^\+61 4\d{2} \d{3} \d{3}$/.test(value.trim());

export const australianMobileError = "Please enter a valid Australian mobile number, e.g. 0412 345 678.";
