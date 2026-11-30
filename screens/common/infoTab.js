import deck from '../../json/standardDeck.json' with { type: 'json' }
import levels from '../../json/pokerLvls.json' with { type: 'json' }
import { soundToClickClass, soundToHoverClass } from '../../js/sound.js'
import { getHandCondition } from "../../screens/common/playHand.js"

async function getPopupInfo () {

    return await fetch(`../screens/common/infoTab.html`).then(r => r.text())

}

export const execute = async () => {

    const iFrameBlind = takeIframe()
    document.body.append(iFrameBlind)

    const popup = await getPopupInfo()

    Swal.fire({

        html: popup,
        showCloseButton: true,
        showConfirmButton: false,
        background: '#3C565E',
        customClass: {
            container: 'infoSwalContainer',
            popup: 'infoSwalPopup'
        },
        didOpen: () => {

            //Load SFX
            soundToClickClass('.swal2-container button', 'button')

            const runInfo = JSON.parse(localStorage.getItem('runInfo'))
            
            const modal = Swal.getPopup()

            //Menu top buttons
            const menuBtns = Array.from(modal.querySelector('.menuRun').children)
            const infoTab = modal.querySelector('.infoRun').children

            //Menu poker tab buttons
            const pokerBtns = Array.from(modal.querySelector('.pokerBtn').children)
            const pokerInfo = modal.querySelector('.pokerInfo').children

            //Find hand description stuff
            const info = modal.querySelector('#poker1')
            const handsL = modal.querySelector('#handsL')
            const handsR = modal.querySelector('#handsR')
            let handsPos = 0
            const infoDisplay = modal.querySelectorAll('.handInfoCards')

            //Find line of poker
            const pokerLvlsInventory = runInfo.inventory.pokerLvls
            const linesPoker = modal.querySelectorAll('.pokerHandLine')

            //Menu buttons functions
            menuBtns.forEach((element, index) => {

                element.addEventListener('click', () => {

                    openCorrespondingTab(index, infoTab, modal, 'appear')

                    menuBtns.find(e => e.classList.contains('selected')).classList.remove('selected')
                    element.classList.add('selected')

                })
                
            })
            pokerBtns.forEach((element, index) => {

                element.addEventListener('click', () => {

                    openCorrespondingTab(index, pokerInfo, modal, 'pokerAppear')

                    pokerBtns.find(e => e.classList.contains('selected')).classList.remove('selected')
                    element.classList.add('selected')

                })
                
            })

            //Scroll buttons functions
            info.addEventListener('scroll', () => {

                handsPos = updateByScroll(info)

                enableButtons (handsPos, info, handsR, handsL)

            })
            handsL.addEventListener('click', () => {

                handsPos = moveLeft (handsPos, info)

                enableButtons (handsPos, info, handsR, handsL)

            })
            handsR.addEventListener('click', () => {

                handsPos = moveRight (handsPos, info)

                enableButtons (handsPos, info, handsR, handsL)

            })

            //Lines level information
            soundToClickClass('.pokerHandLine', 'button')
            linesPoker.forEach((element, index) => {

                const lvlItem = pokerLvlsInventory[pokerLvlsInventory.length - 1 - index]

                const displays = {

                    lvlDisplay: modal.querySelectorAll(`#lvl${lvlItem.id}`),
                    timesDisplay: modal.querySelectorAll(`#times${lvlItem.id}`),
                    chipsDisplay: modal.querySelectorAll(`#chips${lvlItem.id}`),
                    multDisplay: modal.querySelectorAll(`#mult${lvlItem.id}`)

                }

                for (const [item, pairSet] of Object.entries(displays)){

                    const key = item.replace('Display', '')

                    for (const display of pairSet) {

                        if (typeof lvlItem[key] != 'undefined') {

                            display.textContent = display.textContent.replace(/##(.*?)##/, lvlItem[key])

                            continue

                        } else {

                            const names = {

                                'chips': 0,
                                'mult': 1

                            }

                            const value = levels[pokerLvlsInventory.length - 1 - index].info[0].initValues[names[key]]

                            display.textContent = display.textContent.replace(/##(.*?)##/, value)

                            continue

                        }
                        
                    }

                }

                //If click on the lines, go to description of hand
                element.addEventListener('click', () => {

                    openCorrespondingTab(1, pokerInfo, modal, 'pokerAppear')

                    pokerBtns.find(e => e.classList.contains('selected')).classList.remove('selected')
                    pokerBtns[1].classList.add('selected')

                    const itemsWidth = info.children[0].clientWidth * 1.125
                    info.scrollTo({ left: Math.abs(index - linesPoker.length+1) * itemsWidth, behavior: 'smooth' })

                })

            })

            //Display cards
            infoDisplay.forEach((element, index) => {

                placeHandCardsInfo(element, index)
                
            })

            //Scroll with keyboard too
            modal.addEventListener('keydown', (event) => {

                const keyName = event.key;

                if (keyName === 'ArrowLeft' || keyName.toLowerCase() === 'a') {

                    handsPos = moveLeft (handsPos, info)

                    enableButtons (handsPos, info, handsR, handsL)

                }
                if (keyName === 'ArrowRight' || keyName.toLowerCase() === 'd') {

                    handsPos = moveRight (handsPos, info)

                    enableButtons (handsPos, info, handsR, handsL)

                }
            
            })

            function updateByScroll (container) {

                let closestIndex = 0
                let closestDistance = Infinity
                const availableInfo = [...container.children].filter(i => i.style.display != 'none')

                availableInfo.forEach((child, index) => {

                    const distance = Math.abs(container.scrollLeft - child.offsetLeft)

                    if (distance < closestDistance) {

                        closestDistance = distance
                        closestIndex = index
                        
                    }

                })

                return closestIndex

            }
            function enableButtons (position, container, R, L) {

                const availableInfo = [...container.children].filter(i => i.style.display != 'none')

                if (position >= availableInfo.length -1) {

                    R.disabled = true
                    L.disabled = false

                } else if (position <= 0) {

                    L.disabled = true
                    R.disabled = false

                } else {

                    R.disabled = false
                    L.disabled = false

                }

            }

            function moveRight (position, container) {

                const availableInfo = [...container.children].filter(i => i.style.display != 'none')

                position = Math.min(position + 1, availableInfo.length - 1)
                container.scrollTo({ left: availableInfo[position].offsetLeft, behavior: 'smooth' })

                return position
                
            }
            function moveLeft (position, container) {

                const availableInfo = [...container.children].filter(i => i.style.display != 'none')

                position = Math.max(position - 1, 0)
                container.scrollTo({ left: availableInfo[position].offsetLeft, behavior: 'smooth' })

                return position

            }

            //Get blinds HTML to display
            iFrameBlind.addEventListener('load', () => {

                const blindCheck = modal.querySelector('#run1')
                const iframeDoc = iFrameBlind.contentDocument

                blindCheck.innerHTML = iframeDoc.querySelector('.blinds').innerHTML

                const blindBtns = blindCheck.querySelectorAll('button')

                blindBtns.forEach(e => e.remove())
                iFrameBlind.remove()

            })

            soundToHoverClass('.imgCardInfo', 'hoverCard')

        }


    })

    //CSS fix
    requestAnimationFrame(() => {

        document.body.classList.remove('swal2-height-auto')

    })

}



function openCorrespondingTab (i, tabs, swal, selection) {

    const current = swal.querySelector(`.${selection}`)

    current.classList.remove(selection)
    tabs[i].classList.add(selection) 

}

//Create HTML iFrame of ante.html to get blinds
function takeIframe () {

    const iFrameBlind = document.createElement('iframe')
    iFrameBlind.src = "../../screens/ante/ante.html"
    iFrameBlind.style.pointerEvents = 'none'
    iFrameBlind.style.position = 'absolute'
    iFrameBlind.style.opacity = 0

    return iFrameBlind

}

function placeHandCardsInfo (container, id) {

    const cond = getHandCondition(id);
    const cards = []
    const template = deck[0]

    function generateHighCard () {

        while (true){

            const charge = []
            const select = []

            //Fill with random cards
            generateHighSet(charge)

            //Check if straight
            if (!getHandCondition(4).check(charge, 0)) {

                const numbers = charge.map(c => Number(c.slice(1)))
                const target = numbers.includes(1) ? 1:Math.max(...numbers)

                select.push(...numbers.map(n => n === target))

                generateCards(charge, select)

                return
            }

        }

    }

    function generateHighSet (charge) {

        while (charge.length < 5) {

            //Check if no pair, flush or same value gets repeated
            const value = template[Math.floor(Math.random()*52)][1]
            if (!charge.includes(value) && !charge.some(c => c.slice(1) == value.slice(1)) && charge.filter(c => c.slice(0, 1) == value.slice(0, 1)).length <= 5) {

                charge.push(value)

            }

        }

    }

    function generatePairSet (count, templateValue, charge) {

        for (let i = 0; i < count; i++) {

            const pos = Math.floor(Math.random()*5)
            const value = templateValue[Math.floor(Math.random()*4)][1]
            
            if (charge.includes(value) || isNaN(Number(charge[pos]))) {

                i--
                continue

            }

            charge[pos] = value
            
        }

    }

    function generateStr8Set(charge) {

        const startValue = Math.floor(Math.random() * 10) + 1

        for (let i = 0; i < 5; i++) {

            const currentValue = ((startValue + i - 1) % 13) + 1
            const templateValues = template.filter(e => Number(e[1].slice(1)) == currentValue)
            const valueSelected = templateValues[Math.floor(Math.random() * templateValues.length)][1]

            if (charge.filter(c => c.slice(0, 1) == valueSelected.slice(0, 1)).length >= 5) {

                i--
                continue

            }

            charge.push(valueSelected)
        }
        
    }

    function generateFlushSet (charge) {

        const suit = charge[Math.floor(Math.random()*charge.length)].slice(0,1)

        charge.forEach(card => {

            charge[charge.indexOf(card)] = suit + card.slice(1)
            
        })

    }

    function fillEmpty (charge) {

        const empty = charge.filter(e => !isNaN(Number(e)))
        for (let e = 0; e < empty.length; e++) {

            const value = template[Math.floor(Math.random()*52)][1]

            if (charge.includes(value) || (charge.some(c => c.length > 1 && c.slice(1) == value.slice(1)))) {

                e--
                continue

            }

            charge[charge.indexOf(empty[e])] = value


        }

    }

    //All functions but high card
    const genFunctions = {

        generatePair: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = []

            const pairValue = Math.floor(Math.random()*13)+1
            const templateValue = template.filter(e => Number(e[1].slice(1)) == pairValue)
            
            //Select the pairs
            generatePairSet(2, templateValue, charge)

            //Check selected
            charge.forEach(card => select.push(isNaN(card)))

            //Find empty and fill with random cards
            fillEmpty(charge)

            generateCards(charge, select)

        },
        generateTwoPair: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = []

            const tpValues = []

            //Select the pairs
            for (let t = 0; t < 2; t++) {
                
                const pairValue = Math.floor(Math.random()*13)+1
                const templateValue = template.filter(e => Number(e[1].slice(1)) == pairValue)

                if (tpValues.includes(pairValue)) {

                    t--
                    continue

                }

                tpValues.push(pairValue)

                generatePairSet(2, templateValue, charge)
                
            }
            //Check selected
            charge.forEach(card => select.push(isNaN(card)));

            //Find empty and fill with random cards
            fillEmpty(charge)

            generateCards(charge, select)

        },
        generateThree: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = []

            const trioValue = Math.floor(Math.random()*13)+1
            const templateValue = template.filter(e => Number(e[1].slice(1)) == trioValue)

            //Select the trio
            generatePairSet(3, templateValue, charge)

            //Check selected
            charge.forEach(card => select.push(isNaN(card)))

            //Find empty and fill with random cards
            fillEmpty(charge)

            generateCards(charge, select)

        },
        generateStraight: () => {

            while (true) {

                const charge = []
                const select = [true, true, true, true, true]

                //Generate straight
                generateStr8Set(charge)

                //Check if flush
                if (!getHandCondition(5).check(charge, 0)) {

                    generateCards(charge, select)
                    
                    return

                }

            }

        },
        generateFlush: () => {

            const charge = []
            const select = [true, true, true, true, true]

            //Generate random
            generateHighSet(charge)

            //Generate flush
            generateFlushSet(charge)

            generateCards(charge, select)

        },
        generateHouse: () => {

            while (true) {

                const charge = [0, 1, 2, 3, 4]
                const select = [true, true, true, true, true]

                const pairValue = Math.floor(Math.random()*13)+1
                const pairTemplateValue = template.filter(e => Number(e[1].slice(1)) == pairValue)

                let trioValue

                //Check pair and trio is the same
                while (!trioValue || trioValue == pairValue) {

                    trioValue = Math.floor(Math.random()*13)+1

                }

                const trioTemplateValue = template.filter(e => Number(e[1].slice(1)) == trioValue)

                //Select the pairs
                generatePairSet(2, pairTemplateValue, charge)

                //Select the trio
                generatePairSet(3, trioTemplateValue, charge)

                //Check if flush
                if (!getHandCondition(5).check(charge, 0)) {

                    generateCards(charge, select)
                    
                    return

                }

            }

        },
        generateFour: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = []

            const fourValue = Math.floor(Math.random()*13)+1
            const templateValue = template.filter(e => Number(e[1].slice(1)) == fourValue)

            //Select the four
            generatePairSet(4, templateValue, charge)

            //Check selected
            charge.forEach(card => select.push(isNaN(card)))

            //Find empty and fill with random cards
            fillEmpty(charge)

            generateCards(charge, select)

        },
        generateStr8Flush: () => {

            const charge = []
            const select = [true, true, true, true, true]

            //Generate straight
            generateStr8Set(charge)

            //Generate flush
            generateFlushSet(charge)

            generateCards(charge, select)

        },
        generateFive: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = [true, true, true, true, true]

            const fourValue = Math.floor(Math.random()*13)+1
            const templateValue = template.filter(e => Number(e[1].slice(1)) == fourValue)

            //Select the five by doing four
            generatePairSet(4, templateValue, charge)

            charge[charge.findIndex(c => !isNaN(c))] = charge.filter(c => isNaN(c))[Math.floor(Math.random()*4)]

            generateCards(charge, select)

        },
        generateFlushHouse: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = [true, true, true, true, true]

            const pairValue = Math.floor(Math.random()*13)+1
            const pairTemplateValue = template.filter(e => Number(e[1].slice(1)) == pairValue)

            let trioValue

            //Check pair and trio is the same
            while (!trioValue || trioValue == pairValue) {

                trioValue = Math.floor(Math.random()*13)+1

            }

            const trioTemplateValue = template.filter(e => Number(e[1].slice(1)) == trioValue)

            //Select the pairs
            generatePairSet(2, pairTemplateValue, charge)

            //Select the trio
            generatePairSet(3, trioTemplateValue, charge)

            //Make it flush
            generateFlushSet(charge)

            generateCards(charge, select)

        },
        generateFiveFlush: () => {

            const charge = [0, 1, 2, 3, 4]
            const select = [true, true, true, true, true]

            const fourValue = Math.floor(Math.random()*13)+1
            const templateValue = template.filter(e => Number(e[1].slice(1)) == fourValue)

            //Select the five by doing four
            generatePairSet(4, templateValue, charge)

            charge[charge.findIndex(c => !isNaN(c))] = charge.filter(c => isNaN(c))[Math.floor(Math.random()*4)]

            //Make it flush
            generateFlushSet(charge)

            generateCards(charge, select)

        }

    }
    
    if (!cond) {

        generateHighCard()

    } else {

        genFunctions[cond.generate]()

    }

    function generateCards (onCharge, selected){

        onCharge.forEach((card, index) => {

            const container = document.createElement('div')
            container.classList.add('cardInfoCont')

            container.style.position = 'relative'
            container.style.width = '100%'
            container.style.aspectRatio = '14 / 19'

            if (!selected[index]) {

                container.style.margin = '7px'
                
                container.style.width = 'calc(100% - 14px)'

            }

                const bgImg = document.createElement('img')
                bgImg.classList.add('imgCardInfo')
                bgImg.src = `../assets/playCards/cards_e0.png`

                const valueImg = document.createElement('img')
                valueImg.classList.add('imgCardInfo')
                valueImg.src = `../assets/playCards/cards_${card}.png`

                valueImg.style.position = 'absolute'
                valueImg.style.inset = 0

            container.append(bgImg, valueImg)

            cards.push(container)
            
        });

    }

    cards.forEach(card => {

        container.appendChild(card)
        
    });

}