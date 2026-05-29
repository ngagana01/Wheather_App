
const API_KEY = '435db9b60c1762fe68c9a0d6988bde42';


const BASE_URL = 'https://api.openweathermap.org/data/2.5';


const WEATHER_ICONS = {
  '01': '☀️',   
  '02': '⛅',   
  '03': '☁️',   
  '04': '☁️',   
  '09': '🌧️',  
  '10': '🌦️',  
  '11': '⛈️',  
  '13': '❄️',   
  '50': '🌫️'   
};


const BG_MAP = {
  clear:        '#1a6bb5',
  clouds:       '#607d8b',
  rain:         '#37474f',
  drizzle:      '#455a64',
  thunderstorm: '#263238',
  snow:         '#4a6fa5',
  mist:         '#78909c',
  fog:          '#78909c',
  haze:         '#78909c',
  smoke:        '#616161',
  dust:         '#8d6e63',
  sand:         '#a1887f',
  ash:          '#546e7a',
  squall:       '#37474f',
  tornado:      '#212121'
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];


const cityInput  = document.getElementById('cityInput');
const searchBtn  = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorEl    = document.getElementById('errorEl');
const loadingEl  = document.getElementById('loadingEl');


cityInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') fetchWeather();
});



function showLoading(show) {
  loadingEl.classList.toggle('hidden', !show);
  searchBtn.disabled = show;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
  weatherCard.classList.add('hidden');
}

function hideError() {
  errorEl.classList.add('hidden');
}

function getWeatherIcon(iconCode) {
  const prefix = iconCode.substring(0, 2);
  return WEATHER_ICONS[prefix] || '🌡️';
}

function setBackground(conditionMain) {
  const key = conditionMain.toLowerCase();
  document.body.style.background = BG_MAP[key] || '#1a6bb5';
}

function getFormattedDateTime() {
  const now = new Date();
  const date = now.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const time = now.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  });
  return date + ' · ' + time;
}



async function fetchWeather() {
  const city = cityInput.value.trim();

  if (!city) return;

  
  if (API_KEY === 'YOUR_API_KEY_HERE') {
    showError('⚠️ Please add your OpenWeatherMap API key in script.js (line 4).');
    return;
  }

  hideError();
  showLoading(true);
  weatherCard.classList.add('hidden');

  try {
    
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`),
      fetch(`${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`)
    ]);

    if (!currentRes.ok) {
      const err = await currentRes.json();
      throw new Error(err.message || 'City not found');
    }

    const currentData  = await currentRes.json();
    const forecastData = await forecastRes.json();

    renderCurrentWeather(currentData);
    renderForecast(forecastData);

    weatherCard.classList.remove('hidden');

  } catch (err) {
    const msg = err.message === 'city not found'
      ? 'City not found. Please check the spelling and try again.'
      : err.message;
    showError('❌ ' + msg);

  } finally {
    showLoading(false);
  }
}



function renderCurrentWeather(data) {
  const condition = data.weather[0].main;

  setBackground(condition);

  document.getElementById('cityName').textContent    = data.name;
  document.getElementById('countryCode').textContent = data.sys.country;
  document.getElementById('dateTime').textContent    = getFormattedDateTime();
  document.getElementById('weatherIcon').textContent = getWeatherIcon(data.weather[0].icon);
  document.getElementById('temperature').textContent = Math.round(data.main.temp) + '°C';
  document.getElementById('feelsLike').textContent   = 'Feels like ' + Math.round(data.main.feels_like) + '°C';
  document.getElementById('condition').textContent   = data.weather[0].description;

  document.getElementById('humidity').innerHTML =
    data.main.humidity + '<span class="stat-unit">%</span>';

  document.getElementById('windSpeed').innerHTML =
    Math.round(data.wind.speed * 3.6) + '<span class="stat-unit">km/h</span>';

  document.getElementById('visibility').innerHTML =
    (data.visibility / 1000).toFixed(1) + '<span class="stat-unit">km</span>';

  document.getElementById('pressure').innerHTML =
    data.main.pressure + '<span class="stat-unit">hPa</span>';
}



function renderForecast(data) {
  // Group forecast entries by date
  const daily = {};
  data.list.forEach(function (item) {
    const date = item.dt_txt.split(' ')[0];
    if (!daily[date]) daily[date] = [];
    daily[date].push(item);
  });

  
  const dates = Object.keys(daily).slice(0, 5);
  const grid  = document.getElementById('forecastGrid');
  grid.innerHTML = '';

  dates.forEach(function (dateStr) {
    const entries = daily[dateStr];
    const temps   = entries.map(function (e) { return e.main.temp; });
    const hi      = Math.round(Math.max(...temps));
    const lo      = Math.round(Math.min(...temps));

    
    const mid  = entries[Math.floor(entries.length / 2)];
    const icon = getWeatherIcon(mid.weather[0].icon);

    
    const dayName = DAYS[new Date(dateStr + 'T12:00:00').getDay()];

    const dayEl = document.createElement('div');
    dayEl.className = 'forecast-day';
    dayEl.innerHTML =
      '<div class="f-day">'   + dayName + '</div>' +
      '<div class="f-icon">'  + icon    + '</div>' +
      '<div class="f-temps">' + hi      + '°</div>' +
      '<div class="f-lo">'    + lo      + '°</div>';

    grid.appendChild(dayEl);
  });
}
