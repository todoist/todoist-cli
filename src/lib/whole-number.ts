import { CliError, type ErrorCode } from './errors.js'

type WholeNumberOptions = {
    code: ErrorCode
    /** How the error names the value: `Invalid ${name}: "2.5"`. */
    name: string
    hint: string
    min?: number
    max?: number
}

/**
 * Builds a Commander option parser (the option's third argument) that returns a whole number
 * from `min` (default 0) to `max`, and throws `code` naming the value for anything else.
 */
export function wholeNumberParser({
    code,
    name,
    hint,
    min = 0,
    max = Number.MAX_SAFE_INTEGER,
}: WholeNumberOptions): (value: string) => number {
    return (value) => {
        const n = Number(value)
        // Digits only: Number alone would also read '', ' 5', '0x10' and '1e2'.
        if (!/^\d+$/.test(value) || !Number.isSafeInteger(n) || n < min || n > max) {
            throw new CliError(code, `Invalid ${name}: "${value}"`, [hint])
        }
        return n
    }
}
