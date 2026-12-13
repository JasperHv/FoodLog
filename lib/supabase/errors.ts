export class FoodNotFoundAfterSaveError extends Error {
  readonly barcode: string

  constructor(barcode: string) {
    super(`Food ${barcode} was not found after saving`)
    this.name = "FoodNotFoundAfterSaveError"
    this.barcode = barcode
  }
}
