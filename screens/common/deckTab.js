async function getPopupInfo () {

    return await fetch(`../screens/common/deckTab.html`).then(r => r.text())

}

export const execute = async () => {

    const popup = await getPopupInfo()

    Swal.fire({

        title: "Deck",
        html: popup,
        text: "You clicked the button!",
        didOpen: () => {


        },
        showCloseButton: true,
        showConfirmButton: false,
        showCancelButton: true,
        cancelButtonText: 'Close',
        cancelButtonColor: '#F3AD16',
        background: '#3C565E',
        customClass: {
            container: 'deckSwalContainer',
            popup: 'deckSwalPopup'
        },

    })

}