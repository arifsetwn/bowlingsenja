// Aim is relative to the finger's movement. Lifting the finger retains the angle.
export function aimPad(element, center, onAim) {
  const ray = element.querySelector('g')
  let value = 0,
    drag = null
  function set(next, notify = true) {
    const limited = Math.max(-100, Math.min(100, Math.round(next)))
    if (value === limited && notify) return
    value = limited
    ray.style.transform = 'rotate(' + value * 0.57 + 'deg)'
    element.setAttribute('aria-valuenow', value)
    element.setAttribute(
      'aria-valuetext',
      value === 0
        ? 'Tengah'
        : Math.abs(value) + '% ke ' + (value < 0 ? 'kiri' : 'kanan'),
    )
    if (notify) onAim(value / 100)
  }
  function end() {
    drag = null
    element.classList.remove('tracking')
  }
  element.oncontextmenu = (e) => e.preventDefault()
  element.onpointerdown = (e) => {
    if (element.disabled || drag || e.button !== 0 || !e.isPrimary) return
    element.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: value,
      width: element.clientWidth,
      active: false,
    }
    element.classList.add('tracking')
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id || element.disabled) return
    const dx = e.clientX - drag.x
    if (!drag.active) {
      if (Math.abs(dx) < 4 || Math.abs(dx) < Math.abs(e.clientY - drag.y))
        return
      drag.active = true
    }
    const next = drag.start + (dx * 200) / drag.width
    set(next)
    if (Math.abs(next) > 100) {
      drag.start = value
      drag.x = e.clientX
    }
  }
  element.onpointermove = move
  element.onpointerup = (e) => {
    if (e.pointerId !== drag?.id) return
    move(e)
    end()
  }
  element.onlostpointercapture = element.onpointercancel = (e) => {
    if (e.pointerId === drag?.id) end()
  }
  element.onkeydown = (e) => {
    if (element.disabled || drag) return
    const keys = {
      ArrowLeft: value - 1,
      ArrowRight: value + 1,
      ArrowUp: value + 1,
      ArrowDown: value - 1,
      Home: -100,
      End: 100,
      ' ': 0,
      Enter: 0,
    }
    if (!Object.hasOwn(keys, e.key)) return
    e.preventDefault()
    set(keys[e.key])
  }
  center.onclick = () => {
    end()
    set(0)
  }
  set(0, false)
  return {
    get direction() {
      return value / 100
    },
    get tracking() {
      return !!drag
    },
    sync(direction) {
      end()
      set(direction * 100, false)
    },
    cancel: end,
  }
}
