/**
 * How many custom foods to load for local search. The catalogue is shared by two
 * people, so this is far above what it will hold; it only guards against a
 * runaway table.
 */
export const CUSTOM_FOODS_LIMIT = 500
