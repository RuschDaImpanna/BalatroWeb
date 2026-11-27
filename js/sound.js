const musicChannels = [document.getElementById('music0'), document.getElementById('music1')]
const sfxChannels = [document.getElementById('sfx0'), document.getElementById('sfx1'), document.getElementById('sfx2')]

window.addEventListener('DOMContentLoaded', async () => {

    //Default music value
    if (!localStorage.getItem('track')) {

        localStorage.setItem('track', 0)

    }
    if (Date.now() - Number(localStorage.getItem("lastAlive")) > 2500 || !localStorage.getItem('trackTime')) {

        localStorage.setItem('trackTime', 0)

    }

    const track = localStorage.getItem('track')
    const time = localStorage.getItem('trackTime')


    //Set default volume
    if (!localStorage.getItem('volume')) {

        localStorage.setItem('volume', JSON.stringify([100, 80, 80]))

    }

    const volume = JSON.parse(localStorage.getItem('volume'))

    const master = volume[0] / 100
    const musicVol = volume[1] / 100
    const sfxVol = volume[2] / 100

    musicChannels.forEach(c => c.volume = master * musicVol)
    sfxChannels.forEach(c => c.volume = master * sfxVol)

    //Charge audio
    playMusic(track, time)


})

export function changeVolume () {

    const volume = JSON.parse(localStorage.getItem('volume'))

    const master = volume[0] / 100
    const musicVol = volume[1] / 100
    const sfxVol = volume[2] / 100

    musicChannels.forEach(c => c.volume = master * musicVol)
    sfxChannels.forEach(c => c.volume = master * sfxVol)

}

export function soundToClickClass (classTxt, sfx) {

    document.querySelectorAll(classTxt).forEach(e => { e.addEventListener('click', () => { playSfx(sfx) }) })

}
export function soundToHoverClass (classTxt, sfx) {

    document.querySelectorAll(classTxt).forEach(e => { e.addEventListener('mouseenter', () => {

        if (e.classList.contains('dragging')) return
        playSfx(sfx) 
        
    })})

}

export function playSfx (sfxName) {

    const available = sfxChannels.find(a => a.paused || a.ended)
    if (!available) return

    available.src = `../assets/sound/${sfxName}.wav`
    available.currentTime = 0
    available.play()

    available.addEventListener('ended', () => available.src = '')

}
function playMusic (trackName, trackTime) {

    const available = musicChannels.find(a => a.paused || a.ended)
    if (!available) return

    available.src = `../assets/sound/music${trackName}.wav`
    available.currentTime = trackTime
    available.play()

    //Save time for each frame
    available.addEventListener('timeupdate', () => {

        localStorage.setItem('trackTime', available.currentTime)

    })

}

setInterval(() => {

    const getDate = new Date

    localStorage.setItem("lastAlive", getDate.getTime())

}, 1000)