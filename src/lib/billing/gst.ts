// GST rules and bill arithmetic. No database access, so the bill screen and the server share it.
// Every amount is a whole number of paise.

export const GST_STATES: Record<string, string> = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
};

export const GST_RATES = [0, 5, 18] as const;

export const PAYMENT_MODES = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "BANK", label: "Bank transfer" },
] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number]["value"];
export const PAYMENT_MODE_LABEL: Record<string, string> = Object.fromEntries(PAYMENT_MODES.map((m) => [m.value, m.label]));

/** From this taxable value, a bill to an unregistered buyer must carry their name, address and state (CGST Rule 46). */
export const BUYER_DETAILS_FROM_PAISE = 50_000_00;
/** Goods worth more than this generally need an e-way bill to be moved. */
export const EWAY_BILL_ABOVE_PAISE = 50_000_00;
/** Income tax law bars receiving this much or more in cash for one sale. */
export const CASH_LIMIT_PAISE = 2_00_000_00;

export const HSN_PATTERN = /^(\d{4}|\d{6}|\d{8})$/;

const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const BASE36 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Checks the format, the state code and the check character, which catches most typing mistakes. */
export function isValidGstin(gstin: string) {
  if (!GSTIN_PATTERN.test(gstin) || !GST_STATES[gstin.slice(0, 2)]) return false;
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = BASE36.indexOf(gstin[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return BASE36[(36 - (sum % 36)) % 36] === gstin[14];
}

export type LineInput = { quantity: number; unitPaise: number; gstRate: number };

export type LineAmounts = {
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
};

export type BillAmounts = {
  lines: LineAmounts[];
  discountPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  roundOffPaise: number;
  totalPaise: number;
};

/**
 * Splits prices that already include GST into taxable value and tax.
 * The discount is shared across lines by value, so each line's tax falls with it.
 * CGST and SGST are always equal, and a line's parts always add up to its total.
 */
export function calculateBill(lines: LineInput[], discountPaise: number, interState: boolean): BillAmounts {
  const gross = lines.map((l) => l.quantity * l.unitPaise);
  const grossTotal = sum(gross);
  if (discountPaise < 0 || discountPaise > grossTotal) throw new RangeError("Discount must be between zero and the bill total");

  let discountLeft = discountPaise;
  let grossLeft = grossTotal;
  const out = lines.map((line, i): LineAmounts => {
    // Working from what is left means the shares always add up to the full discount
    const discount = grossLeft === 0 ? 0 : Math.round((discountLeft * gross[i]) / grossLeft);
    discountLeft -= discount;
    grossLeft -= gross[i];

    const total = gross[i] - discount;
    const rate = line.gstRate;
    const half = interState ? 0 : Math.round((total * rate) / (2 * (100 + rate)));
    const igst = interState ? Math.round((total * rate) / (100 + rate)) : 0;
    return {
      discountPaise: discount,
      taxablePaise: total - 2 * half - igst,
      cgstPaise: half,
      sgstPaise: half,
      igstPaise: igst,
      totalPaise: total,
    };
  });

  const exact = sum(out.map((l) => l.totalPaise));
  const total = Math.round(exact / 100) * 100;
  return {
    lines: out,
    discountPaise,
    taxablePaise: sum(out.map((l) => l.taxablePaise)),
    cgstPaise: sum(out.map((l) => l.cgstPaise)),
    sgstPaise: sum(out.map((l) => l.sgstPaise)),
    igstPaise: sum(out.map((l) => l.igstPaise)),
    roundOffPaise: total - exact,
    totalPaise: total,
  };
}

function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0);
}

/**
 * Delivery is part of the furniture sale, so it takes the HSN code and rate of the most valuable item.
 */
export function withDeliveryLine<T extends { hsnCode: string; gstRate: number; quantity: number; unitPaise: number }>(
  lines: T[],
  deliveryChargePaise: number,
) {
  if (deliveryChargePaise === 0 || lines.length === 0) return [];
  const main = lines.reduce((a, b) => (b.quantity * b.unitPaise > a.quantity * a.unitPaise ? b : a));
  return [
    {
      productId: null,
      description: "Delivery charge",
      hsnCode: main.hsnCode,
      gstRate: main.gstRate,
      quantity: 1,
      unitPaise: deliveryChargePaise,
    },
  ];
}

/** India's financial year (April to March) at a moment in time, in Indian time: "26-27". */
export function financialYear(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "numeric" }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const start = get("month") >= 4 ? get("year") : get("year") - 1;
  return `${String(start).slice(-2)}-${String(start + 1).slice(-2)}`;
}

/** At most 16 characters, the limit in CGST Rule 46, for a prefix of up to 4. */
export function invoiceNumber(prefix: string, year: string, sequence: number) {
  return `${prefix}/${year}/${String(sequence).padStart(5, "0")}`;
}

/** "1,250.50" to 125050. Null when it isn't a valid amount. */
export function toPaise(rupees: string) {
  const match = /^(\d{1,8})(?:\.(\d{1,2}))?$/.exec(rupees.replace(/,/g, "").trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const plain = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatPaise(paise: number) {
  return inr.format(paise / 100);
}

/** Without the ₹ sign, for table columns. */
export function formatAmount(paise: number) {
  return plain.format(paise / 100);
}

/** Bill dates are always in Indian time, wherever the server runs. */
export function formatBillDate(date: Date, withTime = false) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(date);
}

const ONES =
  "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split(" ");
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function words(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : "");
  for (const [size, name] of [[1_00_00_000, "Crore"], [1_00_000, "Lakh"], [1_000, "Thousand"], [100, "Hundred"]] as const) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ""}`;
  }
  return "";
}

/** Bill totals are whole rupees after round-off. */
export function amountInWords(paise: number) {
  return `Rupees ${words(Math.round(paise / 100))} Only`;
}
