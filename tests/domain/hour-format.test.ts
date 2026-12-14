import { describe, expect, it } from 'vitest'
import { formatAlertHour, formatHour, parseHourInput } from '../../src/core/domain/hour-format'

describe('formatHour', () => {
  it('24 h: el número de siempre', () => {
    expect(formatHour(0, '24h')).toBe('0')
    expect(formatHour(9, '24h')).toBe('9')
    expect(formatHour(14, '24h')).toBe('14')
  })

  it.each([
    [0, '12 a. m.'],
    [1, '1 a. m.'],
    [9, '9 a. m.'],
    [11, '11 a. m.'],
    [12, '12 p. m.'],
    [14, '2 p. m.'],
    [23, '11 p. m.']
  ])('12 h: %i → %s', (hour, text) => {
    expect(formatHour(hour, '12h')).toBe(text)
  })
})

describe('formatAlertHour', () => {
  it('24 h: HH:00', () => {
    expect(formatAlertHour(9, '24h')).toBe('09:00')
    expect(formatAlertHour(14, '24h')).toBe('14:00')
  })

  it('12 h: H:00 a. m./p. m.', () => {
    expect(formatAlertHour(14, '12h')).toBe('2:00 p. m.')
    expect(formatAlertHour(0, '12h')).toBe('12:00 a. m.')
    expect(formatAlertHour(12, '12h')).toBe('12:00 p. m.')
  })
})

describe('parseHourInput', () => {
  it('24 h: como parseHour (sin sufijos)', () => {
    expect(parseHourInput('', '24h')).toBeUndefined()
    expect(parseHourInput('14', '24h')).toBe(14)
    expect(parseHourInput('0', '24h')).toBe(0)
    expect(parseHourInput('24', '24h')).toBeNull()
    expect(parseHourInput('2p', '24h')).toBeNull()
  })

  it.each([
    ['2p', 14],
    ['2 pm', 14],
    ['2 p. m.', 14],
    ['2 P. M.', 14],
    ['2PM', 14],
    ['2a', 2],
    ['2 am', 2],
    ['2 a. m.', 2],
    ['12a', 0],
    ['12 a. m.', 0],
    ['12p', 12],
    ['12 p. m.', 12],
    ['11 p. m.', 23],
    ['14', 14],
    ['2', 2],
    ['0', 0],
    [' 3p ', 15]
  ])('12 h: «%s» → %i', (text, hour) => {
    expect(parseHourInput(text, '12h')).toBe(hour)
  })

  it('12 h: vacío o solo espacios = hora actual', () => {
    expect(parseHourInput('', '12h')).toBeUndefined()
    expect(parseHourInput('   ', '12h')).toBeUndefined()
  })

  it.each(['0p', '13p', '0 a. m.', '24', 'pm', '2x', '2 pmm', '2:30p', 'dos'])(
    '12 h: «%s» no es válida',
    (text) => {
      expect(parseHourInput(text, '12h')).toBeNull()
    }
  )
})
