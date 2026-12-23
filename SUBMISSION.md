# StudyLoad Lab: материалы для проверки

**[Репозиторий](https://github.com/artm4ik/studyload-lab)** · [Инструкция и архитектура](README.md) · [Декларация конкретной модели](AI_MODELS.md)

## Репозиторий и проект

Новый индивидуальный проект: планировщик учебной нагрузки с окнами доступности, дедлайнами и дневной ёмкостью. CLI читает JSON, распределяет блоки по 30 минут и сохраняет автономную HTML-страницу и машиночитаемый JSON с дефицитом. Код, демонстрационные данные, независимый эталон, тесты, два CI и документация созданы для этой работы; прежний проект не использовался.

## Quality CI

- [Workflow](https://github.com/artm4ik/studyload-lab/actions/workflows/quality.yml) и [успешный запуск № 2](https://github.com/artm4ik/studyload-lab/actions/runs/51348913600) на [версии программы 8e9bd61](https://github.com/artm4ik/studyload-lab/commit/8e9bd61ba0752110709e0a1aac24069b641aadac). [Открыть журнал quality](https://github.com/artm4ik/studyload-lab/actions/runs/51348913600/job/158639125318).
- В журнале разверните **Validate scheduling behavior, error handling and end-to-end CLI**. Шесть тестов проверяют, среди прочего, перегрузку до срока, валидацию и фактическую запись обоих файлов отдельным процессом Node.js.
- Шаг **Cross-check 240 schedules against independent exhaustive oracle** сравнивает число своевременно назначенных блоков с независимым полным перебором на 240 малых календарях, проверяет окна доступности, вместимость и сохранение объёма работы.
- Первый запуск уже прошёл, но GitHub предупредил о Node.js 20 внутри внешних действий. В [следующем коммите](https://github.com/artm4ik/studyload-lab/commit/8e9bd61ba0752110709e0a1aac24069b641aadac) действия обновлены до v6 и добавлено сравнение свежего результата с версионируемым образцом. Проверки не отключались. Искусственных падений не создавалось.

## Project CI

- [Workflow](https://github.com/artm4ik/studyload-lab/actions/workflows/project.yml) · [успешный запуск № 2](https://github.com/artm4ik/studyload-lab/actions/runs/51348913449) · [таблица результата на странице запуска](https://github.com/artm4ik/studyload-lab/actions/runs/51348913449#summary-158639124740) · [скачать артефакт studyload-week](https://github.com/artm4ik/studyload-lab/actions/runs/51348913449/artifacts/17669765544).
- При push или ручном запуске workflow вычисляет календарь заново из [входной недели](examples/week.json), сравнивает с сохранённым образцом и публикует HTML и JSON. Это вычисление собственного кода, не копирование демонстрационного отчёта. Результат: из 13 запрошенных блоков помещаются 12, 1 не помещается до срока, а 1 остаётся свободным позднее.
- Артефакт хранится до 90 дней; после этого остаются [постоянная копия JSON](https://github.com/artm4ik/studyload-lab/blob/8e9bd61ba0752110709e0a1aac24069b641aadac/reports/demo/plan.json) и [HTML](https://github.com/artm4ik/studyload-lab/blob/8e9bd61ba0752110709e0a1aac24069b641aadac/reports/demo/index.html). Для просмотра HTML в браузере скачайте файл или откройте его из артефакта.

## Модели и ограничения

ИИ использовался в разработке: [AI_MODELS.md](AI_MODELS.md). В работающем приложении нет моделей и сетевых запросов. Задачи делимы на равнозначные блоки; зависимости и непрерывные занятия не поддерживаются. Для запуска нужен Node.js 22 или выше.
