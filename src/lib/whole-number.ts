import { CliError, type ErrorCode } from './errors.js'

/**
 * Builds a Commander option parser (the option's third argument) that returns a whole number,
 * 0 or more, and throws `code` naming the value for anything else.
 */
export function wholeNumberParser(
    code: ErrorCode,
    name: string,
    hint: string,
): (value: string) => number {
    return (value) => {
        const n = Number(value)
        // Digits only: Number alone would also read '', ' 5', '0x10' and '1e2'.
        if (!/^\d+$/.test(value) || !Number.isSafeInteger(n)) {
            throw new CliError(code, `Invalid ${name}: "${value}"`, [hint])
        }
        return n
    }
}
