// Avoids results like 199.99999999999997 when subtracting rupee amounts
export const round2 = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;