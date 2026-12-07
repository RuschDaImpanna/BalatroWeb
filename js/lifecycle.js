//New loading system made by Claude. This is not mine

const raw = {

    setTimeout: window.setTimeout.bind(window),
    clearTimeout: window.clearTimeout.bind(window),
    setInterval: window.setInterval.bind(window),
    clearInterval: window.clearInterval.bind(window),
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    addEventListener: EventTarget.prototype.addEventListener,
    removeEventListener: EventTarget.prototype.removeEventListener,

}

let active = null

export function createScope() {

    return {

        timeouts: new Set(),
        intervals: new Set(),
        frames: new Set(),
        listeners: [],
        aborted: false,

    }

}

export function activate(scope) { active = scope }

export function dispose(scope) {

    if (!scope) return

    scope.aborted = true
    scope.timeouts.forEach(raw.clearTimeout)
    scope.intervals.forEach(raw.clearInterval)
    scope.frames.forEach(raw.cancelAnimationFrame)

    scope.listeners.forEach(([target, type, handler, options]) =>
        raw.removeEventListener.call(target, type, handler, options))

    scope.timeouts.clear()
    scope.intervals.clear()
    scope.frames.clear()
    scope.listeners.length = 0

    if (active === scope) active = null

}

window.setTimeout = function (fn, ms, ...args) {

    const scope = active
    const id = raw.setTimeout((...a) => {
        scope?.timeouts.delete(id)
        if (typeof fn === 'function') fn(...a)
    }, ms, ...args)
    scope?.timeouts.add(id)
    return id

}

window.setInterval = function (fn, ms, ...args) {

    const id = raw.setInterval(fn, ms, ...args)
    active?.intervals.add(id)
    return id

}

window.requestAnimationFrame = function (fn) {

    const scope = active
    const id = raw.requestAnimationFrame(t => {
        scope?.frames.delete(id)
        fn(t)
    })
    scope?.frames.add(id)
    return id

}

EventTarget.prototype.addEventListener = function (type, handler, options) {

    if (active && (this === window || this === document || this === document.body)) {

        active.listeners.push([this, type, handler, options])

    }

    return raw.addEventListener.call(this, type, handler, options)

}

/*

Qué hace cada bloque:

raw: copia de seguridad de las funciones originales, para llamarlas por dentro sin entrar en un bucle.
active: apunta a la bolsa actual. Todo lo que se cree mientras active tenga valor se anota ahí.
createScope: crea una bolsa vacía.
dispose: cancela todo lo anotado y marca aborted = true.
Funciones reemplazadas: hacen lo mismo que las originales, pero antes anotan el ID en active.

*/