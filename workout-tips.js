const tips = [
	{
		title: 'Execução e progressão',
		text: 'Aqueça por 3–5 min antes da força. Nas duas primeiras semanas, faça 2 séries por exercício se estiver retomando. Depois, use o volume indicado; mantenha 1–3 repetições em reserva e descanse 60–120 s ou mais se precisar. Ao atingir o topo das repetições com boa técnica em todas as séries, aumente gradualmente a resistência. Registre faixa, repetições e esforço.'
	},
	{
		title: 'Faixas e segurança',
		text: 'Verde: cerca de 4,5–16 kg; amarela: 14–27 kg; preta: 18–36 kg. A força varia com o alongamento: escolha pela dificuldade real e confira o kit. Verifique a faixa, a barra e os pontos de apoio; não prenda em móveis instáveis nem perto de bordas cortantes. Pare se houver dor aguda, tontura ou mal-estar.'
	},
	{
		title: 'Alimentação e recuperação',
		text: 'Priorize calorias próximas da manutenção e evite cortes agressivos. Cerca de 100 g de proteína ao dia é uma referência geral para adulto saudável. Acompanhe a média do peso e meça a cintura semanalmente. O pump é temporário e a gordura abdominal reduz com a gordura corporal total; não há redução localizada.'
	}
]

let rotationTimer = null

export function renderWorkoutTipsCarousel() {
	return `<section class="tips-carousel" data-tips-carousel role="region" aria-label="Informativos do treino" aria-roledescription="carrossel"><div class="tips-track" aria-live="off">${tips.map((tip, index) => `<article class="progression tips-slide${index === 0 ? ' active' : ''}" data-tip-slide aria-label="${index + 1} de ${tips.length}" aria-hidden="${index !== 0}"><strong>${tip.title}</strong><p>${tip.text}</p></article>`).join('')}</div><div class="tips-controls"><button class="tips-arrow" type="button" data-tip-previous aria-label="Informativo anterior"><span class="material-symbols-outlined" aria-hidden="true">chevron_left</span></button><div class="tips-dots" role="group" aria-label="Escolher informativo">${tips.map((tip, index) => `<button class="tips-dot${index === 0 ? ' active' : ''}" type="button" data-tip-index="${index}" aria-label="Mostrar ${tip.title}" aria-current="${index === 0 ? 'true' : 'false'}"></button>`).join('')}</div><button class="tips-toggle" type="button" data-tip-toggle aria-label="Pausar rotação" aria-pressed="false"><span class="material-symbols-outlined" aria-hidden="true">pause</span></button><button class="tips-arrow" type="button" data-tip-next aria-label="Próximo informativo"><span class="material-symbols-outlined" aria-hidden="true">chevron_right</span></button></div></section>`
}

export function setupWorkoutTipsCarousel(root) {
	if (rotationTimer) window.clearInterval(rotationTimer)
	rotationTimer = null
	const carousel = root.querySelector('[data-tips-carousel]')
	if (!carousel) return
	const slides = [...carousel.querySelectorAll('[data-tip-slide]')]
	const dots = [...carousel.querySelectorAll('[data-tip-index]')]
	const toggle = carousel.querySelector('[data-tip-toggle]')
	let selected = 0
	let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches
	const render = index => {
		selected = (index + slides.length) % slides.length
		slides.forEach((slide, slideIndex) => {
			const active = slideIndex === selected
			slide.setAttribute('aria-hidden', String(!active))
			slide.classList.toggle('active', active)
			dots[slideIndex].classList.toggle('active', active)
			dots[slideIndex].setAttribute('aria-current', String(active))
		})
	}
	const setPaused = value => {
		paused = value
		toggle.setAttribute('aria-pressed', String(paused))
		toggle.setAttribute('aria-label', paused ? 'Retomar rotação' : 'Pausar rotação')
		toggle.querySelector('span').textContent = paused ? 'play_arrow' : 'pause'
	}
	carousel.querySelector('[data-tip-previous]').addEventListener('click', () => render(selected - 1))
	carousel.querySelector('[data-tip-next]').addEventListener('click', () => render(selected + 1))
	dots.forEach(dot => dot.addEventListener('click', () => render(Number(dot.dataset.tipIndex))))
	toggle.addEventListener('click', () => setPaused(!paused))
	render(0)
	setPaused(paused)
	rotationTimer = window.setInterval(() => {
		if (!paused && !document.hidden && !carousel.matches(':hover') && !carousel.contains(document.activeElement)) render(selected + 1)
	}, 6500)
}

export function stopWorkoutTipsCarousel() {
	if (rotationTimer) window.clearInterval(rotationTimer)
	rotationTimer = null
}
