/**
 * Generates a valid EAN-13 barcode checksum for a 12-digit string.
 */
export function calculateEAN13Checksum(digits: string): number {
  if (digits.length !== 12) {
    throw new Error('Input must be exactly 12 digits');
  }

  let evenSum = 0;
  let oddSum = 0;

  for (let i = 0; i < 12; i++) {
    const digit = parseInt(digits[i], 10);
    if ((i + 1) % 2 === 0) {
      evenSum += digit;
    } else {
      oddSum += digit;
    }
  }

  const total = (evenSum * 3) + oddSum;
  const checksum = (10 - (total % 10)) % 10;
  return checksum;
}

/**
 * Generates a random valid EAN-13 barcode string.
 */
export function generateRandomEAN13(): string {
  let digits = '';
  for (let i = 0; i < 12; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  const checksum = calculateEAN13Checksum(digits);
  return digits + checksum.toString();
}

/**
 * Validates if a string is a valid EAN-13 barcode.
 */
export function isValidEAN13(barcode: string): boolean {
  if (!/^\d{13}$/.test(barcode)) return false;
  const digits = barcode.substring(0, 12);
  const providedChecksum = parseInt(barcode[12], 10);
  try {
    return calculateEAN13Checksum(digits) === providedChecksum;
  } catch {
    return false;
  }
}
