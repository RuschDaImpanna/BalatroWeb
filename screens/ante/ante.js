import blindList from '../../json/blindLists.json' with { type: 'json' }
import tagList from '../../json/tagList.json' with { type: 'json' }
import { createTag } from '../common/generateCards.js'
import { playSfx } from '../../js/sound.js'
import { updateLeftInfo, sumAnimation } from '../ui/ui.js'

export const screen = {

    title: "##ANTE## - Balatro Web Port",

    favicon: "assets/misc/ui_1.png",

    css: [
        '../../screens/ante/ante.css',
        'screens/common/cardStyles.css',
        'screens/common/settings_collection.css',
        'screens/common/option.css'
    ],

    bg: '#B8E0AD',

    async onLoad() {

        const runUtilities = JSON.parse(localStorage.getItem('runInfo'))
        const randomFromSeed = new Math.seedrandom(runUtilities.run.seed)
        const anteBase = blindList[1][runUtilities.run.base][runUtilities.run.ante]

        let availableTags = tagList
        if (runUtilities.run.ante <= 1) {

            const bannedTags = [2, 9, 11, 12, 13, 14, 15, 20, 22]
            availableTags = availableTags.filter(t => !bannedTags.some(b => b == t.id))

        }
        const tagRand = [Math.floor(randomFromSeed(runUtilities.run.ante)*availableTags.length), Math.floor(randomFromSeed(runUtilities.run.ante)*availableTags.length)]
        while (tagRand[0] == tagRand[1]) {

            tagRand[1] = Math.floor(randomFromSeed(runUtilities.run.ante)*availableTags.length)

        }

        document.getElementById('shopSign').hidden = true
        document.getElementById('blindStuff').style.display = 'none'

        const blindsHolder = document.querySelector('.blinds')
        const blindTxt = document.getElementById('blindTxt')
        const blindCond = document.getElementById('blindCond')

        blindTxt.hidden = true
        blindCond.hidden = true

        setTimeout(() => {
        
            if (!blindsHolder) return
        
            blindsHolder.classList.remove('hidden')
            playSfx('cancel')
        
        }, 1000)

        const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
        setTimeout(async () => {

            const titleTxt = blindTxt.innerText
            const descTxt = blindCond.innerText

            blindTxt.innerText = ''
            blindCond.innerText = ''

            blindTxt.hidden = false
            blindCond.hidden = false

            playSfx('text')

            for (let l = 0; l < Math.max(titleTxt.length, descTxt.length); l++) {

                if (titleTxt[l]) blindTxt.textContent += titleTxt[l]
                if (descTxt[l]) blindCond.textContent += descTxt[l]

                await delay(25)
            }

        }, 1500)

        const rerollButton = document.getElementById('rerollBlind')

        const tagDisplay = document.getElementById('tags')

        const smallScore = document.getElementById('smallScore')
        const bigScore = document.getElementById('bigScore')
    
        updateLeftInfo()
    
        document.title = `Ante ${runUtilities.run.ante} - Balatro Web Port`
    
        rerollButton.hidden = true
    
        const findVoucher = runUtilities.inventory.vouchers.find(voucher => voucher.id === 14)
    
        if (findVoucher) {
    
            rerollButton.hidden = false
            rerollButton.disabled = false
    
            updateVoucherView(rerollButton)
    
            rerollButton.addEventListener('click', () => {
    
                const hasCreditCard = runUtilities.inventory.jokers.some(j => j[0] == '12')
    
                if (runUtilities.run.money >= 10 || (hasCreditCard && runUtilities.run.money >= -10)) {
    
                    if (findVoucher.phase == 0 && !runUtilities.gameState.hasRerolled) {
    
                        const bossCont = [...blindsHolder.children][2]
                        bossCont.classList.add('hidden')
                        setTimeout(() => {
    
                            rerollBoss(bossCont)
                            bossCont.classList.remove('hidden')
                            
                            runUtilities.gameState.hasRerolled = true
                            runUtilities.run.money-=10
    
                            saveToLocal(runUtilities)
                            updateVoucherView(rerollButton)
    
                        }, 250)
    
                    } else if (findVoucher.phase == 1) {
    
                        const bossCont = [...blindsHolder.children][2]
                        bossCont.classList.add('hidden')
                        setTimeout(() => {
    
                            rerollBoss(bossCont)
                            bossCont.classList.remove('hidden')
                            runUtilities.gameState.hasRerolled = true
    
                            runUtilities.run.money-=10
    
                            saveToLocal(runUtilities)
                            updateVoucherView(rerollButton)
    
                        }, 250)
    
                    }
    
                    
                }
    
            })
    
            console.log(findVoucher.phase)
    
        }
    
        smallScore.innerText = new Intl.NumberFormat('en-US').format(anteBase)
        bigScore.innerText = new Intl.NumberFormat('en-US').format(anteBase*1.5)
    
    
        if (!runUtilities.gameState.boss) {
    
            rerollBoss(undefined)
            Object.assign(runUtilities, JSON.parse(localStorage.getItem('runInfo')))
    
        }
    
        document.getElementById('boss').style.borderColor = runUtilities.gameState.boss.color
        const bossTitle =  document.getElementById('bossTitle')
        bossTitle.innerText = runUtilities.gameState.boss.name
        bossTitle.style.backgroundColor = runUtilities.gameState.boss.color
        document.getElementById('bossCondition').innerText = runUtilities.gameState.boss.description
        document.getElementById('bossScore').innerText = new Intl.NumberFormat('en-US').format(anteBase*runUtilities.gameState.boss.scale)
        const bossReward = runUtilities.gameState.boss.id >= 23 ? '$$$$$$$$':'$$$$$'
        document.getElementById('bossReward').innerText = bossReward
        document.getElementById('bossBlindImg').src = '../' + runUtilities.gameState.boss.image
    
    
        document.getElementById('deckImg').src = `../assets/playCards/cards_b${runUtilities.run.deck.toString(16)}.png`
    
        const theCurrent = document.querySelector('.blind.current')
        theCurrent.classList.remove('current')
        theCurrent.querySelectorAll('button').forEach(btn => {
    
            btn.disabled = true
            
        })
        const getNewCurrent = [...blindsHolder.children][runUtilities.gameState.blindState]
        getNewCurrent.classList.add('current')
        getNewCurrent.querySelectorAll('button').forEach(btn => {
    
            btn.disabled = false
            
        })
    
        for (let i = 0; i < runUtilities.gameState.blindState; i++) {
    
            const skipped = [...blindsHolder.children][i]
            skipped.querySelector('.blindSelInfo').style.opacity = 0.5
            
        }
    
    
    
        document.querySelectorAll('.tagSelInfo').forEach((element, i) => {
    
            console.log(availableTags[tagRand[i]])
            const created = createTag(availableTags[tagRand[i]].info, false)
    
            if (availableTags[tagRand[i]].id == 21) {
    
                fixSkipLayout(created)
    
            }
    
            if (availableTags[tagRand[i]].id == 13) {
    
                const infoText = created.querySelector('#handsForMoney')
                infoText.textContent = `$${runUtilities.stats.playingInfo.playedHands}`
    
            }
    
            if (availableTags[tagRand[i]].id == 14) {
    
                const infoText = created.querySelector('#discardsForMoney')
                infoText.textContent = `$${runUtilities.stats.playingInfo.lostDiscards}`
    
            }
    
            element.insertBefore(created, element.querySelector('.tagBtn'))
            
        })
    
        runUtilities.inventory.skipTags.forEach(tag => {
    
            const tagInfo = tagList.find(t => t.id == tag)
            const created = createTag(tagInfo.info, false)
    
            if (tagInfo.id == 21) {
    
                fixSkipLayout(created)
    
            }
    
            if (tagInfo.id == 13) {
    
                const infoText = created.querySelector('#handsForMoney')
                infoText.textContent = `$${runUtilities.stats.playingInfo.playedHands}`
    
            }
    
            if (tagInfo.id == 14) {
    
                const infoText = created.querySelector('#discardsForMoney')
                infoText.textContent = `$${runUtilities.stats.playingInfo.lostDiscards}`
    
            }
    
            tagDisplay.append(created)
            
        })

        document.querySelectorAll('.tagBtn').forEach((btn, id) => {
        
            btn.addEventListener('click', async () => {
        
                if (!btn.closest('.current')) return
        
                const blindsAtHolder = [...blindsHolder.children]
                const currentBlind = btn.closest('.blind.normal')
                const currentIndex = blindsAtHolder.findIndex(b => b == currentBlind)
                const tagInfo = availableTags[tagRand[id]]
        
                //Change blind
                console.log(blindsHolder, currentBlind, currentIndex)
                currentBlind.classList.remove('current')
                currentBlind.querySelectorAll('button').forEach(btn => {
        
                    btn.disabled = true
                    
                })
                currentBlind.querySelector('.skipMark').classList.remove('noSkip')
                runUtilities.gameState.blindState++
        
                //Save tag
                const created = createTag(tagInfo.info, false)
                tagDisplay.append(created)
                if (tagInfo.id == 21) {
        
                    fixSkipLayout(created)
        
                }
                runUtilities.inventory.skipTags.push(tagInfo.id)
                runUtilities.stats.playingInfo.skips++
                saveToLocal(runUtilities)
        
                //Play sound
                playSfx('tag')
        
                //Check update
                await checkTagUpdate().then(() => {
        
                    assignNewBlind()
                    saveToLocal(runUtilities)
        
                })
        
                function assignNewBlind () {
        
                    const newCurrent = blindsAtHolder[currentIndex+1]
                    newCurrent.classList.add('current')
                    newCurrent.querySelectorAll('button').forEach(btn => {
        
                        btn.disabled = false
                        
                    })
        
                }
        
            })
            
        })
        
        document.querySelectorAll('.blindBtn').forEach((btn, id) => {
        
            const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))
        
            btn.addEventListener('click', async () => {
        
                blindsHolder.classList.add('hidden')

                //Play sound
                playSfx('timpani')
                requestAnimationFrame(() => playSfx('tag'))

                runUtilities.run.round++

                sumAnimation(document.getElementById('round'), 1, runUtilities.run.round).then(() => {
        
                    saveToLocal(runUtilities)
                    //Go to play
        
                })
                
        
            })
            
        })

    }

}

function saveToLocal (runUtilities) {

    localStorage.setItem('runInfo', JSON.stringify(runUtilities))

}

function updateVoucherView (rerollButton) {

    const hasCreditCard = runUtilities.inventory.jokers.some(j => j[0] == '12')

    if (runUtilities.run.money >= 10 || (hasCreditCard && runUtilities.run.money >= -10)) {

        rerollButton.disabled = false

        if (findVoucher.phase == 0 && runUtilities.gameState.hasRerolled) {

            rerollButton.disabled = true
            
        }

    } else {

        rerollButton.disabled = true

    }

}

function fixSkipLayout (skipObj) {

    const runUtilities = JSON.parse(localStorage.getItem('runInfo'))

    const speed = localStorage.getItem('gameSpeed')

    const infoText = skipObj.querySelector('#skipsForMoney')
    infoText.textContent = `$${(runUtilities.stats.playingInfo.skips*5) + 5}`

}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function checkTagUpdate() {

    const runUtilities = JSON.parse(localStorage.getItem('runInfo'))
    const randomFromSeed = new Math.seedrandom(runUtilities.run.seed)

    const delaySpeed = localStorage.getItem('gameSpeed')

    const skipTags = runUtilities.inventory.skipTags
    const tagDisplay = document.getElementById('tags')
    const blindsHolder = document.querySelector('.blinds')

    await delay(delaySpeed);

    for (const id of skipTags) {

        let notUsed = true

        switch (id) {

            case 8:

                if (true) {

                    const bossCont = [...blindsHolder.children][2]

                    bossCont.classList.add('hidden')

                    await delay(delaySpeed/2)

                    rerollBoss(bossCont)

                    bossCont.classList.remove('hidden')

                    //Play sound
                    playRedeemed().then(() =>
                    playSfx('rerollBoss'))

                    runUtilities.gameState.hasRerolled = true
                    notUsed = false

                }
                break

            case 13:

                if (true) {

                    const toSum = runUtilities.stats.playingInfo.playedHands
                    runUtilities.run.money += toSum

                    await delay(delaySpeed/2)

                    playRedeemed().then(() => {

                        sumAnimation(document.getElementById('dollars'), toSum, runUtilities.run.money)
                        playSfx(`coin${Math.floor(randomFromSeed(runUtilities.run.money)*3)}`)

                    })

                    notUsed = false

                }
                break

            case 14:

                if (true) {

                    const toSum = runUtilities.stats.playingInfo.lostDiscards
                    runUtilities.run.money += toSum

                    await delay(delaySpeed/2)

                    playRedeemed().then(() => {

                        sumAnimation(document.getElementById('dollars'), toSum, runUtilities.run.money)
                        playSfx(`coin${Math.floor(randomFromSeed(runUtilities.run.money)*3)}`)

                    })

                    notUsed = false

                }
                break

            case 21:

                if (true) {

                    const toSum = runUtilities.stats.playingInfo.skips*5
                    runUtilities.run.money += toSum

                    await delay(delaySpeed/2)

                    sumAnimation(document.getElementById('dollars'), toSum, runUtilities.run.money)
                    //Play sound
                    playRedeemed().then(() =>
                    playSfx(`coin${Math.floor(randomFromSeed(runUtilities.run.money)*3)}`))

                    notUsed = false

                }
                break

            default:
                break

        }

        const tagsObtained = [...tagDisplay.children]
        const tagUsed = tagsObtained[skipTags.indexOf(id)]

        saveToLocal(runUtilities)

        console.log(notUsed, tagUsed)
        if (notUsed || !tagUsed) continue

        tagUsed.remove()
        runUtilities.inventory.skipTags = runUtilities.inventory.skipTags.filter(t => t !== id)
        saveToLocal(runUtilities)
        
    }

    async function playRedeemed () {

        playSfx('tagRedeemed')
        await delay(delaySpeed/2)

    }

}

export function rerollBoss (blindBoss) {

    const runUtilities = JSON.parse(localStorage.getItem('runInfo'))
    const randomFromSeed = new Math.seedrandom(runUtilities.run.seed)
    const anteBase = blindList[1][runUtilities.run.base][runUtilities.run.ante]

    console.log(randomFromSeed)

    let bossesToChoose = []

    getBossesOptions()

    runUtilities.gameState.playedBosses.forEach(blindId => {

        bossesToChoose = bossesToChoose.filter(b => b.id !== blindId)

    })

    console.log(bossesToChoose)

    if (bossesToChoose.length <= 0) {

        runUtilities.gameState.playedBosses = []
        if (!blindBoss) saveToLocal(runUtilities)
        getBossesOptions()

    }


    runUtilities.gameState.boss = bossesToChoose[Math.floor(randomFromSeed()*bossesToChoose.length)]
    runUtilities.gameState.playedBosses.push(bossesToChoose.indexOf(runUtilities.gameState.boss))
    if (!blindBoss) saveToLocal(runUtilities)
    console.log(runUtilities.gameState.boss, runUtilities.gameState.playedBosses)

    if (!blindBoss) return

    blindBoss.style.borderColor = runUtilities.gameState.boss.color
    const bossTitle =  blindBoss.querySelector('#bossTitle')
    bossTitle.innerText = runUtilities.gameState.boss.name
    bossTitle.style.backgroundColor = runUtilities.gameState.boss.color
    blindBoss.querySelector('#bossCondition').innerText = runUtilities.gameState.boss.description
    blindBoss.querySelector('#bossScore').innerText = new Intl.NumberFormat('en-US').format(anteBase*runUtilities.gameState.boss.scale)
    console.log(anteBase)
    const bossReward = runUtilities.gameState.boss.id >= 23 ? '$$$$$$$$':'$$$$$'
    blindBoss.querySelector('#bossReward').innerText = bossReward
    blindBoss.querySelector('#bossBlindImg').src = '../' + runUtilities.gameState.boss.image


    function getBossesOptions () {

        if (runUtilities.run.ante%8 == 0 && runUtilities.run.ante !== 0) {

            bossesToChoose.push(...blindList[0][2])
            return

        }

        const calcAnte = runUtilities.run.ante <= 0 ? 1:runUtilities.run.ante

        for (let a = 0; a < calcAnte; a++) {

            bossesToChoose.push(...blindList[0][1][a])
            
        }

    }

}