



// Telegram WebApp
const tg = window.Telegram.WebApp;

// Включаем расширение на весь экран
tg.expand();

// Данные игрока
let player = {
    skulls: 0,
    taps: 0,
    perTap: 1,
    rank: "Слабак"
};

// Загрузка данных при запуске
async function loadData() {
    try {
        // Получаем user_id из Telegram
        const userId = tg.initDataUnsafe ? tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : 0 : 0;
        
        if (userId) {
            // Запрашиваем данные с сервера
            const response = await fetch("/api/user/" + userId);
            if (response.ok) {
                const data = await response.json();
                player = data;
                updateUI();
            }
        }
    } catch (error) {
        console.log("Ошибка загрузки:", error);
    }
}

// Обновление интерфейса
function updateUI() {
    document.getElementById('balance').textContent = player.skulls;
    document.getElementById('tapCount').textContent = player.taps;
    document.getElementById('rank').textContent = player.rank;
}

// Тап по черепу
document.getElementById('tapButton').addEventListener('click', async function() {
    // Анимация нажатия
    this.style.transform = 'scale(0.95)';
    setTimeout(function() {
        document.getElementById('tapButton').style.transform = 'scale(1)';
    }, 100);
    
    // Увеличиваем счет
    player.skulls += player.perTap;
    player.taps += 1;
    
    // Обновляем ранг
    updateRank();
    
    // Обновляем интерфейс
    updateUI();
    
    // Сохраняем на сервере
    await saveData();
    
    // Показываем бонус
    showBonus(player.perTap);
});

// Показ бонусного числа
function showBonus(amount) {
    const bonus = document.createElement('div');
    bonus.textContent = '+' + amount;
    bonus.style.cssText = 
        'position: fixed;' +
        'top: 50%;' +
        'left: 50%;' +
        'transform: translate(-50%, -50%);' +
        'color: #ff6b6b;' +
        'font-size: 24px;' +
        'font-weight: bold;' +
        'z-index: 100;' +
        'animation: floatUp 1s ease-out;';
    
    document.body.appendChild(bonus);
    
    setTimeout(function() {
        bonus.remove();
    }, 1000);
}

// Обновление ранга
function updateRank() {
    if (player.skulls >= 10000) player.rank = "👑 Киборг-Убийца";
    else if (player.skulls >= 5000) player.rank = "💀 Некромант";
    else if (player.skulls >= 1000) player.rank = "🔥 Охотник";
    else if (player.skulls >= 500) player.rank = "💪 Стойкий";
    else if (player.skulls >= 100) player.rank = "⚔️ Выживший";
    else if (player.skulls >= 10) player.rank = "💀 Новичок";
    else player.rank = "👶 Слабак";
}

// Сохранение данных
async function saveData() {
    try {
        const userId = tg.initDataUnsafe ? tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : 0 : 0;
        if (userId) {
            await fetch('/api/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: userId,
                    skulls: player.skulls,
                    taps: player.taps
                })
            });
        }
    } catch (error) {
        console.log("Ошибка сохранения:", error);
    }
}

// Модальные окна
function showStats() {
    document.getElementById('totalSkulls').textContent = player.skulls;
    document.getElementById('totalTaps').textContent = player.taps;
    document.getElementById('perTap').textContent = player.perTap;
    document.getElementById('userRank').textContent = player.rank;
    document.getElementById('statsModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('statsModal').style.display = 'none';
}

function showTop() {
    tg.showAlert("🏆 Топ игроков скоро появится!");
}

function showShop() {
    tg.showAlert("🏪 Магазин скоро откроется!");
}

function shareGame() {
    // ИСПРАВЛЕНО: без шаблонных строк
    const botLink = "https://t.me/simpleonebot_bot";
    const message = "👥 Пригласи друга в Черетапалку!\n\n" +
                    "Ссылка на бота:\n" + botLink + "\n\n" +
                    "Или команда:\n/start";
    
    tg.showAlert(message);
}

// Анимация
const style = document.createElement('style');
style.textContent = 
    '@keyframes floatUp {' +
    '    0% {' +
    '        opacity: 1;' +
    '        transform: translate(-50%, -50%);' +
    '    }' +
    '    100% {' +
    '        opacity: 0;' +
    '        transform: translate(-50%, -100%);' +
    '    }' +
    '}';
document.head.appendChild(style);

// Запуск при загрузке
loadData();

