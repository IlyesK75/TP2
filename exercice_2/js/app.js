const urlCoefficients = 'http://localhost:8080/data_cdp_k.php'
const urlForces = 'http://localhost:8080/definition_forces.php'
const formulaire = document.getElementById('formCalcul')
const flap = document.getElementById('flap')
const mach = document.getElementById('mach')
const cl = document.getElementById('cl')
const resultatCD = document.getElementById('resultatCD')
const definitionForces = document.getElementById('definitionForces')
let coefficients = null

fetch(urlCoefficients)
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error('Impossible de récupérer les coefficients.')
    }
    return reponse.json()
  })
  .then(function (donnees) {
    coefficients = donnees.data_cdp_k
  })
  .catch(function (erreur) {
    resultatCD.textContent = erreur.message
  })

fetch(urlForces)
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error('Impossible de récupérer les définitions.')
    }
    return reponse.json()
  })
  .then(function (donnees) {
    definitionForces.textContent = ''

    donnees.definition_forces.forEach(function (element) {
      const bloc = document.createElement('div')
      const titre = document.createElement('h3')
      const texte = document.createElement('p')

      bloc.className = 'force'
      titre.className = 'h6'
      titre.textContent = element.force
      texte.textContent = element.definition

      bloc.appendChild(titre)
      bloc.appendChild(texte)
      definitionForces.appendChild(bloc)
    })
  })
  .catch(function (erreur) {
    definitionForces.textContent = erreur.message
  })

function calculerCD (positionFlap, nombreMach, coefficientPortance) {
  let index = 0

  if (positionFlap === 20) {
    index = 1
  } else if (positionFlap === 45) {
    index = 2
  }
  const cdp = coefficients.cdp[index]
  const k = coefficients.k[index]
  const clCarre = coefficientPortance * coefficientPortance
  let cdComp = 0

  if (nombreMach > 0.60 && nombreMach <= 0.78) {
    cdComp = (0.0508 - 0.1748 * nombreMach + 0.1504 * nombreMach * nombreMach) * clCarre
  } else if (nombreMach > 0.78 && nombreMach <= 0.85) {
    cdComp = (-99.3434 + 380.888 * nombreMach - 486.8 * nombreMach * nombreMach + 207.408 * nombreMach * nombreMach * nombreMach) * clCarre
  }

  return cdp + k * clCarre + cdComp
}

function validerChamp (champ, condition) {
  if (condition) {
    champ.classList.remove('is-invalid')
    champ.classList.add('is-valid')
    return true
  }

  champ.classList.remove('is-valid')
  champ.classList.add('is-invalid')
  return false
}

formulaire.addEventListener('submit', function (event) {
  event.preventDefault()

  const positionFlap = Number(flap.value)
  const nombreMach = Number(mach.value)
  const coefficientPortance = Number(cl.value)

  const flapValide = flap.value !== '' && [0, 20, 45].includes(positionFlap)
  const machValide = mach.value !== '' && Number.isFinite(nombreMach) && nombreMach >= 0 && nombreMach <= 0.85
  const clValide = cl.value !== '' && Number.isFinite(coefficientPortance) && coefficientPortance >= 0.2 && coefficientPortance <= 1.2

  const flapCorrect = validerChamp(flap, flapValide)
  const machCorrect = validerChamp(mach, machValide)
  const clCorrect = validerChamp(cl, clValide)
  const formulaireValide = flapCorrect && machCorrect && clCorrect

  if (!formulaireValide) {
    resultatCD.textContent = 'Veuillez corriger les champs en rouge.'
    return
  }

  if (coefficients === null) {
    resultatCD.textContent = 'Les coefficients ne sont pas encore disponibles. Réessayez.'
    return
  }

  const resultat = calculerCD(positionFlap, nombreMach, coefficientPortance)
  resultatCD.textContent = 'Coefficient de traînée (CD) : ' + resultat.toFixed(5)
})
