// Тестирование функций получения данных для графиков
const { getDailyRates } = require('./services/currencyService');

async function testCharts() {
    console.log('Testing BRL chart data...');
    try {
        const brlData = await getDailyRates('BRL');
        console.log(`BRL chart data points: ${brlData.length}`);
        if (brlData.length > 0) {
            console.log(`Latest BRL data point:`, brlData[brlData.length - 1]);
        }
    } catch (error) {
        console.error('Error getting BRL chart data:', error.message);
    }

    console.log('\nTesting ARS chart data...');
    try {
        const arsData = await getDailyRates('ARS');
        console.log(`ARS chart data points: ${arsData.length}`);
        if (arsData.length > 0) {
            console.log(`Latest ARS data point:`, arsData[arsData.length - 1]);
        }
    } catch (error) {
        console.error('Error getting ARS chart data:', error.message);
    }
}

// Примечание: этот тест не будет работать напрямую с TypeScript файлом
// Он приведен для демонстрации логики тестирования
console.log('Этот тест нужно адаптировать для работы с TypeScript модулями');
console.log('или проверить работу через запущенное веб-приложение');