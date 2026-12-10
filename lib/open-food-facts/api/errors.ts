/** Thrown when Open Food Facts rejects a barcode as malformed (not just unknown). */
export class InvalidBarcodeError extends Error {
  constructor(public readonly code: string) {
    super(`Invalid barcode: ${code}`)
    this.name = "InvalidBarcodeError"
  }
}

/**
 * Thrown when the search server cannot parse a query, e.g. "cheese:" or "a (b".
 * The query is Lucene syntax, so some things a user types are not valid.
 */
export class InvalidSearchQueryError extends Error {
  constructor(public readonly query: string) {
    super(`Invalid search query: ${query}`)
    this.name = "InvalidSearchQueryError"
  }
}
