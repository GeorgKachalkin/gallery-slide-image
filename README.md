# gallery-slide-image
Gallery Slide Image (GSI)

**Gallery Slide Image (GSI)** — это легковесный фотогалерея с навигацией. Поддерживает три режима отображения, полностью на чистом JavaScript без зависимостей.

- **GallerySlideImage()** - ручная программная инициализация (`new GallerySlideImage();` или `new GSI();`)

## ✨ Особенности

- 🎨 **Три режима** — simple (одно фото), multiple (по 3 фото), vertical (вертикальная лента)
- 🖼️ **Миниатюры** — панель с превью всех изображений
- 📋 **Копирование ссылки** — быстрое получение URL изображения
- 🏷️ **Подписи** — автоматический заголовок из alt
- 📱 **Адаптивность** — работает на всех устройствах
- 👆 **Touch-события** — свайпы для мобильных
- ⌨️ **Клавиатура** — управление стрелками, закрытие по Escape
- 🎯 **Автогруппировка** — все изображения в одном контейнере объединяются
- 🔗 **Unicode-символы** — без зависимости от FontAwesome
- 📦 **Без зависимостей** — чистый JavaScript
- 🪶 **Легковесный** — ~8KB
- 🆓 **MIT лицензия** — полная свобода использования

## 📋 Требования

### Обязательные требования

| Требование | Минимальная версия | Описание |
|------------|-------------------|----------|
| **Браузер** | ES6+ | Chrome 60+, Firefox 55+, Safari 11+, Edge 79+ |

## 📦 Установка

### Шаг 1: Подключите CSS

Скопируйте CSS из файла `gs-image.css` в ваш основной файл стилей или подключите отдельно:

```html
<link rel="stylesheet" href="/gallery-slide-image/gs-image.css">
```

### Шаг 2: Подключите JavaScript

```html
<script src="/gallery-slide-image/gs-image.js"></script>
```

### Шаг 3: Инициализация

Галерея инициализируется автоматически через делегирование событий.

### Шаг 4: Использование

**HTML разметка**

- Режим Simple (листание по одному):
```html
<a href="/images/photo1.jpg" data-gsi-simple class="img-link">
    <img src="/images/photo1.jpg" alt="Закат над морем" class="img-fluid" />
</a>
<a href="/images/photo2.jpg" data-gsi-simple class="img-link">
    <img src="/images/photo2.jpg" alt="Горный пейзаж" class="img-fluid" />
</a>
<a href="/images/photo3.jpg" data-gsi-simple class="img-link">
    <img src="/images/photo3.jpg" alt="Лесная тропа" class="img-fluid" />
</a>
```

> Все изображения с data-gsi-simple в одном контейнере контента автоматически группируются в галерею.

- Режим Multiple (показ по 3 изображения):
```html
<a href="/images/photo1.jpg" data-gsi-multiple class="img-link">
    <img src="/images/photo1.jpg" alt="Фото 1" class="img-fluid" />
</a>
<a href="/images/photo2.jpg" data-gsi-multiple class="img-link">
    <img src="/images/photo2.jpg" alt="Фото 2" class="img-fluid" />
</a>
<a href="/images/photo3.jpg" data-gsi-multiple class="img-link">
    <img src="/images/photo3.jpg" alt="Фото 3" class="img-fluid" />
</a>
<a href="/images/photo4.jpg" data-gsi-multiple class="img-link">
    <img src="/images/photo4.jpg" alt="Фото 4" class="img-fluid" />
</a>
```

> При клике на любое изображение откроются сразу 3, листание группами по 3.

- Режим Vertical (вертикальное листание):
```html
<a href="/images/photo1.jpg" data-gsi-vertical class="img-link">
    <img src="/images/photo1.jpg" alt="Фото 1" class="img-fluid" />
</a>
<a href="/images/photo2.jpg" data-gsi-vertical class="img-link">
    <img src="/images/photo2.jpg" alt="Фото 2" class="img-fluid" />
</a>
```

## 🎯 Как это работает

**Принцип группировки**

- GSI автоматически находит все ссылки с одним атрибутом внутри ближайшего контейнера контента:
```html
.news-content, .post-body, .comment-body, .content, article, main
```

- Это означает, что:
- [x] Изображения одной новости → одна галерея
- [x] Изображения одного комментария → отдельная галерея
- [x] Изображения на разных страницах → не пересекаются
Источник подписи (title)
Подпись под изображением берётся из атрибута alt внутреннего `<img>`:
```html
<a href="photo.jpg" data-gsi-simple>
    <img src="photo-thumb.jpg" alt="Это будет подписью" />
</a>
```

**Lazy Loading**

- GSI поддерживает `data-src` для ленивой загрузки:

```html
<a href="photo.jpg" data-gsi-simple>
    <img data-src="photo.jpg" alt="Ленивая загрузка" class="lazy" />
</a>
```

## 🏗️ HTML структура

**Data-атрибуты:**

| Атрибут | Описание | Обязательный |
| ----------- | ----------- | ----------- |
| data-gsi-simple	| Режим "одно фото"	| Один из трёх |
| data-gsi-multiple	| Режим "3 фото одновременно"	| Один из трёх |
| data-gsi-vertical	| Режим "вертикальная лента"	| Один из трёх |

## 🔧 JavaScript API

- GSI использует делегирование событий, поэтому ручная инициализация не требуется.

## 🎨 Кастомизация

- Вы можете легко изменить внешний вид, переопределив CSS классы:
```html
/* Основной оверлей */
.gsi-overlay {
    background: rgba(0, 0, 0, 0.95); /* Фон */
}

/* Кнопка закрытия */
.gsi-close {
    width: 44px;
    height: 44px;
    background: rgba(255, 255, 255, 0.1);
}

/* Панель управления */
.gsi-controls {
    background: rgba(0, 0, 0, 0.6);
    border-radius: 30px;
}

/* Кнопки */
.gsi-btn {
    width: 38px;
    height: 38px;
    background: rgba(255, 255, 255, 0.1);
}

.gsi-btn:hover {
    background: rgba(255, 255, 255, 0.25);
}

/* Миниатюры */
.gsi-thumbnail {
    width: 70px;
    height: 70px;
}

.gsi-thumbnail.active {
    border-color: #fff;
}
```

## 🔌 Интеграция с другими модулями

- Unified Modal System (UM) — открытие видео в модальном окне
```html
UM_ShowModal({
    url: '',
    title: 'Фотогалерея',
    width: 900,
    onLoad: function(html, api) {
        api.setContent(`
            <div class="gallery-grid">
                <a href="/img/1.jpg" data-gsi-simple><img src="/img/1-thumb.jpg" /></a>
                <a href="/img/2.jpg" data-gsi-simple><img src="/img/2-thumb.jpg" /></a>
            </div>
        `);
        // GSI работает через делегирование — ничего инициализировать не нужно
    }
});
```

### 🙏 Благодарности
- Проект разработан при поддержке AI-ассистента [Qwen](https://qwen.ai).
Логика архитектуры, рефакторинг кода и документация создавались совместно.