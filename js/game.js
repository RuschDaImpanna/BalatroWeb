import { playSfx } from './sound.js'
import { killCard } from '../screens/common/cardsAnim.js'
import { createScope, activate, dispose } from './lifecycle.js'

const screen = document.getElementById('screen')
const UI = document.getElementById('ui')

let screenScope = null

export async function changeScreen(newScreen, transition, hasUI) {

    //Before starting animation. Kill all scopes
    dispose(screenScope)
    screenScope = null

    const gameSpeed = Number(localStorage.getItem('gameSpeed'))

    const transitionDiv = document.getElementById('transition')

    //Transition
    const timeTransition = new Promise((resolve) => {

        switch (transition) { 
            
            case "fade":

                transitionDiv.replaceChildren(...screen.childNodes)
                transitionDiv.style.transition = 'opacity .15s ease'
                screen.innerHTML = ''
                screen.style.opacity = 0

                for (let i = 5; i >= 0; i--) {

                    const opacity = i / 5;

                    setTimeout(() => {

                        transitionDiv.style.opacity = opacity

                        if (i == 0) {

                            resolve()

                        }

                    }, (5 - i) * (gameSpeed/50))

                }

                break

            case "curtain":

                transitionDiv.style.display = 'flex'
                transitionDiv.style.justifyContent = 'center'
                transitionDiv.style.alignItems = 'center'

                const bg = document.createElement('div')
                bg.classList.add('curtain', 'openCurtain')
                bg.style.position = 'absolute'
                bg.style.zIndex = '999'
                bg.style.animation = `bgZoomIn ${gameSpeed/1000}s ease-in-out forwards`

                const cardWrap = document.createElement('div')
                cardWrap.classList.add('cardImgWrapper')
                cardWrap.style.zIndex = '1000'
                cardWrap.style.animation = 'openCard 0.5s cubic-bezier(0, 0, 0.15, 1) forwards'

                    const card = document.createElement('div')
                    card.classList.add('cardImg', 'backCard')

                    setTimeout(() => card.classList.remove('backCard'), 250)

                        const cardBg = document.createElement('img')
                        cardBg.src = '../assets/playCards/cards_e0.png'
                        const cardImg = document.createElement('img')
                        const suits = ['S', 'H', 'D', 'C']
                        cardImg.src = `../assets/playCards/cards_${suits[Math.floor(Math.random() * suits.length)]}${Math.floor(Math.random() * 13) + 1}.png`

                        card.append(cardBg, cardImg)
                    
                    cardWrap.append(card)

                transitionDiv.append(bg, cardWrap)

                const runInfo = JSON.parse(localStorage.getItem('runInfo'))
                console.log(runInfo)

                document.documentElement.style.setProperty("--backCard", `url("../../assets/playCards/cards_b${runInfo.run.deck}.png")`)

                playSfx('cardFan')

                setTimeout(() => resolve(), gameSpeed)

                break

            default:

                transitionDiv.replaceChildren(...screen.childNodes)
                screen.innerHTML = ''
                screen.style.opacity = 0
                resolve()

                break


        }

    })

    timeTransition
        .then(() => hasUI ? loadUI() : (UI.innerHTML = ''))
            .then(() => loadScreen(newScreen, hasUI))
                .then(() => {

                    switch (transition) { 
            
                        case "fade":

                            transitionDiv.innerHTML = ''
                            transitionDiv.style.opacity = ''

                            for (let i = 0; i <= 10; i++) {

                                const opacity = i / 10

                                setTimeout(() => {

                                    screen.style.opacity = opacity

                                }, i * (gameSpeed/50))

                            }

                            break

                        case "curtain":

                            const bg = transitionDiv.querySelector('.curtain')
                            bg.classList.remove('openCurtain')
                            bg.classList.add('closeCurtain')
                            bg.style.animation = `bgZoomOut ${gameSpeed/1000}s ease-in-out forwards`

                            killCard(document.querySelector('#transition .cardImgWrapper'))

                            setTimeout(() => {

                                bg.remove()

                                transitionDiv.style.display = ''
                                transitionDiv.style.justifyContent = ''
                                transitionDiv.style.alignItems = ''

                            }, gameSpeed+(gameSpeed/6.67))
                            
                            break
                            
                        default:

                            transitionDiv.innerHTML = ''
                            transitionDiv.style.opacity = ''
                            screen.style.opacity = 1

                            break

                    }

                })

}

async function loadScreen(name, hasUI) {

    // Create new screen active before import
    screenScope = createScope()
    activate(screenScope)

    const mod = await import(`../screens/${name}/${name}.js`)
    const html = await fetch(`../screens/${name}/${name}.html`).then(r => r.text())

    screen.innerHTML = html
    document.title = mod.screen.title
    loadCSS(mod.screen.css, hasUI)
    document.querySelector("link[rel='icon']").href = mod.screen.favicon
    document.body.style.background = mod.screen.bg

    //Execute screen
    await mod.screen.onLoad(screenScope)

}

let currentLinks = []
let uiScope = null
async function loadUI() {

    dispose(uiScope)
    uiScope = createScope()
    activate(uiScope)

    const module = await import(`../screens/ui/ui.js`)
    const html = await fetch(`../screens/ui/ui.html`).then(r => r.text())

    UI.innerHTML = html

    // Removes duplicated ui.css
    if (!document.querySelector('link[href="../screens/ui/ui.css"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = '../screens/ui/ui.css'
        document.head.appendChild(link)
        currentLinks.push(link)
    }

    await module.screen.onLoad(uiScope)
    activate(null)

}


//Load CSS
function loadCSS (files, hasUI) {

    for (const link of currentLinks) {

        if (hasUI && link.href.endsWith('ui.css')) continue
        link.remove()
        
    }

    files.forEach(file =>{

        const link = document.createElement("link")

        link.rel = "stylesheet"
        link.href = file

        document.head.appendChild(link)
        currentLinks.push(link)

    })

}

loadScreen('main')