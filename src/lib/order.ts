import { wholeNumberParser } from './whole-number.js'

export const parseOrderArg = wholeNumberParser({
    code: 'INVALID_ORDER',
    name: 'order value',
    hint: 'Order must be a non-negative integer (e.g., 0 for top of list)',
})
