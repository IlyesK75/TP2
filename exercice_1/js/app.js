const urlParametres = 'http://localhost:8080/params_grille_nombres.php'
const contenu = document.getElementById('contenu')

fetch(urlParametres)
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error('Impossible de récupérer les paramètres.')
    }
    return reponse.json()
  })
  .then(function (donnees) {
    const parametres = donnees.parametres_tableau
    const colonnes = parametres.nombre_colonnes
    const lignes = parametres.nombre_lignes
    const minimum = parametres.plage_nombres_aleatoires.nombre_minimum
    const maximum = parametres.plage_nombres_aleatoires.nombre_maximum
    const nombreBase = parametres.nombre_base
    const grille = document.createElement('table')
    const corps = document.createElement('tbody')
    let nombreSuperieur = 0

    grille.id = 'grilleNombres'

    for (let i = 0; i < lignes; i++) {
      const ligne = document.createElement('tr')

      for (let j = 0; j < colonnes; j++) {
        const cellule = document.createElement('td')
        const nombre = _.random(minimum, maximum)

        cellule.textContent = nombre

        if (nombre > nombreBase) {
          cellule.style.backgroundColor = parametres.couleur_fond_cellule
          cellule.style.color = parametres.couleur_texte_cellule
          nombreSuperieur++
        }

        ligne.appendChild(cellule)
      }

      corps.appendChild(ligne)
    }

    grille.appendChild(corps)
    contenu.textContent = ''
    contenu.appendChild(grille)

    const resultat = document.createElement('p')
    resultat.id = 'nombreCellules'
    resultat.textContent = 'Nombre de cellules ayant un nombre supérieur à ' + nombreBase + ' : ' + nombreSuperieur
    contenu.appendChild(resultat)
  })
  .catch(function (erreur) {
    contenu.textContent = erreur.message
  })
