import drag from '@interactjs/actions/drag/plugin'
import autoStart from '@interactjs/auto-start/base'

import interactablePreventDefault from './interactablePreventDefault'
import * as helpers from './tests/_helpers'

test('core/interactablePreventDefault', () => {
  window.PointerEvent = null

  const { scope, interactable } = helpers.testEnv({
    plugins: [interactablePreventDefault, autoStart, drag],
  })

  const { MouseEvent, Event } = scope.window as any

  interactable.draggable({})

  const mouseDown: MouseEvent = new MouseEvent('mousedown', { bubbles: true })
  const nativeDragStart: Event = new Event('dragstart', { bubbles: true })

  nativeDragStart.preventDefault = jest.fn()

  scope.document.body.dispatchEvent(mouseDown)
  scope.document.body.dispatchEvent(nativeDragStart)

  // native dragstart is prevented on interactable
  expect(nativeDragStart.preventDefault).toHaveBeenCalledTimes(1)
})

const shadowDragCases = [
  ['img', 'auto', true],
  ['input', 'auto', false],
  ['img', 'never', false],
] as const

for (const [tag, setting, prevented] of shadowDragCases) {
  test(`handles native drag on a shadow root ${tag} with preventDefault=${setting}`, () => {
    const frame = document.createElement('iframe')
    document.body.appendChild(frame)

    try {
      const { Event, PointerEvent } = frame.contentWindow as Window & typeof globalThis
      const frameDocument = frame.contentDocument
      const host = frameDocument.createElement('div')
      const item = frameDocument.createElement('div')
      const child = frameDocument.createElement(tag)
      frameDocument.body.appendChild(host)
      host.attachShadow({ mode: 'open' }).appendChild(item)
      item.appendChild(child)

      const { interactable, scope } = helpers.testEnv({
        document: frameDocument,
        target: item,
        plugins: [interactablePreventDefault, autoStart, drag],
      })
      interactable.draggable({}).preventDefault(setting)

      const options = { bubbles: true, composed: true, cancelable: true }
      child.dispatchEvent(new PointerEvent('pointerdown', { ...options, buttons: 1, pointerType: 'mouse' }))
      expect(scope.interactions.list.some((interaction) => interaction.element === item)).toBe(true)
      const dragStart = new Event('dragstart', options)
      child.dispatchEvent(dragStart)

      expect(dragStart.defaultPrevented).toBe(prevented)
    } finally {
      frame.remove()
    }
  })
}
