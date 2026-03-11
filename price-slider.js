// Состояние фильтра
let priceFilterState = {
    minPrice: 500,
    maxPrice: 5000,
    discountOnly: false
};

// Открыть/закрыть дропдаун
function togglePriceDropdown(event) {
    if (event) event.stopPropagation();
    
    const dropdown = document.getElementById('priceDropdown');
    const arrow = document.getElementById('priceArrow');
    
    dropdown.classList.toggle('show');
    arrow.style.transform = dropdown.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0)';
}

// Закрыть дропдаун при клике вне
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('priceDropdown');
    const priceBtn = document.querySelector('.price-btn');
    
    if (dropdown && priceBtn) {
        if (!priceBtn.contains(event.target) && !dropdown.contains(event.target)) {
            dropdown.classList.remove('show');
            const arrow = document.getElementById('priceArrow');
            if (arrow) arrow.style.transform = 'rotate(0)';
        }
    }
});

// Установить диапазон цен
function setPriceRange(min, max) {
    document.getElementById('minPrice').value = min;
    document.getElementById('maxPrice').value = max === 999999 ? '' : max;
    
    document.querySelectorAll('.price-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.classList.add('active');
    
    applyPriceFilter();
}

// Применить фильтр
function applyPriceFilter() {
    let minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
    let maxPrice = parseFloat(document.getElementById('maxPrice').value) || 999999;
    let discountOnly = document.getElementById('discountCheckbox').checked;
    
    priceFilterState = { minPrice, maxPrice, discountOnly };
    
    filterEvents();
    updatePriceButton();
    
    document.getElementById('priceDropdown').classList.remove('show');
    document.getElementById('priceArrow').style.transform = 'rotate(0)';
}

// Фильтрация событий
function filterEvents() {
    const eventCards = document.querySelectorAll('.event-card');
    let visibleCount = 0;
    
    eventCards.forEach(card => {
        const priceElement = card.querySelector('.price');
        let price = 0;
        
        if (priceElement) {
            const priceText = priceElement.textContent;
            const priceMatch = priceText.match(/(\d+)/);
            price = priceMatch ? parseInt(priceMatch[0]) : 0;
        }
        
        let showCard = true;
        
        if (price < priceFilterState.minPrice || price > priceFilterState.maxPrice) {
            showCard = false;
        }
        
        if (priceFilterState.discountOnly && !card.classList.contains('has-discount')) {
            showCard = false;
        }
        
        if (showCard) {
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            card.classList.add('hidden');
        }
    });
    
    showNoResultsMessage(visibleCount === 0);
}

// Сообщение "ничего не найдено"
function showNoResultsMessage(show) {
    let noResultsMsg = document.querySelector('.no-results-message');
    
    if (show) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results-message';
            noResultsMsg.innerHTML = '🎭 В данном ценовом диапазоне событий не найдено';
            document.getElementById('eventGrid').appendChild(noResultsMsg);
        }
    } else {
        if (noResultsMsg) noResultsMsg.remove();
    }
}

// Обновление кнопки
function updatePriceButton() {
    const button = document.querySelector('.price-btn');
    if (!button) return;
    
    const isActive = priceFilterState.minPrice > 0 || 
                    priceFilterState.maxPrice < 999999 || 
                    priceFilterState.discountOnly;
    
    if (isActive) {
        button.classList.add('active-filter');
        
        let buttonText = '';
        if (priceFilterState.minPrice > 0 && priceFilterState.maxPrice < 999999) {
            buttonText = `${priceFilterState.minPrice} - ${priceFilterState.maxPrice} ₽`;
        } else if (priceFilterState.minPrice > 0) {
            buttonText = `от ${priceFilterState.minPrice} ₽`;
        } else if (priceFilterState.maxPrice < 999999) {
            buttonText = `до ${priceFilterState.maxPrice} ₽`;
        } else {
            buttonText = 'Стоимость';
        }
        
        if (priceFilterState.discountOnly) {
            buttonText = '✓ ' + buttonText;
        }
        
        button.innerHTML = `${buttonText} <span class="arrow" id="priceArrow">▼</span>`;
    } else {
        button.classList.remove('active-filter');
        button.innerHTML = `Стоимость <span class="arrow" id="priceArrow">▼</span>`;
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    // Добавляем класс скидки для некоторых карточек
    document.querySelectorAll('.event-card').forEach((card, index) => {
        if (index % 3 === 0) card.classList.add('has-discount');
    });
});