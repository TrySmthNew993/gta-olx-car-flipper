<p align="center">
  <img src="./public/logo.svg" alt="АвтоПерекуп: Тіньовий OLX" width="96" height="96" />
</p>

<h1 align="center">АвтоПерекуп: Тіньовий OLX</h1>

<p align="center">
  Браузерний симулятор перепродажу авто, який поєднує атмосферу автівок і поліцейських ризиків у дусі GTA з віртуальним маркетплейсом OLX (легальні авто та уявно викрадені тачки).
</p>

<p align="center">
  <a href="https://trysmthnew993.github.io/gta-olx-car-flipper/"><strong>Грати онлайн (GitHub Pages)</strong></a>
  ·
  <a href="https://trysmthnew993.github.io/"><strong>Каталог Apexware</strong></a>
</p>

---

## Основні можливості

- **46 реальних автомобілів із фото** у 7 класах:
  - **Економ:** Daewoo Lanos, Honda Civic, Volkswagen Golf IV, Smart Fortwo.
  - **Седан:** Škoda Octavia A7, Subaru Impreza WRX, Toyota Camry XV50, Volkswagen Passat B8, Audi A6 S-Line, Mercedes-Benz E63 AMG, BMW 330i G20, BMW M5 F90.
  - **Позашляховик:** Mazda CX-5, Volkswagen Tiguan, Toyota RAV4 Hybrid, Chevrolet Suburban, Land Rover Range Rover Sport, Porsche Cayenne, BMW X5 G05, Mercedes-AMG G 63.
  - **Маслкар:** Chevrolet Camaro SS, Dodge Challenger R/T, Ford Mustang GT.
  - **Люкс:** Lexus LX 570, Tesla Model S Plaid, Cadillac Escalade, Mercedes-Benz S 580 W223, Porsche Panamera Turbo, Mercedes-Maybach S 680, Bentley Continental GT, Bentley Bentayga, Rolls-Royce Cullinan, Rolls-Royce Ghost, Rolls-Royce Phantom VIII.
  - **Спорткар:** Nissan GT-R R35, Dodge Viper SRT, Audi R8 V10, Porsche 911 GT3.
  - **Суперкар:** Lamborghini Murciélago, Lamborghini Urus, Ferrari 458 Italia, Lamborghini Huracán, McLaren 720S, Ferrari 488 GTB, Ferrari SF90 Stradale, Bugatti Veyron 16.4.

- **Віртуальний OLX Автобазар:**
  - Пошук, фільтрація за класом та сортування оголошень.
  - Платний огляд та перевірка VIN перед купівлею (виявлення скрученого пробігу, прихованих пошкоджень та авто в розшуку).
  - Інтерактивний чат-торг із продавцями та покупцями з різними тактиками й шкалою терпіння NPC.

- **Тіньовий Чат і до 6 міні-ігор злому під спільним таймером:**
  - Чим дорожче авто — тим складніший захист (від 2 до 6 послідовних міні-ігор на **єдиному спільному таймері**, який не скидається між етапами):
    1. **Копіювання смарт-ключа** — запамʼятай і повтори RF-послідовність частот (`315/433/868/2.4GHz`).
    2. **Сигналізація** — переріж потрібні дроти (5–6 дротів) за схемою, не зачепивши сирену.
    3. **Код ЕБУ** — введи правильну послідовність hex-байтів із 3×3 матриці (на VIP-рівні матриця перемішується після кожного вводу).
    4. **GPS-глушник** — вирівняй 4 супутникові канали у вузьку зелену зону.
    5. **Механічний замок** — швидка таймінг-міні-гра на 4–5 вузьких пінів.
    6. **Запалювання** — затисни та відпусти напругу в зеленій зоні (2–3 іскри без перевантаження).
  - Система розшуку GTA (0–5 зірок), хабарі та ризик облави на гараж.

- **Гараж, СТО та «сірі» схеми:**
  - Мийка, капітальний ремонт, перефарбування, тюнінг (`Stage 1–3`), розширення гаража до 8 місць.
  - Скрутка пробігу (ризик негативного відгуку) та перебивка VIN-номера (захист від підстави копів під прикриттям).

- **Реіграбельність:**
  - **4 стартові сценарії (Origins):** *Чесний Перекуп*, *Нічний Угонщик*, *Мажор із Печерська*, *Хардкор «З нуля»*.
  - **7 щоденних подій ринку:** *Бум на Люкс (+18%)*, *Зліт суперкарів (+20%)*, *Акція на СТО (-35%)*, *Операція «Перехоплення»* тощо.
  - **VIP-контракти, 5 постійних перків, карʼєрні ранги та 8 досягнень.**
  - **Мобільна адаптація:** нижня навігаційна панель, bottom-sheet модалки та тач-управління.

---

## Стек технологій

- **React 19** + **TypeScript**
- **Vite 8** + **Tailwind CSS 4**
- **Lucide React** (іконки)
- **Vitest** + **Oxlint**
- **GitHub Actions** → **GitHub Pages**

---

## Локальний запуск і перевірка

```bash
npm install
npm run dev      # Локальний сервер розробки
npm test         # Юніт-тести (Vitest)
npm run lint     # Перевірка лінтером (Oxlint)
npm run build    # TypeScript + production-збірка у dist/
```
