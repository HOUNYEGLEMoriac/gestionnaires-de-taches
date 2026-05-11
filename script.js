const bodyTag = document.querySelector('body')

if (bodyTag) {
    let draggedCard = null

    const addButton = bodyTag.querySelector('.add')
    const form = bodyTag.querySelector('.addModdle')
    const deleteButton = bodyTag.querySelector('.delete')

    function renumeroter() {
        const toutesLesTaches = bodyTag.querySelectorAll('.categorie_attente .attente_content, .categorie_encours .attente_content, .categorie_termine .attente_content')
        toutesLesTaches.forEach((card, index) => {
            card.querySelector('p').textContent = `Tâche #${index + 1}`
        })
    }

    function sauvegarder() {
        const taches = []
        const colonnes = bodyTag.querySelectorAll('.categorie_attente, .categorie_encours, .categorie_termine')
        colonnes.forEach(colonne => {
            const cards = colonne.querySelectorAll('.attente_content')
            cards.forEach(card => {
                taches.push({
                    numero: card.querySelector('p').textContent,
                    titre: card.querySelector('.title_content span').textContent,
                    description: card.querySelector('.desc_content span').textContent,
                    date: card.querySelector('.date_content span').textContent,
                    colonne: colonne.className.split(' ')[0],
                    statut: card.querySelector('.statut_label').textContent,
                    statutClass: card.querySelector('.statut_label').classList[1]
                })
            })
        })
        localStorage.setItem('taches', JSON.stringify(taches))
    }

    function creerCarte(data) {
        const card = document.createElement('div')
        card.classList.add('attente_content')
        card.setAttribute('draggable', 'true')
        card.innerHTML = `
            <p>${data.numero}</p>
            <p class="title_content">Titre : <span>${data.titre}</span></p>
            <p class="desc_content">Description : <span>${data.description}</span></p>
            <p class="date_content">Date : <span>${data.date}</span></p>
            <div class="attente_bottom">
                <span class="statut_label ${data.statutClass}">${data.statut}</span>
                <div class="attente_btn">
                    <button class="btn_supprimer"><i class="fa-solid fa-trash"></i></button>
                    <button class="btn_editer"><i class="fa-regular fa-pen-to-square"></i></button>
                </div>
            </div>
        `
        ajouterEvenementsDrag(card)
        ajouterEvenementsActions(card)
        return card
    }

    function charger() {
        const taches = JSON.parse(localStorage.getItem('taches') || '[]')
        taches.forEach(data => {
            const colonne = bodyTag.querySelector('.' + data.colonne)
            if (colonne) {
                const card = creerCarte(data)
                colonne.appendChild(card)
            }
        })
    }

    addButton.addEventListener('click', () => {
        form.classList.add('toogle')
    })

    form.addEventListener('submit', (e) => {
        e.preventDefault()

        const titre = document.getElementById('titre').value.trim()
        const description = document.getElementById('description').value.trim()
        const date = document.getElementById('Date').value

        if (!titre || !description || !date) return

        const taches = JSON.parse(localStorage.getItem('taches') || '[]')
        const numero = taches.length + 1

        const data = {
            numero: `Tâche #${numero}`,
            titre,
            description,
            date,
            colonne: 'categorie_attente',
            statut: 'En attente',
            statutClass: 'statut_attente'
        }

        const card = creerCarte(data)
        bodyTag.querySelector('.categorie_attente').appendChild(card)

        form.classList.remove('toogle')
        form.reset()
        sauvegarder()
    })

    deleteButton.addEventListener('click', () => {
        const toutesLesTaches = bodyTag.querySelectorAll('.attente_content')
        toutesLesTaches.forEach(tache => tache.remove())
        localStorage.removeItem('taches')
    })

    const colonnes = bodyTag.querySelectorAll('.categorie_attente, .categorie_encours, .categorie_termine')

    colonnes.forEach(colonne => {
        colonne.addEventListener('dragover', (e) => {
            e.preventDefault()
            colonne.classList.add('drag-over')
        })

        colonne.addEventListener('dragleave', () => {
            colonne.classList.remove('drag-over')
        })

        colonne.addEventListener('drop', (e) => {
            e.preventDefault()
            colonne.classList.remove('drag-over')

            if (draggedCard) {
                colonne.appendChild(draggedCard)

                const statut = colonne.getAttribute('data-status')
                const statutLabel = draggedCard.querySelector('.statut_label')

                statutLabel.className = 'statut_label'

                if (statut === 'En attente') {
                    statutLabel.classList.add('statut_attente')
                    statutLabel.textContent = 'En attente'
                } else if (statut === 'En cours') {
                    statutLabel.classList.add('statut_encours')
                    statutLabel.textContent = 'En cours'
                } else if (statut === 'Terminé') {
                    statutLabel.classList.add('statut_termine')
                    statutLabel.textContent = 'Terminé'
                }

                draggedCard = null
                sauvegarder()
            }
        })
    })

    function ajouterEvenementsDrag(card) {
        card.addEventListener('dragstart', () => {
            draggedCard = card
            setTimeout(() => card.classList.add('dragging'), 0)
        })

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging')
        })
    }

    function ajouterEvenementsActions(card) {
        const btnSupprimer = card.querySelector('.btn_supprimer')
        const btnEditer = card.querySelector('.btn_editer')

        btnSupprimer.addEventListener('click', () => {
            card.remove()
            renumeroter()
            sauvegarder()
        })

        btnEditer.addEventListener('click', () => {
            const titreSpan = card.querySelector('.title_content span')
            const descSpan = card.querySelector('.desc_content span')
            const dateSpan = card.querySelector('.date_content span')

            document.getElementById('titre').value = titreSpan.textContent
            document.getElementById('description').value = descSpan.textContent
            document.getElementById('Date').value = dateSpan.textContent

            card.remove()
            sauvegarder()
            form.classList.add('toogle')
        })
    }

    charger()
}