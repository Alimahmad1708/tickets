
// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let currentEvent = {};
let selectedSector = null;
let selectedSeat = null;
let currentStep = 1;

// ========== НАСТРОЙКА ДЛЯ РАБОТЫ С PHP ==========
const API_URL = ''; // Оставьте пустым, если файлы в той же папке

// Проверка авторизации при загрузке
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
});



// ========== АВТОРИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('authModal');
    const loginBtn = document.getElementById('loginBtn');
    const closeBtn = document.querySelector('.close');
    
    if (loginBtn) {
        loginBtn.onclick = function() {
            modal.style.display = 'flex';
        }
    }
    
    if (closeBtn) {
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        }
    }
    
    // Закрытие по клику вне модального окна
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
        if (event.target == document.getElementById('ticketsModal')) {
            document.getElementById('ticketsModal').style.display = 'none';
        }
        if (event.target == document.getElementById('priceSelectionModal')) {
            closePriceModal();
        }
        if (event.target == document.getElementById('seatSelectionModal')) {
            closeSeatModal();
        }
        if (event.target == document.getElementById('orderModal')) {
            closeOrderModal();
        }
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.onsubmit = function(e) {
            e.preventDefault();
            alert('Вход выполнен успешно!');
            modal.style.display = 'none';
            loginBtn.textContent = 'Личный кабинет';
        }
    }
    
    const registerLink = document.getElementById('registerLink');
    if (registerLink) {
        registerLink.onclick = function(e) {
            e.preventDefault();
            alert('Форма регистрации');
        }
    }
    
    // Кнопка "Купить билет"
const buyButtons = document.querySelectorAll('.buy-btn');
buyButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        const eventCard = this.closest('.event-card');
        
        // Сохраняем данные события
        currentEvent = {
            title: eventCard.querySelector('.event-title').textContent,
            venue: eventCard.querySelector('.venue').textContent.replace(/[🎭🏛🎪🎤⚽️🎵📍]/g, '').trim(),
            location: eventCard.querySelector('.location').textContent.replace('📍', '').trim(),
            date: eventCard.querySelector('.event-date').textContent,
            price: eventCard.querySelector('.price').textContent
        };
        
        // Генерируем номер билета (ДОБАВЛЕНО)
        currentEvent.ticketNumber = generateTicketNumber();
        
        // Сохраняем в localStorage для будущего возврата (ДОБАВЛЕНО)
        saveTicketToStorage(currentEvent);
        
        openPriceModal();
    });
});

// Функция генерации номера билета (ДОБАВЛЕНО)
function generateTicketNumber() {
    const prefix = 'TKT';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}${random}`;
}

// Функция сохранения билета в localStorage (ДОБАВЛЕНО)
function saveTicketToStorage(ticketData) {
    // Получаем существующие билеты
    let tickets = JSON.parse(localStorage.getItem('purchasedTickets')) || [];
    
    // Создаем объект билета
    const ticket = {
        ticketNumber: ticketData.ticketNumber,
        title: ticketData.title,
        venue: ticketData.venue,
        date: ticketData.date,
        price: ticketData.price,
        purchaseDate: new Date().toLocaleString(),
        customerName: '' // Будет заполнено при оформлении
    };
    
    // Добавляем в массив
    tickets.push(ticket);
    
    // Сохраняем обратно
    localStorage.setItem('purchasedTickets', JSON.stringify(tickets));
    
    console.log('✅ Билет сохранен с номером:', ticketData.ticketNumber);
}

// Функция для поиска билета по номеру (для возврата) (ДОБАВЛЕНО)
function findTicketByNumber(ticketNumber) {
    const tickets = JSON.parse(localStorage.getItem('purchasedTickets')) || [];
    return tickets.find(ticket => ticket.ticketNumber === ticketNumber);
}

// Функция для возврата билета (ДОБАВЛЕНО)
function refundTicket(ticketNumber) {
    let tickets = JSON.parse(localStorage.getItem('purchasedTickets')) || [];
    
    // Находим индекс билета
    const ticketIndex = tickets.findIndex(t => t.ticketNumber === ticketNumber);
    
    if (ticketIndex !== -1) {
        // Помечаем как возвращенный или удаляем
        tickets[ticketIndex].status = 'refunded';
        tickets[ticketIndex].refundDate = new Date().toLocaleString();
        
        // Сохраняем обратно
        localStorage.setItem('purchasedTickets', JSON.stringify(tickets));
        
        console.log('✅ Билет', ticketNumber, 'возвращен');
        return true;
    }
    
    return false;
}
    
    // Мои билеты
    const ticketsBtn = document.getElementById('myTicketsBtn');
    const ticketsModal = document.getElementById('ticketsModal');
    const closeTickets = document.getElementById('closeTickets');
    
    if (ticketsBtn) {
        ticketsBtn.onclick = function() {
            showMyTickets();
            ticketsModal.style.display = 'flex';
        }
    }
    
    if (closeTickets) {
        closeTickets.onclick = function() {
            ticketsModal.style.display = 'none';
        }
    }
});

// ========== МОИ БИЛЕТЫ ==========
function showMyTickets() {
    const ticketsList = document.getElementById('ticketsList');
    const tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
    
    if (tickets.length === 0) {
        ticketsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">У вас пока нет билетов</p>';
        return;
    }
    
    let html = '';
    tickets.reverse().forEach(ticket => {
        html += `
            <div class="ticket-item" style="border: 1px solid #ddd; border-radius: 10px; padding: 15px; margin-bottom: 15px; background: white;">
                <h4 style="margin: 0 0 10px 0; color: #333;">${ticket.title || 'Билет'}</h4>
                
                <!-- НОМЕР БИЛЕТА -->
                <div style="background: #e3f2fd; padding: 10px; border-radius: 5px; margin-bottom: 15px; border-left: 4px solid #0071e3;">
                    <p style="margin: 0; font-size: 14px; color: #555;">
                        <strong>🎟️ НОМЕР БИЛЕТА:</strong> 
                        <span style="font-size: 18px; font-weight: bold; color: #0071e3; letter-spacing: 1px;">${ticket.ticketNumber || 'Не указан'}</span>
                    </p>
                </div>
                
                <p style="margin: 5px 0;"><strong>Дата:</strong> ${ticket.date || 'Не указана'}</p>
                <p style="margin: 5px 0;"><strong>Место:</strong> ${ticket.venue || 'Не указано'}</p>
                ${ticket.sector ? `<p style="margin: 5px 0;"><strong>Сектор:</strong> ${ticket.sector}</p>` : ''}
                ${ticket.seat ? `<p style="margin: 5px 0;"><strong>Место:</strong> ${ticket.seat}</p>` : ''}
                <p style="margin: 5px 0;"><strong>Цена:</strong> ${ticket.price || 'Не указана'}</p>
                <p style="margin: 5px 0;"><strong>Куплен:</strong> ${ticket.purchaseDate || new Date().toLocaleString()}</p>
                
                <button class="delete-ticket" onclick="deleteTicket(${ticket.id})" style="background: #ff3b30; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; margin-top: 10px;">Удалить билет</button>
            </div>
        `;
    });
    
    ticketsList.innerHTML = html;
}

function deleteTicket(id) {
    let tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
    tickets = tickets.filter(t => t.id !== id);
    localStorage.setItem('myTickets', JSON.stringify(tickets));
    showMyTickets();
    updateTicketsCounter();
}

// ========== ШАГ 1: ВЫБОР ЦЕНЫ/СЕКТОРА ==========
function openPriceModal() {
    const modal = document.getElementById('priceSelectionModal');
    if (!modal) return;
    
    // Заполняем информацию о событии
    const eventInfo = document.getElementById('eventInfo');
    if (eventInfo) {
        eventInfo.innerHTML = `
            <h3>${currentEvent.title}</h3>
            <p>📍 ${currentEvent.venue}</p>
            <p>🕒 ${currentEvent.date}</p>
        `;
    }
    
    // Генерируем секторы цен
    generatePriceSectors();
    
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function generatePriceSectors() {
    const prices = [555, 890, 900, 600, 800, 1000, 2500, 1590, 3000, 4000];
    const sectors = ['Танцпол', 'VIP', 'Балкон', 'Партер', 'Амфитеатр'];
    
    let html = '';
    for (let i = 0; i < 6; i++) {
        const sectorName = sectors[Math.floor(Math.random() * sectors.length)];
        const price = prices[Math.floor(Math.random() * prices.length)];
        html += `
            <div class="sector-item" onclick="selectSector(this, ${price})">
                <span class="sector-name">${sectorName} ${i+1}</span>
                <span class="sector-price">${price} ₽</span>
            </div>
        `;
    }
    
    const priceSectors = document.getElementById('priceSectors');
    if (priceSectors) {
        priceSectors.innerHTML = html;
    }
}

function selectSector(element, price) {
    // Убираем выделение у всех
    document.querySelectorAll('.sector-item').forEach(el => {
        el.classList.remove('selected');
    });
    
    // Выделяем выбранный
    element.classList.add('selected');
    selectedSector = {
        name: element.querySelector('.sector-name').textContent,
        price: price
    };
    
    const toSeatBtn = document.getElementById('toSeatSelectionBtn');
    if (toSeatBtn) {
        toSeatBtn.disabled = false;
    }
}

function closePriceModal() {
    const modal = document.getElementById('priceSelectionModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = '';
}

function goToSeatSelection() {
    closePriceModal();
    openSeatModal();
}

// ========== ШАГ 2: ВЫБОР МЕСТА ==========
function openSeatModal() {
    const modal = document.getElementById('seatSelectionModal');
    if (!modal) return;
    
    const seatEventInfo = document.getElementById('seatEventInfo');
    if (seatEventInfo) {
        seatEventInfo.innerHTML = `
            <h3>${currentEvent.title}</h3>
            <p>📍 ${currentEvent.venue}</p>
            <p>🕒 ${currentEvent.date}</p>
            <p>Сектор: ${selectedSector.name} • ${selectedSector.price} ₽</p>
        `;
    }
    
    generateSeatMap();
    
    modal.style.display = 'flex';
}

function generateSeatMap() {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
    let html = '';
    
    rows.forEach(row => {
        html += `<div class="seat-row">`;
        html += `<span class="row-label">${row}</span>`;
        html += `<div class="row-seats">`;
        
        for (let i = 1; i <= 8; i++) {
            const isTaken = Math.random() > 0.7; // 30% мест занято
            const takenClass = isTaken ? 'taken' : '';
            html += `<div class="seat ${takenClass}" onclick="selectSeat(this, ${i}, '${row}')">${i}</div>`;
        }
        
        html += `</div></div>`;
    });
    
    const seatMap = document.getElementById('seatMap');
    if (seatMap) {
        seatMap.innerHTML = html;
    }
}

function selectSeat(element, seatNumber, row) {
    if (element.classList.contains('taken')) return;
    
    // Убираем выделение у всех
    document.querySelectorAll('.seat').forEach(el => {
        el.classList.remove('selected');
    });
    
    // Выделяем выбранное место
    element.classList.add('selected');
    
    selectedSeat = {
        row: row,
        number: seatNumber,
        price: selectedSector.price
    };
    
    const selectedSeatDisplay = document.getElementById('selectedSeatDisplay');
    const selectedSeatPrice = document.getElementById('selectedSeatPrice');
    const toOrderBtn = document.getElementById('toOrderBtn');
    
    if (selectedSeatDisplay) {
        selectedSeatDisplay.textContent = `${row}${seatNumber}`;
    }
    if (selectedSeatPrice) {
        selectedSeatPrice.textContent = `${selectedSector.price} ₽`;
    }
    if (toOrderBtn) {
        toOrderBtn.disabled = false;
    }
}

function closeSeatModal() {
    const modal = document.getElementById('seatSelectionModal');
    if (modal) {
        modal.style.display = 'none';
    }
    document.body.style.overflow = '';
}

function goToOrder() {
    closeSeatModal();
    openOrderModal();
}

// ========== ШАГ 3: ОФОРМЛЕНИЕ ЗАКАЗА С ВЫБОРОМ ОПЛАТЫ ==========
function openOrderModal() {
    const modal = document.getElementById('orderModal');
    if (!modal) return;
    
    const orderEventInfo = document.getElementById('orderEventInfo');
    if (orderEventInfo) {
        orderEventInfo.innerHTML = `
            <h3>${currentEvent.title}</h3>
            <p>📍 ${currentEvent.venue}</p>
            <p>🕒 ${currentEvent.date}</p>
            <p>Сектор: ${selectedSector.name} • Место: ${selectedSeat.row}${selectedSeat.number}</p>
        `;
    }
    
    const orderTotalPrice = document.getElementById('orderTotalPrice');
    if (orderTotalPrice) {
        orderTotalPrice.textContent = `${selectedSeat.price} ₽`;
    }
    
    modal.style.display = 'flex';
}

// ========== ФУНКЦИИ ДЛЯ КАРТЫ ==========
function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    let formattedValue = '';
    
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formattedValue += ' ';
        }
        formattedValue += value[i];
    }
    
    input.value = formattedValue;
}

// ========== ОБРАБОТЧИКИ ДЛЯ КНОПОК ==========
document.addEventListener('DOMContentLoaded', function() {
    
    // Кнопка закрытия для окна заказа
    const closeOrderBtn = document.getElementById('closeOrderBtn');
    if (closeOrderBtn) {
        closeOrderBtn.addEventListener('click', function() {
            const modal = document.getElementById('orderModal');
            modal.style.display = 'none';
            document.body.style.overflow = '';
        });
    }
    
    // Кнопка "Привязать"
    const bindCardBtn = document.getElementById('bindCardBtn');
    if (bindCardBtn) {
        bindCardBtn.addEventListener('click', function() {
            bindCard();
        });
    }
    
    // Кнопка "Оплатить"
    const submitBtn = document.getElementById('submitOrderBtn');
    if (submitBtn) {
        submitBtn.addEventListener('click', function(e) {
            e.preventDefault();
            submitOrder();
        });
    }
    
    // Обновление цены в шапке карты
    updateCardPaymentAmount();
});

// Функция привязки карты
function bindCard() {
    const cardNumber = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
    const cardMonth = document.getElementById('cardMonth')?.value;
    const cardYear = document.getElementById('cardYear')?.value;
    const cardCvv = document.getElementById('cardCvv')?.value;
    
    if (!cardNumber || cardNumber.length < 16) {
        alert('Введите корректный номер карты');
        return;
    }
    
    if (!cardMonth || !cardYear) {
        alert('Введите срок действия карты');
        return;
    }
    
    if (!cardCvv || cardCvv.length < 3) {
        alert('Введите CVV код');
        return;
    }
    
    // Имитация привязки карты
    const bindBtn = document.getElementById('bindCardBtn');
    const originalText = bindBtn.textContent;
    bindBtn.textContent = '⏳ Привязка...';
    bindBtn.disabled = true;
    
    setTimeout(() => {
        alert(`✅ Карта **** ${cardNumber.slice(-4)} успешно привязана`);
        bindBtn.textContent = '✓ Карта привязана';
        bindBtn.style.background = '#00a86b';
        
        // Можно добавить какой-то флаг, что карта привязана
        window.isCardBound = true;
        
    }, 1500);
}

// Обновление суммы в блоке привязки карты
function updateCardPaymentAmount() {
    const totalPrice = document.getElementById('orderTotalPrice')?.textContent || '0 ₽';
    const cardAmount = document.getElementById('orderTotalPrice2');
    if (cardAmount) {
        cardAmount.textContent = totalPrice;
    }
}

// ========== ЗАКРЫТИЕ ПРИ КЛИКЕ ВНЕ ОКНА ==========
window.addEventListener('click', function(event) {
    const orderModal = document.getElementById('orderModal');
    if (event.target === orderModal) {
        orderModal.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    const authModal = document.getElementById('authModal');
    if (event.target === authModal) {
        authModal.style.display = 'none';
    }
    
    const ticketsModal = document.getElementById('ticketsModal');
    if (event.target === ticketsModal) {
        ticketsModal.style.display = 'none';
    }
    
    const priceModal = document.getElementById('priceSelectionModal');
    if (event.target === priceModal) {
        priceModal.style.display = 'none';
        document.body.style.overflow = '';
    }
    
    const seatModal = document.getElementById('seatSelectionModal');
    if (event.target === seatModal) {
        seatModal.style.display = 'none';
        document.body.style.overflow = '';
    }
});

// ========== ЗАКРЫТИЕ ПО ESC ==========
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const orderModal = document.getElementById('orderModal');
        if (orderModal.style.display === 'flex') {
            orderModal.style.display = 'none';
            document.body.style.overflow = '';
        }
        
        const priceModal = document.getElementById('priceSelectionModal');
        if (priceModal.style.display === 'flex') {
            priceModal.style.display = 'none';
            document.body.style.overflow = '';
        }
        
        const seatModal = document.getElementById('seatSelectionModal');
        if (seatModal.style.display === 'flex') {
            seatModal.style.display = 'none';
            document.body.style.overflow = '';
        }
        
        const authModal = document.getElementById('authModal');
        if (authModal.style.display === 'flex') {
            authModal.style.display = 'none';
        }
        
        const ticketsModal = document.getElementById('ticketsModal');
        if (ticketsModal.style.display === 'flex') {
            ticketsModal.style.display = 'none';
        }
    }
});

// Обновление счетчика билетов
function updateTicketsCounter() {
    const ticketsBtn = document.getElementById('myTicketsBtn');
    if (ticketsBtn) {
        const tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
        ticketsBtn.innerHTML = tickets.length > 0 ? `🎫 Мои билеты (${tickets.length})` : '🎫 Мои билеты';
    }
}

// ========== ВОЗВРАТ БИЛЕТОВ ==========
document.addEventListener('DOMContentLoaded', function() {
    
    // Кнопка "Возврат" (добавьте в меню)
    const refundBtn = document.getElementById('refundBtn');
    if (refundBtn) {
        refundBtn.addEventListener('click', function() {
            openRefundModal();
        });
    }
    
    // Закрытие модального окна возврата
    const closeRefundModalBtn = document.getElementById('closeRefundModal');
    if (closeRefundModalBtn) {
        closeRefundModalBtn.addEventListener('click', closeRefundModal);
    }
    
    // Поиск билета
    const searchBtn = document.getElementById('searchTicketBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', searchTicket);
    }
    
    // Подтверждение возврата
    const confirmBtn = document.getElementById('confirmRefundBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', confirmRefund);
    }
    
    // Кнопка "Готово"
    const doneBtn = document.getElementById('refundDoneBtn');
    if (doneBtn) {
        doneBtn.addEventListener('click', closeRefundModal);
    }
    
    // Ввод номера билета (для демо)
    const ticketInput = document.getElementById('ticketNumber');
    if (ticketInput) {
        ticketInput.addEventListener('input', function(e) {
            // Автоматически форматируем номер билета
            let value = e.target.value.toUpperCase().replace(/[^TKT0-9-]/g, '');
            e.target.value = value;
        });
    }
});

// Открыть окно возврата
function openRefundModal() {
    const modal = document.getElementById('refundModal');
    if (!modal) return;
    
    // Сброс к шагу 1
    document.getElementById('refundStep1').style.display = 'block';
    document.getElementById('refundStep2').style.display = 'none';
    document.getElementById('refundStep3').style.display = 'none';
    
    // Активируем шаг 1
    document.querySelectorAll('.step').forEach((step, index) => {
        if (index === 0) step.classList.add('active');
        else step.classList.remove('active');
    });
    
    // Очищаем поля
    document.getElementById('ticketNumber').value = '';
    document.getElementById('ticketFullName').value = '';
    
    modal.style.display = 'flex';
}

// Закрыть окно возврата
function closeRefundModal() {
    const modal = document.getElementById('refundModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Поиск билета
function searchTicket() {
    const ticketNumber = document.getElementById('ticketNumber').value;
    const fullName = document.getElementById('ticketFullName').value;
    
    if (!ticketNumber || !fullName) {
        alert('Пожалуйста, заполните все поля');
        return;
    }
    
    // Имитация поиска
    const searchBtn = document.getElementById('searchTicketBtn');
    const originalText = searchBtn.innerHTML;
    searchBtn.innerHTML = '⏳ Поиск...';
    searchBtn.disabled = true;
    
    setTimeout(() => {
        // Получаем билеты из localStorage
        const tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
        
        // Ищем билет (для демо создадим тестовый)
        let foundTicket = null;
        
        // Сначала ищем среди реальных билетов
        foundTicket = tickets.find(t => 
            t.id?.toString().includes(ticketNumber.replace(/\D/g, '')) || 
            t.orderNumber === ticketNumber
        );
        
        // Если не нашли, создаем тестовый для демо
        if (!foundTicket && ticketNumber.includes('TKT')) {
            foundTicket = {
                id: Date.now() - 86400000,
                title: 'Концерт Димы Билана',
                venue: 'ВТБ Арена',
                date: '15 марта 2024, 19:00',
                price: '3500 ₽',
                customerName: fullName,
                orderNumber: ticketNumber,
                purchaseDate: '2024-02-01'
            };
        }
        
        if (foundTicket) {
            showTicketForRefund(foundTicket);
        } else {
            showRefundError();
        }
        
        searchBtn.innerHTML = originalText;
        searchBtn.disabled = false;
    }, 1500);
}

// Показать найденный билет для возврата
function showTicketForRefund(ticket) {
    // Скрываем шаг 1, показываем шаг 2
    document.getElementById('refundStep1').style.display = 'none';
    document.getElementById('refundStep2').style.display = 'block';
    
    // Активируем шаг 2
    document.querySelectorAll('.step').forEach((step, index) => {
        if (index === 1) step.classList.add('active');
        else step.classList.remove('active');
    });
    
    // Отображаем информацию о билете
    const ticketInfo = `
        <h4>${ticket.title}</h4>
        <div class="ticket-info-row">
            <span class="label">Место:</span>
            <span class="value">${ticket.venue || 'Не указано'}</span>
        </div>
        <div class="ticket-info-row">
            <span class="label">Дата:</span>
            <span class="value">${ticket.date || 'Не указана'}</span>
        </div>
        <div class="ticket-info-row">
            <span class="label">Покупатель:</span>
            <span class="value">${ticket.customerName || document.getElementById('ticketFullName').value}</span>
        </div>
    `;
    document.getElementById('foundTicketInfo').innerHTML = ticketInfo;
    
    // Рассчитываем возврат
    calculateRefund(ticket);
}

// Рассчитать сумму возврата
function calculateRefund(ticket) {
    // Парсим цену
    const price = parseInt(ticket.price.replace(/[^0-9]/g, '')) || 3000;
    
    // Получаем дату события (для демо)
    let eventDate = new Date();
    eventDate.setDate(eventDate.getDate() + 15); // Через 15 дней
    
    const today = new Date();
    const daysUntil = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
    
    // Определяем процент возврата
    let percent = 0;
    if (daysUntil > 10) percent = 100;
    else if (daysUntil >= 6) percent = 50;
    else if (daysUntil >= 4) percent = 30;
    else percent = 0;
    
    const refundAmount = Math.floor(price * percent / 100);
    
    // Отображаем расчет
    document.getElementById('ticketPrice').textContent = price + ' ₽';
    document.getElementById('daysUntilEvent').textContent = daysUntil + ' дней';
    document.getElementById('refundPercent').textContent = percent + '%';
    document.getElementById('refundAmount').textContent = refundAmount + ' ₽';
    
    // Сохраняем данные для подтверждения
    document.getElementById('confirmRefundBtn').dataset.price = price;
    document.getElementById('confirmRefundBtn').dataset.amount = refundAmount;
    document.getElementById('confirmRefundBtn').dataset.ticketId = ticket.id;
}

// Показать ошибку поиска
function showRefundError() {
    // Скрываем шаг 1, показываем шаг 3 с ошибкой
    document.getElementById('refundStep1').style.display = 'none';
    document.getElementById('refundStep3').style.display = 'block';
    
    // Активируем шаг 3
    document.querySelectorAll('.step').forEach((step, index) => {
        if (index === 2) step.classList.add('active');
        else step.classList.remove('active');
    });
    
    // Показываем ошибку
    document.getElementById('refundSuccess').style.display = 'none';
    document.getElementById('refundError').style.display = 'block';
}

// Подтвердить возврат
function confirmRefund() {
    const amount = document.getElementById('confirmRefundBtn').dataset.amount;
    const ticketId = document.getElementById('confirmRefundBtn').dataset.ticketId;
    
    // Имитация обработки возврата
    const confirmBtn = document.getElementById('confirmRefundBtn');
    confirmBtn.disabled = true;
    confirmBtn.textContent = '⏳ Оформление...';
    
    setTimeout(() => {
        // Удаляем билет из localStorage
        let tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
        tickets = tickets.filter(t => t.id != ticketId);
        localStorage.setItem('myTickets', JSON.stringify(tickets));
        
        // Обновляем счетчик билетов
        if (typeof updateTicketsCounter === 'function') {
            updateTicketsCounter();
        }
        
        // Показываем результат
        document.getElementById('refundStep2').style.display = 'none';
        document.getElementById('refundStep3').style.display = 'block';
        
        // Активируем шаг 3
        document.querySelectorAll('.step').forEach((step, index) => {
            if (index === 2) step.classList.add('active');
            else step.classList.remove('active');
        });
        
        // Показываем успех
        document.getElementById('refundSuccess').style.display = 'block';
        document.getElementById('refundError').style.display = 'none';
        document.getElementById('refundedAmount').textContent = amount + ' ₽';
        document.getElementById('refundRequestId').textContent = 'RF-' + Date.now().toString().slice(-8);
        
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Подтвердить возврат';
    }, 2000);
}

// Добавьте кнопку "Возврат" в меню пользователя
document.addEventListener('DOMContentLoaded', function() {
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        // Создаем кнопку возврата, если ее нет
        if (!document.getElementById('refundBtn')) {
            const refundBtn = document.createElement('button');
            refundBtn.id = 'refundBtn';
            refundBtn.className = 'refund-menu-btn';
            refundBtn.innerHTML = '↩️ Возврат';
            refundBtn.style.cssText = `
                background: #ff5c5c;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 25px;
                cursor: pointer;
                font-size: 16px;
                font-weight: 600;
                margin-right: 10px;
            `;
            userMenu.insertBefore(refundBtn, userMenu.firstChild);
        }
    }
});

// ========== НОВЫЙ КОД С НОМЕРАМИ БИЛЕТОВ ==========

// Генерация уникального номера билета
function generateTicketNumber() {
    const prefix = 'TKT';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}${random}`;
}

// Обновленная функция сохранения билета с номером
function saveTicketWithNumber(ticketData) {
    const ticketNumber = generateTicketNumber();
    
    const fullTicket = {
        ticketNumber: ticketNumber,
        title: ticketData.title,
        seat: ticketData.seat,
        price: ticketData.price,
        customerName: ticketData.customerName || document.getElementById('customerName')?.value || 'Алимахмад Фарходов',
        customerEmail: ticketData.customerEmail || document.getElementById('customerEmail')?.value || 'alimahmadfarhodov@yandex.ru',
        customerPhone: ticketData.customerPhone || document.getElementById('customerPhone')?.value || '+7 999 831-06-14',
        purchaseDate: new Date().toLocaleString(),
        eventDate: ticketData.eventDate || '12 февраля 2026, 19:00',
        status: 'active',
        bank: ticketData.bank || 'sber',
        id: Date.now()
    };
    
    // Сохраняем в общий массив
    const purchasedTickets = JSON.parse(localStorage.getItem('myTickets') || '[]');
    purchasedTickets.push(fullTicket);
    localStorage.setItem('myTickets', JSON.stringify(purchasedTickets));
    
    // Сохраняем для быстрого поиска по номеру
    const ticketsByNumber = JSON.parse(localStorage.getItem('ticketsByNumber') || '{}');
    ticketsByNumber[ticketNumber] = fullTicket;
    localStorage.setItem('ticketsByNumber', JSON.stringify(ticketsByNumber));
    
    return fullTicket;
}

// Поиск билета по номеру и ФИО
function findTicketByNumberAndName(ticketNumber, fullName) {
    const ticketsByNumber = JSON.parse(localStorage.getItem('ticketsByNumber') || '{}');
    const ticket = ticketsByNumber[ticketNumber];
    
    if (!ticket) return null;
    
    const normalizeName = (name) => name.toLowerCase().trim().replace(/\s+/g, ' ');
    const ticketName = normalizeName(ticket.customerName);
    const searchName = normalizeName(fullName);
    
    if (ticketName !== searchName) return null;
    
    return ticket;
}

// Расчет суммы возврата
function calculateRefundAmount(ticket) {
    let daysUntilEvent = 30;
    
    try {
        const eventDateStr = ticket.eventDate || ticket.date || '';
        daysUntilEvent = Math.floor(Math.random() * 30) + 1;
    } catch (e) {}
    
    let refundPercent = 100;
    if (daysUntilEvent > 14) refundPercent = 100;
    else if (daysUntilEvent > 7) refundPercent = 70;
    else if (daysUntilEvent > 3) refundPercent = 50;
    else refundPercent = 0;
    
    const priceStr = ticket.price.replace(/[^\d]/g, '');
    const price = parseInt(priceStr) || 0;
    const refundAmount = Math.round(price * refundPercent / 100);
    
    return { daysUntilEvent, refundPercent, refundAmount, price };
}

// Оформление возврата
function processRefundRequest(ticketNumber) {
    const ticketsByNumber = JSON.parse(localStorage.getItem('ticketsByNumber') || '{}');
    const myTickets = JSON.parse(localStorage.getItem('myTickets') || '[]');
    
    if (ticketsByNumber[ticketNumber]) {
        ticketsByNumber[ticketNumber].status = 'refunded';
        localStorage.setItem('ticketsByNumber', JSON.stringify(ticketsByNumber));
    }
    
    const updatedTickets = myTickets.map(ticket => {
        if (ticket.ticketNumber === ticketNumber) {
            return { ...ticket, status: 'refunded' };
        }
        return ticket;
    });
    
    localStorage.setItem('myTickets', JSON.stringify(updatedTickets));
    
    const requestId = `RF-${Date.now().toString().slice(-6)}`;
    return requestId;
}

// Обновленная функция submitOrder с номером билета
function submitOrderWithTicketNumber() {
    if (!window.isCardBound) {
        alert('Сначала привяжите карту');
        return;
    }
    
    const name = document.getElementById('customerName')?.value;
    const email = document.getElementById('customerEmail')?.value;
    const phone = document.getElementById('customerPhone')?.value;
    const isGift = document.getElementById('giftTicket')?.checked || false;
    const selectedBank = document.querySelector('input[name="bank"]:checked')?.value;
    
    if (!name || !email || !phone) {
        alert('Пожалуйста, заполните все поля');
        return;
    }
    
    if (!selectedBank) {
        alert('Пожалуйста, выберите банк');
        return;
    }
    
    const bankName = selectedBank === 'sber' ? 'Сбербанк' : 'Т-Банк';
    const cardNumber = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
    
    const submitBtn = document.getElementById('submitOrderBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Обработка платежа...';
    
    setTimeout(() => {
        const ticketData = {
            title: currentEvent.title,
            venue: currentEvent.venue,
            location: currentEvent.location,
            date: currentEvent.date,
            sector: selectedSector.name,
            seat: `${selectedSeat.row}${selectedSeat.number}`,
            price: selectedSeat.price + ' ₽',
            customerName: name,
            customerEmail: email,
            customerPhone: phone,
            bank: bankName,
            cardLast4: cardNumber ? cardNumber.slice(-4) : '****',
            isGift: isGift,
            eventDate: currentEvent.date
        };
        
        // СОХРАНЯЕМ С ГЕНЕРАЦИЕЙ НОМЕРА БИЛЕТА
        const savedTicket = saveTicketWithNumber(ticketData);
        
        alert(`✅ Билет успешно куплен!\n\n🎫 Мероприятие: ${currentEvent.title}\n📍 Место: ${selectedSeat.row}${selectedSeat.number}\n💰 Цена: ${selectedSeat.price} ₽\n🎟️ НОМЕР БИЛЕТА: ${savedTicket.ticketNumber}\n\nСохраните номер для возврата!`);
        
        submitBtn.disabled = false;
        submitBtn.textContent = 'Оплатить';
        
        document.getElementById('orderModal').style.display = 'none';
        document.body.style.overflow = '';
        
        if (typeof updateTicketsCounter === 'function') {
            updateTicketsCounter();
        }
        
        window.isCardBound = false;
        
    }, 2000);
}

// Обновленная функция поиска билета в окне возврата
function searchTicketWithNumber() {
    const ticketNumber = document.getElementById('ticketNumber').value;
    const fullName = document.getElementById('ticketFullName').value;

    if (!ticketNumber || !fullName) {
        alert('Пожалуйста, заполните все поля');
        return;
    }

    const searchBtn = document.getElementById('searchTicketBtn');
    const originalText = searchBtn.innerHTML;
    searchBtn.innerHTML = '⏳ Поиск...';
    searchBtn.disabled = true;

    setTimeout(() => {
        // Ищем билет по номеру и ФИО
        const foundTicket = findTicketByNumberAndName(ticketNumber, fullName);

        if (foundTicket) {
            // Показываем найденный билет
            document.getElementById('refundStep1').style.display = 'none';
            document.getElementById('refundStep2').style.display = 'block';
            
            document.querySelectorAll('.step').forEach((step, index) => {
                if (index === 1) step.classList.add('active');
                else step.classList.remove('active');
            });
            
            const ticketInfo = `
                <div class="ticket-details">
                    <h4>${foundTicket.title || 'Билет'}</h4>
                    <div class="detail-row">
                        <span class="label">Номер билета:</span>
                        <span class="value">${foundTicket.ticketNumber}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Место:</span>
                        <span class="value">${foundTicket.seat || foundTicket.venue}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Дата:</span>
                        <span class="value">${foundTicket.eventDate || foundTicket.date}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Покупатель:</span>
                        <span class="value">${foundTicket.customerName}</span>
                    </div>
                </div>
            `;
            document.getElementById('foundTicketInfo').innerHTML = ticketInfo;
            
            // Рассчитываем возврат
            const calc = calculateRefundAmount(foundTicket);
            document.getElementById('ticketPrice').textContent = foundTicket.price;
            document.getElementById('daysUntilEvent').textContent = calc.daysUntilEvent + ' дней';
            document.getElementById('refundPercent').textContent = calc.refundPercent + '%';
            document.getElementById('refundAmount').textContent = calc.refundAmount + ' ₽';
            
            document.getElementById('confirmRefundBtn').dataset.ticketNumber = foundTicket.ticketNumber;
        } else {
            // Билет не найден
            document.getElementById('refundStep1').style.display = 'none';
            document.getElementById('refundStep3').style.display = 'block';
            
            document.querySelectorAll('.step').forEach((step, index) => {
                if (index === 2) step.classList.add('active');
                else step.classList.remove('active');
            });
            
            document.getElementById('refundSuccess').style.display = 'none';
            document.getElementById('refundError').style.display = 'block';
        }

        searchBtn.innerHTML = originalText;
        searchBtn.disabled = false;
    }, 1500);
}

// ========== ФУНКЦИИ ДЛЯ СОХРАНЕНИЯ БИЛЕТОВ С НОМЕРОМ ==========

// Функция для сохранения билета после покупки
function savePurchasedTicket(ticketData) {
    const ticketNumber = generateTicketNumber();
    
    const fullTicket = {
        ...ticketData,
        ticketNumber: ticketNumber,
        id: Date.now(),
        purchaseDate: new Date().toLocaleString(),
        status: 'active'
    };
    
    let tickets = JSON.parse(localStorage.getItem('myTickets')) || [];
    tickets.push(fullTicket);
    localStorage.setItem('myTickets', JSON.stringify(tickets));
    
    return fullTicket;
}




// ========== ФУНКЦИИ ДЛЯ РАБОТЫ С PHP ==========

// Проверка статуса авторизации
function checkAuthStatus() {
    fetch('php/check-auth.php')
    .then(response => response.json())
    .then(data => {
        if (data.logged_in) {
            document.getElementById('loginBtn').textContent = data.user_name;
        }
    });
}

// Регистрация
function registerUser(fullName, email, phone, password) {
    fetch('php/register.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `full_name=${encodeURIComponent(fullName)}&email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}&password=${encodeURIComponent(password)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('✅ Регистрация успешна!');
            document.getElementById('authModal').style.display = 'none';
            document.getElementById('loginBtn').textContent = data.user.name;
        } else {
            alert('❌ Ошибка: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        alert('Ошибка соединения с сервером');
    });
}

// Вход
function loginUser(email, password) {
    fetch('php/login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('✅ Вход выполнен!');
            document.getElementById('authModal').style.display = 'none';
            document.getElementById('loginBtn').textContent = data.user.name;
        } else {
            alert('❌ Ошибка: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        alert('Ошибка соединения с сервером');
    });
}

// Выход
function logoutUser() {
    fetch('php/logout.php')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('👋 Вы вышли из системы');
            document.getElementById('loginBtn').textContent = 'Войти';
        }
    });
}

// Сохранение билета в базу данных
function saveTicketToDatabase(ticketData) {
    fetch('php/buy-ticket.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(ticketData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(`✅ Билет куплен!\n🎟️ Номер билета: ${data.ticket.number}\n\nСохраните номер для возврата!`);
            closeOrderModal();
            
            // Также сохраняем в localStorage для офлайн-доступа
            saveTicketToLocalStorage({
                ...ticketData,
                ticketNumber: data.ticket.number,
                id: data.ticket.id
            });
        } else {
            alert('❌ Ошибка при покупке: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        // Если сервер не доступен, используем локальное сохранение
        saveTicketToLocalStorage(ticketData);
    });
}

// Получение билетов из базы данных
function getTicketsFromDatabase() {
    fetch('php/get-tickets.php')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Сохраняем в localStorage для быстрого доступа
            localStorage.setItem('myTickets', JSON.stringify(data.tickets));
            showMyTickets(); // Показываем билеты
        }
    })
    .catch(error => {
        console.error('Ошибка загрузки из БД, используем локальные данные');
        showMyTickets(); // Показываем из localStorage
    });
}

// Проверка билета для возврата
function checkRefundInDatabase(ticketNumber, fullName) {
    fetch('php/check-refund.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `ticket_number=${encodeURIComponent(ticketNumber)}&full_name=${encodeURIComponent(fullName)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showRefundConfirmation(data.ticket, data.refund);
        } else {
            // Если в БД не нашли, ищем в localStorage
            const localTicket = findTicketByNumberAndName(ticketNumber, fullName);
            if (localTicket) {
                const refund = calculateRefundAmount(localTicket);
                showRefundConfirmation(localTicket, refund);
            } else {
                alert('❌ Билет не найден: ' + data.message);
            }
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        // Если сервер не доступен, ищем в localStorage
        const localTicket = findTicketByNumberAndName(ticketNumber, fullName);
        if (localTicket) {
            const refund = calculateRefundAmount(localTicket);
            showRefundConfirmation(localTicket, refund);
        } else {
            alert('❌ Билет не найден');
        }
    });
}

// Оформление возврата в базе данных
function processRefundInDatabase(ticketId, amount, percent, days) {
    fetch('php/refund.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ticket_id: ticketId,
            amount: amount,
            percent: percent,
            days: days
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(`✅ Возврат оформлен! Сумма ${data.amount} ₽ будет возвращена на карту`);
            closeRefundModal();
            
            // Обновляем localStorage
            updateLocalStorageAfterRefund(ticketId);
        } else {
            alert('❌ Ошибка: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        // Если сервер не доступен, делаем возврат локально
        processRefundLocally(ticketId, amount);
    });
}


// ========== ПОИСК И ФИЛЬТРАЦИЯ ==========
const searchInput = document.getElementById('searchInput'); // Убедитесь, что у инпута такой id
const eventCards = document.querySelectorAll('.event-card');
const categoryLinks = document.querySelectorAll('.nav-links a');
const categoryTitle = document.getElementById('categoryTitle');

// Функция для одновременной фильтрации и по поиску, и по категории
function filterEvents() {
    const searchText = searchInput ? searchInput.value.toLowerCase() : "";
    const activeCategory = categoryTitle.textContent.toLowerCase();

    eventCards.forEach(card => {
        const title = card.querySelector('.event-title').textContent.toLowerCase();
        const category = card.getAttribute('data-category').toLowerCase();
        
        // Переводим "Все события" в универсальное значение
        const isAll = activeCategory === "все события" || activeCategory === "все";
        
        // Логика: совпадает ли поиск И совпадает ли категория
        const matchesSearch = title.includes(searchText);
        const matchesCategory = isAll || category.includes(activeCategory.replace('ы', '').slice(0, 4)); 
        // .slice(0,4) поможет сопоставить "Концерты" и "concert" по смыслу, но лучше юзать четкое сравнение:

        // Улучшенное сравнение категорий
        let categoryToFilter = "все";
        if (activeCategory.includes("концерт")) categoryToFilter = "concert";
        if (activeCategory.includes("театр")) categoryToFilter = "theater";
        if (activeCategory.includes("спорт")) categoryToFilter = "sport";

        const finalCategoryMatch = (categoryToFilter === "все" || category === categoryToFilter);

        if (matchesSearch && finalCategoryMatch) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Слушатель для ввода в поиск
if (searchInput) {
    searchInput.addEventListener('input', filterEvents);
}

// Слушатель для кликов по категориям
categoryLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        const linkText = this.textContent.trim();
        const systemButtons = ["Вход", "Личный кабинет", "Стоимость", "Мои билеты"];
        
        if (systemButtons.includes(linkText)) return;
        
        e.preventDefault();
        categoryTitle.textContent = linkText; // Меняем заголовок (важно для фильтрации)
        filterEvents(); // Перезапускаем фильтр
    });
});


document.addEventListener('DOMContentLoaded', function() {
    // Выбираем все ссылки категорий и все карточки
    const catLinks = document.querySelectorAll('.cat-link');
    const eventCards = document.querySelectorAll('.event-card');
    const categoryTitle = document.getElementById('categoryTitle');

    catLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault(); // Чтобы страница не прыгала вверх при клике

            // 1. Убираем класс 'active' у всех и даем текущей
            catLinks.forEach(item => item.classList.remove('active'));
            this.classList.add('active');

            // 2. Получаем тип фильтра из атрибута data-type
            const filterType = this.getAttribute('data-type');

            // 3. Обновляем текст заголовка
            categoryTitle.textContent = this.textContent;

            // 4. Фильтруем карточки
            eventCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (filterType === 'all' || cardCategory === filterType) {
                    card.style.display = 'block'; // Показываем
                } else {
                    card.style.display = 'none'; // Скрываем
                }
            });
        });
    });
});

// Получаем элемент шапки
const header = document.querySelector('header');
let lastScrollPosition = window.pageYOffset;

window.addEventListener('scroll', () => {
    const currentScrollPosition = window.pageYOffset;
    
    // Проверяем направление скролла
    if (currentScrollPosition > lastScrollPosition && currentScrollPosition > 100) {
        // Прокручиваем вниз, прячем шапку
        header.classList.add('header-hidden');
    } else {
        // Прокручиваем вверх, показываем шапку
        header.classList.remove('header-hidden');
    }
    
    // Обновляем последнюю позицию скролла
    lastScrollPosition = currentScrollPosition;
});
