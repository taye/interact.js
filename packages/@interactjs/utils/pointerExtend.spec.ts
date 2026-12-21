import pointerExtend from './pointerExtend'

test('utils/pointerExtend', () => {
  const methodA = () => 'a'
  const methodB = () => 'b'
  const first = { pageX: 1, target: 'first', getCoalescedEvents: methodA, webkitForce: 1 }
  const second = { pageX: 2, target: 'second', getCoalescedEvents: methodB, webkitForce: 2 }
  const dest: any = {}

  pointerExtend(dest, first)

  expect(dest.pageX).toBe(1)
  expect(dest.target).toBe('first')
  expect(dest.getCoalescedEvents).toBe(methodA)
  // vendor-prefixed props are skipped
  expect('webkitForce' in dest).toBe(false)

  // extending again replaces the values from the previous source
  pointerExtend(dest, second)

  expect(dest.pageX).toBe(2)
  expect(dest.target).toBe('second')
  expect(dest.getCoalescedEvents).toBe(methodB)

  // set values are kept until the next extend
  dest.pageX = 3
  expect(dest.pageX).toBe(3)

  pointerExtend(dest, first)
  expect(dest.pageX).toBe(1)
  expect(dest.target).toBe('first')

  // methods of dest are not replaced
  class Dest {
    preventDefault() {}
  }
  const destWithMethod: any = new Dest()

  pointerExtend(destWithMethod, { preventDefault: methodA, pageX: 1 })
  expect(destWithMethod.preventDefault).toBe(Dest.prototype.preventDefault)
  expect(destWithMethod.pageX).toBe(1)
})
