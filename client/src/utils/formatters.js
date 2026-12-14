export const currencyFactor = (currency = "INR") => {
  return currency === "JPY" ? 1 : 100;
};

export const formatCurrency = (
  amount = 0,
  currency = "INR"
) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount / currencyFactor(currency));
};

export const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatNumber = (number = 0) => {
  return Number(number).toLocaleString("en-IN");
};

export const generateObjectId = () => {
  const bytes = crypto.getRandomValues(
    new Uint8Array(12)
  );

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};