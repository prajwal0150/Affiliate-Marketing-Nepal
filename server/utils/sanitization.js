export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[<>"'*\=$^}{;()&+]/g, '') // Note: escape dash
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '');
}


export function safe_sanitizeInput(input) {
  if (typeof input !== 'string') return '';

  return input
  .trim()
  .replace(/['~`]/g, '')

}

export function sanitizeInputAdvance(input) {
  // If not a string, return empty
  if (typeof input !== 'string') return '';

  return input
    .trim()

    // Step 1: Remove ALL dangerous/special characters including \ [ ] { } " ' < > etc.
    .replace(/[<>"'[\]{}()\\;:$&+*^%=~`|@#]/g, '')

    // Step 2: Remove common control characters and normalize whitespace
    .replace(/[\r\n\t]+/g, ' ')

    // Step 3: Collapse multiple spaces into one
    .replace(/\s+/g, ' ')

    // Step 4: Final trim
    .trim();
}



export function reduce_words(input) {
  // If not a string, return empty
  if (typeof input !== 'string') return '';

  return input
    .substring(0, 30)
    // Step 4: Final trim
    .trim();
}

export function validateSixDigitCode(input) {
  // Convert to string, remove all non-digit characters
  const cleaned = String(input ?? '')
    .replace(/\D/g, '')     // Keep only digits 0-9
    .trim();

  // Must be exactly 6 digits
  if (/^\d{6}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
}




export function isStrongPassword(input) {
  if (typeof input !== 'string') return false;



  const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(input);
}

export function isValidEmail(input) {
  if (typeof input !== 'string') return false;

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(input.trim());
}
