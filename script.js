const number = document.querySelector('#number')
const result = document.querySelector('#result')
const wizard = document.querySelector('#wizard')
const wizardImage = document.querySelector('#wizard-image')
const wizardHitbox = document.querySelector('#wizard-hitbox')
const error = document.querySelector('#error')
const range = document.querySelector('#range')
const settings = document.querySelector('#settings')
const settingsForm = document.querySelector('#settings-form')
const minInput = document.querySelector('#min')
const maxInput = document.querySelector('#max')
const thinkingInput = document.querySelector('#thinking')
const officialInput = document.querySelector('#official')
const delayInput = document.querySelector('#delay')
const settingsError = document.querySelector('#settings-error')
const sequence = document.querySelector('#sequence')
const filter = document.querySelector('#filter')
const stars = document.querySelector('#stars')
const numberForm = document.querySelector('#number-form')
const mobileInput = window.matchMedia('(pointer: coarse)')
const sampleSize = 100
const laughs = ['Hihihi !', 'Ahahah !', 'Hahaha !', 'Héhéhé !', 'Hohoho !']

let min = 1
let max = 6457
let thinking = true
let official = false
let delay = 0.5
let timeout
let pendingNumberInput = false
let touchNumberInput = false
let waitingForMobileValidation = false
let mobileValidationTimeout
let numberFocusViewportHeight = 0
let numberKeyboardWasOpen = false
let currentPose = 'idle'
let currentMessage = 'À toi de jouer !'
let laughIndex = 0
let laughTimeout
let laughing = false
let values = []

function isMultipleOf3(val) {
  return !(val % 3)
}

function isMultipleOf5(val) {
  return !(val % 5)
}

function isMultipleOf3And5(val) {
  return isMultipleOf3(val) && isMultipleOf5(val)
}

function getDivisibilityResult(val, useOfficial = true) {
  if (isMultipleOf3And5(val)) return useOfficial ? 'Pattatras' : 'Abracadabra'
  if (isMultipleOf3(val)) return useOfficial ? 'Patte' : 'Abra'
  if (isMultipleOf5(val)) return useOfficial ? 'Tatras' : 'Cadabra'
  return String(val)
}

function displayWizardPose(pose) {
  wizard.className = `wizard ${pose}`
  wizardImage.src = `magicien.svg#${pose}`
}

function updateWizardPose(pose) {
  currentPose = pose
  if (!laughing) displayWizardPose(pose)
}

function updateWizardMessage(message) {
  currentMessage = message
  if (!laughing) result.textContent = message
}

function restoreWizardAfterLaugh() {
  laughing = false
  displayWizardPose(currentPose)
  result.textContent = currentMessage
}

function makeWizardLaugh() {
  clearTimeout(laughTimeout)
  laughing = true
  displayWizardPose('laughing')
  result.textContent = laughs[laughIndex]
  laughIndex = (laughIndex + 1) % laughs.length
  laughTimeout = setTimeout(restoreWizardAfterLaugh, 1000)
}

function getRandomInteger(lower, upper) {
  return Math.floor(Math.random() * (upper - lower + 1)) + lower
}

function getRandomStarSize(index) {
  if (index % 8 === 0) return getRandomInteger(32, 48)
  if (index % 3 === 0) return getRandomInteger(16, 31)
  return getRandomInteger(4, 15)
}

function launchStarExplosion() {
  stars.replaceChildren()
  const bounds = wizard.getBoundingClientRect()
  const startX = bounds.left + bounds.width * 279 / 320
  const startY = bounds.top + bounds.height * 69 / 350
  const colors = ['#e2a840', '#f1c96a', '#c5a5ee', '#9275c9']
  const count = 144

  const fragment = document.createDocumentFragment()

  for (let i = 0; i < count; i++) {
    const star = document.createElement('span')
    const angle = i * Math.PI * 2 / count + Math.random() * 0.15
    const starSize = getRandomStarSize(i)
    const directionX = Math.cos(angle)
    const directionY = Math.sin(angle)
    const edgeX = directionX > 0 ? window.innerWidth - startX : startX
    const edgeY = directionY > 0 ? window.innerHeight - startY : startY
    const maxDistance = Math.min(edgeX / Math.abs(directionX), edgeY / Math.abs(directionY))
    const distance = maxDistance * (0.25 + Math.random() * 0.7)
    const x = Math.max(starSize / 2, Math.min(window.innerWidth - starSize / 2, startX + directionX * distance))
    const y = Math.max(starSize / 2, Math.min(window.innerHeight - starSize / 2, startY + directionY * distance))
    star.className = 'star'
    star.style.left = `${startX}px`
    star.style.top = `${startY}px`
    star.style.setProperty('--x', `${x - startX}px`)
    star.style.setProperty('--y', `${y - startY}px`)
    star.style.setProperty('--angle', `${getRandomInteger(-90, 90)}deg`)
    star.style.setProperty('--size', `${starSize}px`)
    star.style.setProperty('--color', colors[i % colors.length])
    fragment.append(star)
    star.addEventListener('animationend', () => star.remove(), { once: true })
  }

  stars.append(fragment)
}

function displayNumberResult(val) {
  const text = getDivisibilityResult(val, official)
  updateWizardMessage(`${text} !`)
  updateWizardPose('result')
  if (isMultipleOf3And5(val)) launchStarExplosion()
}

function handleNumberInput() {
  clearTimeout(mobileValidationTimeout)
  waitingForMobileValidation = false
  pendingNumberInput = false
  clearTimeout(timeout)
  stars.replaceChildren()
  error.textContent = ''

  if (number.value === '') {
    updateWizardMessage('À toi de jouer !')
    updateWizardPose('idle')
    if (number.validity.badInput) error.textContent = 'Entre un nombre entier.'
    return
  }

  const val = number.valueAsNumber

  if (!Number.isSafeInteger(val) || val < min || val > max) {
    error.textContent = `Entre un entier entre ${min} et ${max}.`
    updateWizardMessage('Réessaie !')
    updateWizardPose('idle')
    return
  }

  if (!thinking || delay === 0) {
    displayNumberResult(val)
    return
  }

  updateWizardMessage('Hmm !')
  updateWizardPose('thinking')
  timeout = setTimeout(() => displayNumberResult(val), delay * 1000)
}

function usesMobileNumberInput() {
  return touchNumberInput || mobileInput.matches ||
    navigator.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
}

function rememberNumberPointer(event) {
  touchNumberInput = event.pointerType === 'touch'
}

function getVisibleViewportHeight() {
  const viewport = window.visualViewport
  return viewport ? viewport.height * viewport.scale : window.innerHeight
}

function isNumberKeyboardOpen() {
  return numberFocusViewportHeight - getVisibleViewportHeight() > 90
}

function prepareMobileNumberInput() {
  if (!usesMobileNumberInput()) return

  clearTimeout(mobileValidationTimeout)
  clearTimeout(timeout)
  waitingForMobileValidation = false
  numberFocusViewportHeight = Math.max(window.innerHeight, getVisibleViewportHeight())
  numberKeyboardWasOpen = false

  if (currentPose === 'thinking') {
    updateWizardMessage('À toi de jouer !')
    updateWizardPose('idle')
  }
  stars.replaceChildren()
}

function handleNumberTyping() {
  if (!usesMobileNumberInput()) {
    handleNumberInput()
    return
  }

  pendingNumberInput = true
  waitingForMobileValidation = false
  clearTimeout(mobileValidationTimeout)
  clearTimeout(timeout)
  stars.replaceChildren()
  error.textContent = ''
  updateWizardMessage('À toi de jouer !')
  updateWizardPose('idle')
}

function scheduleMobileNumberResult() {
  clearTimeout(mobileValidationTimeout)
  if (!waitingForMobileValidation || isNumberKeyboardOpen()) return

  mobileValidationTimeout = setTimeout(() => {
    if (waitingForMobileValidation && pendingNumberInput && !isNumberKeyboardOpen()) {
      handleNumberInput()
    }
  }, 180)
}

function validateMobileNumberInput() {
  if (!pendingNumberInput) return

  waitingForMobileValidation = true
  scheduleMobileNumberResult()
}

function submitNumberInput(event) {
  event.preventDefault()
  if (!usesMobileNumberInput()) return

  number.blur()
  validateMobileNumberInput()
}

function handleNumberKeyboard(event) {
  if (usesMobileNumberInput() && event.key === 'Enter') {
    submitNumberInput(event)
  }
}

function handleNumberChange() {
  if (!pendingNumberInput || !usesMobileNumberInput()) return

  number.blur()
  validateMobileNumberInput()
}

function handleKeyboardViewportResize() {
  if (!usesMobileNumberInput()) return
  if (document.activeElement !== number && !waitingForMobileValidation) return

  if (isNumberKeyboardOpen()) {
    numberKeyboardWasOpen = true
    clearTimeout(mobileValidationTimeout)
    return
  }

  if (numberKeyboardWasOpen) {
    numberKeyboardWasOpen = false
    if (document.activeElement === number) number.blur()
    validateMobileNumberInput()
  } else if (waitingForMobileValidation) {
    scheduleMobileNumberResult()
  }
}

function fillInputWithRandomNumber() {
  number.value = getRandomInteger(min, max)

  if (usesMobileNumberInput() && (document.activeElement === number || waitingForMobileValidation)) {
    pendingNumberInput = true
    number.blur()
    validateMobileNumberInput()
    return
  }

  handleNumberInput()
}

function updateReflectionDelayInput() {
  delayInput.disabled = !thinkingInput.checked
}

function fillSettingsForm() {
  minInput.value = min
  maxInput.value = max
  thinkingInput.checked = thinking
  officialInput.checked = official
  delayInput.value = delay
  settingsError.textContent = ''
  updateReflectionDelayInput()
}

function openSettingsDialog() {
  fillSettingsForm()
  settings.showModal()
}

function resetSettingsForm() {
  minInput.value = 1
  maxInput.value = 6457
  thinkingInput.checked = true
  officialInput.checked = false
  delayInput.value = 0.5
  settingsError.textContent = ''
  updateReflectionDelayInput()
}

function validateSettingsValues(newMin, newMax, newDelay) {
  if (
    !Number.isSafeInteger(newMin) ||
    !Number.isSafeInteger(newMax) ||
    newMin < 1 ||
    newMin > newMax
  ) {
    return 'Le minimum doit être positif et inférieur ou égal au maximum.'
  }
  if (newMax - newMin + 1 > 100000) {
    return 'La plage ne doit pas dépasser 100 000 valeurs.'
  }
  if (
    !delayInput.disabled &&
    (!Number.isFinite(newDelay) || newDelay < 0 || newDelay > 10)
  ) {
    return 'Le délai doit être compris entre 0 et 10 secondes.'
  }
  return ''
}

function applySettingsFromForm(event) {
  event.preventDefault()
  const newMin = minInput.valueAsNumber
  const newMax = maxInput.valueAsNumber
  const newDelay = delayInput.valueAsNumber
  const message = validateSettingsValues(newMin, newMax, newDelay)

  if (message) {
    settingsError.textContent = message
    return
  }

  if (min !== newMin || max !== newMax) values = []
  min = newMin
  max = newMax
  thinking = thinkingInput.checked
  official = officialInput.checked
  if (!delayInput.disabled) delay = newDelay
  number.min = min
  number.max = max
  range.textContent = `${min} à ${max}`
  settings.close()
  handleNumberInput()
}

function shuffleNumberList(numbers) {
  for (let i = numbers.length - 1; i > 0; i--) {
    const randomIndex = getRandomInteger(0, i)
    const currentNumber = numbers[i]
    numbers[i] = numbers[randomIndex]
    numbers[randomIndex] = currentNumber
  }
  return numbers
}

function generateRandomNumberSample() {
  const numbers = Array.from({ length: max - min + 1 }, (_, index) => min + index)
  return shuffleNumberList(numbers)
    .map(val => ({ val, result: getDivisibilityResult(val) }))
    .slice(0, sampleSize)
    .sort((a, b) => a.val - b.val)
}

function matchesSelectedDivisibilityFilter(val) {
  if (filter.value === '3') return isMultipleOf3(val)
  if (filter.value === '5') return isMultipleOf5(val)
  if (filter.value === 'both') return isMultipleOf3And5(val)
  if (filter.value === 'none') return !isMultipleOf3(val) && !isMultipleOf5(val)
  return true
}

function getDivisibilityIcon(checked) {
  const path = checked ? 'M5 12l4 4L19 6' : 'M6 6l12 12M18 6L6 18'
  return `
    <svg class="check${checked ? '' : ' no'}" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2.2" stroke-linecap="round"
      stroke-linejoin="round" role="img" aria-label="${checked ? 'Oui' : 'Non'}">
      <path d="${path}"/>
    </svg>
  `
}

function displayFilteredNumberSample() {
  const filtered = values.filter(item => matchesSelectedDivisibilityFilter(item.val))
  const rows = filtered.map(item => `
    <tr>
      <td>${item.val}</td>
      <td>${getDivisibilityIcon(isMultipleOf3(item.val))}</td>
      <td>${getDivisibilityIcon(isMultipleOf5(item.val))}</td>
      <td>${item.result}</td>
    </tr>
  `).join('')

  document.querySelector('#sequence-results').innerHTML = rows || '<tr><td colspan="4">Aucune valeur correspondante.</td></tr>'
  document.querySelector('.results-table').scrollTop = 0
}

function refreshRandomNumberSample() {
  values = generateRandomNumberSample()
  document.querySelector('#sequence-range').textContent = `De ${min} à ${max}`
  displayFilteredNumberSample()
}

function openNumberSampleDialog() {
  if (!values.length) refreshRandomNumberSample()
  else displayFilteredNumberSample()
  sequence.showModal()
}

function closeNumberSampleDialog() {
  sequence.close()
}

wizardHitbox.addEventListener('click', makeWizardLaugh)
number.addEventListener('pointerdown', rememberNumberPointer)
number.addEventListener('focus', prepareMobileNumberInput)
number.addEventListener('input', handleNumberTyping)
number.addEventListener('change', handleNumberChange)
number.addEventListener('blur', validateMobileNumberInput)
number.addEventListener('keydown', handleNumberKeyboard)
numberForm.addEventListener('submit', submitNumberInput)
window.visualViewport?.addEventListener('resize', handleKeyboardViewportResize)
window.addEventListener('resize', handleKeyboardViewportResize)
document.querySelector('#random').addEventListener('click', fillInputWithRandomNumber)
thinkingInput.addEventListener('change', updateReflectionDelayInput)
document.querySelector('#open-settings').addEventListener('click', openSettingsDialog)
document.querySelector('#reset').addEventListener('click', resetSettingsForm)
settingsForm.addEventListener('submit', applySettingsFromForm)
document.querySelector('#open-sequence').addEventListener('click', openNumberSampleDialog)
document.querySelector('#refresh-sequence').addEventListener('click', refreshRandomNumberSample)
filter.addEventListener('change', displayFilteredNumberSample)
document.querySelector('#close-sequence').addEventListener('click', closeNumberSampleDialog)
