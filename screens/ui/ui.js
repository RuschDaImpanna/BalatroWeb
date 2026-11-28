import { soundToClickClass } from '../../js/sound.js'

export const screen = {

    async onLoad() {
        
        updateLeftInfo()

        const infoTab = await import(`../common/infoTab.js`)
        const optionTab = await import(`../common/optionTab.js`)
        const deckTab = await import(`../common/deckTab.js`)

        soundToClickClass('#bottomInfo #buttons button', 'button')
        soundToClickClass('#ui #deck', 'button')

        document.getElementById('runInfo').addEventListener('click', await infoTab.execute)
        document.getElementById('options').addEventListener('click', await optionTab.execute)
        document.getElementById('deck').addEventListener('click', await deckTab.execute)

    }

}

export function updateLeftInfo () {

    const runUtilities = JSON.parse(localStorage.getItem('runInfo'))
    const randomFromSeed = new Math.seedrandom(runUtilities.run.seed)

    const anteScore = document.getElementById('ante')
    const roundScore = document.getElementById('round')
    const moneyScore = document.getElementById('dollars')
    const handsScore = document.getElementById('hands')
    const discardsScore = document.getElementById('discards')
    const handSizeScore = document.getElementById('handSize')

    anteScore.innerText = runUtilities.run.ante
    roundScore.innerHTML = runUtilities.run.round
    moneyScore.innerText = `$${runUtilities.run.money}`
    handsScore.innerText = runUtilities.gameState.currentHands
    discardsScore.innerHTML = runUtilities.gameState.currentDiscards
    handSizeScore.innerHTML = runUtilities.run.handSize

    document.getElementById('chips').innerText = runUtilities.gameState.currentToScore[0]
    document.getElementById('mult').innerText = runUtilities.gameState.currentToScore[1]
    document.getElementById('handType').innerText = runUtilities.gameState.currentToScore[2]
    document.getElementById('currentScore').innerText = runUtilities.gameState.currentScore

    document.querySelector('.jokers').setAttribute('jokerSize', `${runUtilities.inventory.jokers.length}/${runUtilities.inventory.jokerSize}`)
    document.querySelector('.consumables').setAttribute('consumableSize', `${runUtilities.inventory.consumables.length}/${runUtilities.inventory.consumableSize}`)

}

export function sumAnimation (container, value, finalValue) {

    return new Promise(resolve => {

        const colorBg = value >= 0 ? '#F3AD16':'#DF2525'
        const symbol = value >= 0 ? '+': ''
        const delaySpeed = Number(localStorage.getItem('gameSpeed'))

        container.innerText = symbol + value
        container.style.color = 'white'
        container.style.backgroundColor = colorBg

        setTimeout(() => {

            container.innerText = finalValue
            container.style.color = ''
            container.style.backgroundColor = ''

            resolve()

        }, delaySpeed/2)

    })

}