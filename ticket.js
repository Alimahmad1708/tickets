    // --- 5. КНОПКА "МОИ БИЛЕТЫ" (простейшая версия) ---
    
    // Добавляем модальное окно для билетов, если его нет
    if (!document.getElementById('ticketsModal')) {
        const ticketsModal = document.createElement('div');
        ticketsModal.id = 'ticketsModal';
        ticketsModal.className = 'modal';
        ticketsModal.innerHTML = `
            <div class="modal-content">
                <span class="close" id="closeTickets">&times;</span>
                <h2>🎫 Мои билеты</h2>
                <div id="ticketsList"></div>
            </div>
        `;
        document.body.appendChild(ticketsModal);
    }
    
    // Находим кнопку
    const ticketsBtn = document.getElementById('myTicketsBtn');
    const ticketsModal = document.getElementById('ticketsModal');
    const ticketsList = document.getElementById('ticketsList');
    
    // Открываем окно при клике
    if (ticketsBtn) {
        ticketsBtn.addEventListener('click', function() {
            ticketsModal.style.display = 'flex';
            
            // Проверяем есть ли билеты
            const savedTickets = localStorage.getItem('myTickets');
            if (!savedTickets) {
                ticketsList.innerHTML = '<p>У вас пока нет билетов</p>';
            } else {
                const tickets = JSON.parse(savedTickets);
                if (tickets.length === 0) {
                    ticketsList.innerHTML = '<p>У вас пока нет билетов</p>';
                } else {
                    let html = '<ul>';
                    tickets.forEach(ticket => {
                        html += `<li>${ticket.title} - ${ticket.price}</li>`;
                    });
                    html += '</ul>';
                    ticketsList.innerHTML = html;
                }
            }
        });
    }
    
    // Закрываем окно
    const closeTicketsBtn = document.getElementById('closeTickets');
    if (closeTicketsBtn) {
        closeTicketsBtn.addEventListener('click', function() {
            ticketsModal.style.display = 'none';
        });
    }
    
    // Закрываем при клике вне окна
    window.addEventListener('click', function(event) {
        if (event.target === ticketsModal) {
            ticketsModal.style.display = 'none';
        }
    });
    
    // Функция для покупки билетов
    window.buyTicket = function(eventTitle, eventPrice, eventDate, eventPlace) {
        // Получаем текущие билеты
        let tickets = JSON.parse(localStorage.getItem('myTickets') || '[]');
        
        // Добавляем новый билет
        tickets.push({
            title: eventTitle,
            price: eventPrice,
            date: eventDate,
            place: eventPlace,
            time: new Date().toLocaleString()
        });
        
        // Сохраняем
        localStorage.setItem('myTickets', JSON.stringify(tickets));
        
        alert(`Билет на "${eventTitle}" куплен!`);
    };
    
    // Делаем кнопки "Купить билет" активными
    setTimeout(function() {
        const buyButtons = document.querySelectorAll('.buy-btn');
        
        buyButtons.forEach(button => {
            button.addEventListener('click', function() {
                const card = this.closest('.event-card');
                const title = card.querySelector('.event-title').textContent;
                const price = card.querySelector('.price').textContent;
                const date = card.querySelector('.event-date').textContent;
                const place = card.querySelector('.venue').textContent;
                
                window.buyTicket(title, price, date, place);
            });
        });
    }, 1000);
    

    