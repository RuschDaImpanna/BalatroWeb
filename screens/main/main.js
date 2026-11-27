import { changeScreen } from '../../js/game.js';
import { settingsSwal, collectionSwal } from '../common/extraSwal.js'
import { movingCard } from '../common/movingCards.js'
import { soundToHoverClass, soundToClickClass } from '../../js/sound.js'

export const screen = {

    title: 'Title Screen - Balatro Web Port',

    favicon: 'assets/misc/ui_1.png',

    css: [
        'screens/main/main.css',
        'screens/common/cardStyles.css',
        'screens/common/settings_collection.css'
    ],

    bg: 'radial-gradient(circle,rgba(120, 205, 255, 1) 0%, rgba(33, 109, 176, 1) 25%, rgba(223, 37, 37, 1) 75%, rgba(133, 10, 10, 1) 100%)',

    async onLoad() {

        const decksContImg = document.querySelector('#screen .dragSlot')

        movingCard(decksContImg, true)
        soundToClickClass('button', 'button')
        soundToHoverClass('.cardImgWrapper', 'hoverCard')

        document.getElementById('playBtn').addEventListener('click', () => { changeScreen('deck', 'fade', false) })
        document.getElementById('settingsBtn').addEventListener('click', settingsSwal)
        document.getElementById('collectionBtn').addEventListener('click', collectionSwal)

    }

}