export class FoodNotFoundAfterSaveError extends Error {
  readonly barcode: string

  constructor(barcode: string) {
    super(`Food ${barcode} was not found after saving`)
    this.name = "FoodNotFoundAfterSaveError"
    this.barcode = barcode
  }
}

/** A write matched no row: the entry is already gone, or row level security hides it. */
export class EntryNotFoundError extends Error {
  readonly id: string

  constructor(id: string, action: string) {
    super(`Entry ${id} was not ${action}: not found or not allowed`)
    this.name = "EntryNotFoundError"
    this.id = id
  }
}

/** A food update matched no row: the food is gone, or row level security does not let you edit it. */
export class FoodNotUpdatedError extends Error {
  readonly id: string

  constructor(id: string) {
    super(`Food ${id} was not updated: not found or not allowed`)
    this.name = "FoodNotUpdatedError"
    this.id = id
  }
}
