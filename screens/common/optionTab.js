import { settingsSwal, collectionSwal } from "../../screens/common/extraSwal.js"
import { changeScreen } from "../../js/game.js";
import { soundToClickClass } from '../../js/sound.js'

export const execute = (optionBtn) => {

    optionBtn.addEventListener('click', () => {

        let optionSel

        Swal.fire({

            html: (`

                <div class="menuOptSwal">

                    <ul id="menuList">

                        <li>
                        
                            <button type="button" id="opt0Btn">Settings</button>

                        </li>

                        <li>
                        
                            <button type="button" id="opt1Btn">New Run</button>

                        </li>

                        <li>
                        
                            <button type="button" id="opt2Btn">Main Menu</button>

                        </li>

                        <li>
                        
                            <button type="button" id="opt3Btn">Collection</button>

                        </li>

                    </ul>

                </div>
                
                `),
            showCloseButton: true,
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: 'Close',
            cancelButtonColor: '#F3AD16',
            background: '#3C565E',
            didOpen: () => {

                //Load SFX
                soundToClickClass('.swal2-container button', 'button')

                const listBtns = [...document.getElementById('menuList').children]

                listBtns.forEach((btn, i) => {

                    btn.addEventListener('click', () => {

                        optionSel = i
                        Swal.close()

                    })
                    
                })

                requestAnimationFrame(() => {

                    document.body.classList.remove('swal2-height-auto')

                })

            },
            customClass: {
                container: 'optionSwalContainer',
                popup: 'optionSwalPopup'
            }

        }).then(r => {

            const root = document.documentElement

            switch (optionSel){

                case 0:
                    settingsSwal()
                    break
                case 1:
                    root.style.setProperty('--openColor', '#B8E0AD')
                    root.style.setProperty('--closeColor', '#850A0A')
                    changeScreen('deck', 'curtain', false)
                    break
                case 2:
                    root.style.setProperty('--openColor', '#B8E0AD')
                    root.style.setProperty('--closeColor', '#850A0A')
                    changeScreen('main', 'curtain', false)
                    break
                case 3:
                    collectionSwal()
                    break
                default:
                    break

            }

        })

    })

}