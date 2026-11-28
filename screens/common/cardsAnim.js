import { playSfx } from "../../js/sound.js"

//85% of this function was made with AI - Claude
//Yeah, ik I suck
export function killCard (card) {

    //Particle canvas
    let particleCanvas = null, pctx = null;
    let particles = [];

    const cardImgs = Array.from(card.querySelectorAll('img'))
    //Get card size
    const rect = card.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const W = rect.width, H = rect.height

    if (!localStorage.getItem('gameSpeed') || localStorage.getItem('gameSpeed') <= 0) {

        localStorage.setItem('gameSpeed', 1000)
        
    }

    const maxDuration = Number(localStorage.getItem('gameSpeed'))

    //Canvas for points to burn
    const burnCanvas = document.createElement('canvas')
    burnCanvas.width  = W * dpr
    burnCanvas.height = H * dpr
    burnCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;'
    const ctx = burnCanvas.getContext('2d', { willReadFrequently: true })
    ctx.scale(dpr, dpr)

    //Burning pieces mask
    const maskRaw = document.createElement('canvas')
    maskRaw.width = W * dpr; maskRaw.height = H * dpr
    const mctx = maskRaw.getContext('2d')
    mctx.scale(dpr, dpr)

    //Blur on edges
    const maskBlur = document.createElement('canvas')
    maskBlur.width = W * dpr; maskBlur.height = H * dpr
    const bctx = maskBlur.getContext('2d')

    const pending = cardImgs.filter(i => !i.complete)
    if (pending.length === 0) {

        whenReady()

    } else {

        let left = pending.length
        pending.forEach(img => img.addEventListener('load', () => { 

            if (--left === 0) whenReady()

        }))

    }

    function whenReady(){

        //Draw image on canvas
        ctx.clearRect(0, 0, W, H)
        cardImgs.forEach(img => { 

            try { 

                ctx.drawImage(img, 0, 0, W, H)

            } catch (e) {} 

        })
        cardImgs.forEach(img => { 

            img.style.visibility = 'hidden'

        })

        card.appendChild(burnCanvas);
        runBurn();

    }

    function runBurn () {

        //Amount of ignite points
        const numPoints = 3 + Math.floor(Math.random() * 6)

        const points = [];
        for (let i = 0; i < numPoints; i++){
            
            //Give random coordinate
            const cx = Math.random() * W
            const cy = Math.random() * H

            const harmonics = []
            const numH = 3
            let ampSum = 0

            for (let h = 0; h < numH; h++){

                const amp = 0.10 + Math.random() * 0.14
                ampSum += amp

                harmonics.push({

                    k: 2 + Math.floor(Math.random() * 4),
                    amp,
                    phase: Math.random() * Math.PI * 2,
                    drift: 0.15 + Math.random() * 0.35

                })

            }

            //Burning deform value
            const maxDeform = 0.32 + Math.random() * 0.2

            //In case burn hit edges
            const cornerDist = Math.max(

                Math.hypot(cx, cy),
                Math.hypot(W - cx, cy),
                Math.hypot(cx, H - cy),
                Math.hypot(W - cx, H - cy)

            )

            const worstShrink = Math.max(0.35, 1 - maxDeform * ampSum)
            const targetR = (cornerDist / worstShrink) + 12 // +12px for border blur

            points.push({
                cx, cy,
                delay: Math.random() * Math.min(160, maxDuration * 0.15),
                targetR,
                maxDeform,
                harmonics
            })


        }

        //Get time and start tick animation
        const start = performance.now()
        let lastParticleTick = 0

        playSfx('destroy')

        function frame (now) {

            const t = now - start

            //1. Get burn point and reshape
            mctx.clearRect(0, 0, W, H)
            mctx.fillStyle = '#000000'
            points.forEach(pt => {

                if (t - pt.delay <= 0) return
                drawBlobPath(mctx, pt, t, maxDuration)
                mctx.fill()

            })

            // 2) Border blur
            bctx.clearRect(0, 0, maskBlur.width, maskBlur.height)
            bctx.filter = 'blur(7px)'
            bctx.drawImage(maskRaw, 0, 0)
            bctx.filter = 'none'

            // 3) Warm shine
            points.forEach(pt => {

                if (t - pt.delay <= 0) return
                const rApprox = blobRadius(pt, 0, t, maxDuration) * 1.15 + 6
                ctx.save()
                ctx.globalCompositeOperation = 'lighter'
                const glow = ctx.createRadialGradient(pt.cx, pt.cy, 0, pt.cx, pt.cy, rApprox)
                glow.addColorStop(0, 'rgba(255,225,150,0)')
                glow.addColorStop(0.8, 'rgba(255,150,40,.3)')
                glow.addColorStop(1, 'rgba(255,90,10,0)')
                ctx.fillStyle = glow
                ctx.beginPath()
                ctx.arc(pt.cx, pt.cy, rApprox, 0, Math.PI * 2)
                ctx.fill()
                ctx.restore()

            })

            // 4) Remove card if burned
            ctx.save()
            ctx.globalCompositeOperation = 'destination-out'
            ctx.drawImage(maskBlur, 0, 0, maskBlur.width, maskBlur.height, 0, 0, W, H)
            ctx.restore()

            //5. Particle spawn
            if (t - lastParticleTick > 26) {

                lastParticleTick = t
                points.forEach(pt => {

                    if (t - pt.delay <= 40) return
                    if (Math.random() > 0.5) return
                    const theta = Math.random() * Math.PI * 2
                    const r = blobRadius(pt, theta, t, maxDuration) * 0.94
                    const sx = pt.cx + r * Math.cos(theta)
                    const sy = pt.cy + r * Math.sin(theta)
                    let color = 'rgba(210,130,60,1)'
                    try {

                        const d = ctx.getImageData(
                        Math.max(0, Math.round((sx - 2) * dpr)),
                        Math.max(0, Math.round((sy - 2) * dpr)),
                        4, 4
                        ).data;
                        if (d[3] > 10) color = `rgba(${d[0]},${d[1]},${d[2]},1)`

                    } catch (e) {}

                    spawnDust(rect.left + sx, rect.top + sy, color)

                })

            }

            if (t < maxDuration)
                requestAnimationFrame(frame)
            else 
                finish()

        }

        requestAnimationFrame(frame);

    }

    //End
    let burnFinished
    function finish(){

        burnCanvas.style.transition = `opacity ${(maxDuration/1000)/6.67}s ease`
        burnCanvas.style.opacity = '0'

        setTimeout(() => {

            card.remove()

        }, maxDuration/6.67)

        burnFinished = true
    }

    //Burn process

    function drawBlobPath(ctx, point, t, maxDuration){

        const steps = 48
        ctx.beginPath()
        for (let i = 0; i <= steps; i++){
            const theta = (i / steps) * Math.PI * 2
            const r = blobRadius(point, theta, t, maxDuration)
            const x = point.cx + r * Math.cos(theta)
            const y = point.cy + r * Math.sin(theta)
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        }
        ctx.closePath()

    }

    function blobRadius(point, theta, t, maxDuration){

        const localT = t - point.delay
        if (localT <= 0) return 0

        const growthWindow = Math.max(1, maxDuration - point.delay)
        const progress = Math.min(1, localT / growthWindow)
        const eased = 1 - Math.pow(1 - progress, 2) // ease-out
        const R = point.targetR * eased

        const warmup = Math.min(growthWindow, 500) // ms until max deform
        const deform = Math.min(1, localT / warmup) * point.maxDeform

        let wobble = 0
        point.harmonics.forEach(h => {

            wobble += h.amp * Math.sin(h.k * theta + h.phase + h.drift * t / 1000)

        })

        return Math.max(0, R * (1 + deform * wobble))

    }


    //Particle process

    function ensureParticleLayer(){

        if (particleCanvas) return

        particleCanvas = document.createElement('canvas')
        particleCanvas.width  = innerWidth
        particleCanvas.height = innerHeight
        particleCanvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99999;'
        document.body.appendChild(particleCanvas)
        pctx = particleCanvas.getContext('2d')
        requestAnimationFrame(tickParticles)

    }

    function spawnDust(pageX, pageY, color){

        ensureParticleLayer()
        const angle = Math.random() * Math.PI * 2
        const speed = 25 + Math.random() * 90
        particles.push({

            x: pageX, y: pageY,
            vx: Math.cos(angle) * speed / 60,
            vy: Math.sin(angle) * speed / 60 - 1.0,
            size: 1.2 + Math.random() * 2.2,
            color,
            life: 1,
            decay: 0.014 + Math.random() * 0.02

        })

    }

    function tickParticles(){

        pctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height)

        for (let i = particles.length - 1; i >= 0; i--) {

            const p = particles[i]
            p.vy += 0.03
            p.vx *= 0.99
            p.x += p.vx; p.y += p.vy
            p.life -= p.decay
            if (p.life <= 0) {

                particles.splice(i, 1)
                continue

            }
            pctx.globalAlpha = Math.max(0, p.life)
            pctx.fillStyle = p.color
            pctx.fillRect(p.x, p.y, p.size, p.size)

        }

        pctx.globalAlpha = 1

        if (particles.length === 0 && burnFinished) {

            particleCanvas.remove()
            particleCanvas = null
            return 

        }
        requestAnimationFrame(tickParticles)

    }

}