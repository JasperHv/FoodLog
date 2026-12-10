/** Thrown when Open Food Facts rejects a barcode as malformed (not just unknown). */
export class InvalidBarcodeError extends Error {
  constructor(public readonly code: string) {
    super(`Invalid barcode: ${code}`)
    this.name = "InvalidBarcodeError"
  }
}
