/**
 * Gallery Slide Image (GSI)
 * @description Модуль фотогалереи с тремя режимами: simple, multiple, vertical
 * @version 1.0.0
 * @date 2026-06-26
 * @license MIT
 * @copyright 2026 GeorgKachalkin
 * @author GeorgKachalkin + Qwen Assistant
 */

(function() {
    'use strict';

    class GallerySlideImage {
        constructor() {
            this.currentGallery = [];
            this.currentIndex = 0;
            this.overlay = null;
            this.isOpen = false;
            this.mode = 'simple';
            this.thumbnailsVisible = false;
            this.init();
        }

        init() {
            // Делегирование событий
            document.addEventListener('click', (e) => {
                const link = e.target.closest('a[data-gsi-simple], a[data-gsi-multiple], a[data-gsi-vertical]');
                if (link) {
                    e.preventDefault();
                    this.openGallery(link);
                }
            });

            // Клавиатура
            document.addEventListener('keydown', (e) => {
                if (!this.isOpen) return;
                
                switch(e.key) {
                    case 'Escape':
                        this.close();
                        break;
                    case 'ArrowLeft':
                        this.prev();
                        break;
                    case 'ArrowRight':
                        this.next();
                        break;
                }
            });
        }

        openGallery(clickedLink) {
            // Определяем режим
            if (clickedLink.hasAttribute('data-gsi-simple')) {
                this.mode = 'simple';
            } else if (clickedLink.hasAttribute('data-gsi-multiple')) {
                this.mode = 'multiple';
            } else if (clickedLink.hasAttribute('data-gsi-vertical')) {
                this.mode = 'vertical';
            }

            // Находим контейнер контента
            const container = clickedLink.closest('.news-content, .post-body, .comment-body, .content, article, main') || document.body;
            
            // Находим все ссылки с нужным атрибутом в контейнере
            const selector = `a[data-gsi-${this.mode}]`;
            const links = container.querySelectorAll(selector);
            
            // Собираем галерею
            this.currentGallery = Array.from(links).map(l => this.getImageData(l));
            
            // Находим индекс кликнутой картинки
            this.currentIndex = Array.from(links).indexOf(clickedLink);
            
            if (this.currentIndex === -1) this.currentIndex = 0;

            this.createOverlay();
            this.showImage();
            this.isOpen = true;
        }

        getImageData(link) {
            const img = link.querySelector('img');
            if (!img) return { src: link.href, alt: '', title: '', element: link };

            const src = link.href || img.dataset.src || img.src;
            const alt = img.alt || '';
            const title = alt; // Title всегда из alt

            return {
                src: src,
                alt: alt,
                title: title,
                element: link
            };
        }

        createOverlay() {
            if (this.overlay) {
                this.overlay.remove();
            }

            this.overlay = document.createElement('div');
            this.overlay.className = `gsi-overlay gsi-mode-${this.mode}`;
            
			this.overlay.innerHTML = `
				<!-- Кнопка закрытия в правом верхнем углу -->
				<button class="gsi-close" aria-label="Закрыть" title="Закрыть">×</button>
				
				<div class="gsi-main">
					<div class="gsi-content">
						<div class="gsi-slides-wrapper">
							${this.currentGallery.map((item, i) => `
								<div class="gsi-slide ${i === this.currentIndex ? 'active' : ''}" data-index="${i}">
									<img src="${item.src}" alt="${item.alt}" />
									${item.title ? `<div class="gsi-title">${item.title}</div>` : ''}
								</div>
							`).join('')}
						</div>
					</div>

					<!-- Панель управления ПОД картинкой -->
					<div class="gsi-controls">
						<div class="gsi-nav-section">
							<button class="gsi-btn gsi-prev" aria-label="Предыдущее" title="Предыдущее">‹</button>
							<button class="gsi-btn gsi-next" aria-label="Следующее" title="Следующее">›</button>
							<span class="gsi-counter">${this.currentIndex + 1} из ${this.currentGallery.length}</span>
						</div>
						
						<div class="gsi-actions-section">
							<button class="gsi-btn gsi-thumbnails" aria-label="Миниатюры" title="Показать миниатюры">▣</button>
							<button class="gsi-btn gsi-share" aria-label="Скопировать ссылку" title="Скопировать ссылку">🔗</button>
						</div>
					</div>
				</div>
				
				<!-- Панель миниатюр -->
				<div class="gsi-thumbnails-panel" style="display: none;">
					<div class="gsi-thumbnails-list">
						${this.currentGallery.map((item, i) => `
							<img class="gsi-thumbnail ${i === this.currentIndex ? 'active' : ''}" src="${item.src}" alt="${item.alt}" data-index="${i}" />
						`).join('')}
					</div>
				</div>
			`;

            document.body.appendChild(this.overlay);
            document.body.style.overflow = 'hidden';

            // Обработчики событий
            this.overlay.querySelector('.gsi-close').addEventListener('click', () => this.close());
            this.overlay.querySelector('.gsi-prev').addEventListener('click', () => this.prev());
            this.overlay.querySelector('.gsi-next').addEventListener('click', () => this.next());
            this.overlay.querySelector('.gsi-thumbnails').addEventListener('click', () => this.toggleThumbnails());
            this.overlay.querySelector('.gsi-share').addEventListener('click', () => this.share());
            
            // Клик по миниатюрам
            this.overlay.querySelectorAll('.gsi-thumbnail').forEach(thumb => {
                thumb.addEventListener('click', () => {
                    const index = parseInt(thumb.dataset.index);
                    this.goTo(index);
                });
            });

            // Touch-события
            let touchStartX = 0;
            let touchStartY = 0;

            this.overlay.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
                touchStartY = e.changedTouches[0].screenY;
            }, { passive: true });

            this.overlay.addEventListener('touchend', (e) => {
                const touchEndX = e.changedTouches[0].screenX;
                const touchEndY = e.changedTouches[0].screenY;
                
                if (this.mode === 'vertical') {
                    this.handleSwipeVertical(touchStartY, touchEndY);
                } else {
                    this.handleSwipeHorizontal(touchStartX, touchEndX);
                }
            }, { passive: true });
        }

        handleSwipeHorizontal(startX, endX) {
            const diff = startX - endX;
            const threshold = 50;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        }

        handleSwipeVertical(startY, endY) {
            const diff = startY - endY;
            const threshold = 50;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        }

        showImage() {
            const slides = this.overlay.querySelectorAll('.gsi-slide');
            const thumbnails = this.overlay.querySelectorAll('.gsi-thumbnail');
            const counter = this.overlay.querySelector('.gsi-counter');
            const prevBtn = this.overlay.querySelector('.gsi-prev');
            const nextBtn = this.overlay.querySelector('.gsi-next');

            if (this.mode === 'multiple') {
                // Показываем по 3 слайда одновременно
                const visibleCount = 3;
                slides.forEach((slide, i) => {
                    const isVisible = i >= this.currentIndex && i < this.currentIndex + visibleCount;
                    slide.classList.toggle('active', isVisible);
                });
            } else {
                // Для simple и vertical — показываем один слайд
                slides.forEach((slide, i) => {
                    slide.classList.toggle('active', i === this.currentIndex);
                });
            }

            // Обновляем миниатюры
            thumbnails.forEach((thumb, i) => {
                thumb.classList.toggle('active', i === this.currentIndex);
            });

            // Прокручиваем миниатюру в видимую область
            const activeThumb = thumbnails[this.currentIndex];
            if (activeThumb) {
                activeThumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }

            // Обновляем счётчик
            counter.textContent = `${this.currentIndex + 1} из ${this.currentGallery.length}`;

            // Кнопки навигации
            const showNav = this.currentGallery.length > 1;
            prevBtn.style.display = showNav ? 'flex' : 'none';
            nextBtn.style.display = showNav ? 'flex' : 'none';
            
            // Блокируем кнопки на границах
            const step = this.mode === 'multiple' ? 3 : 1;
            prevBtn.disabled = this.currentIndex === 0;
            nextBtn.disabled = this.currentIndex >= this.currentGallery.length - step;
        }

        next() {
            const step = this.mode === 'multiple' ? 3 : 1;
            if (this.currentIndex < this.currentGallery.length - step) {
                this.currentIndex += step;
                this.showImage();
            }
        }

        prev() {
            const step = this.mode === 'multiple' ? 3 : 1;
            if (this.currentIndex >= step) {
                this.currentIndex -= step;
                this.showImage();
            }
        }

        goTo(index) {
            if (index >= 0 && index < this.currentGallery.length) {
                this.currentIndex = index;
                this.showImage();
            }
        }

        toggleThumbnails() {
            const panel = this.overlay.querySelector('.gsi-thumbnails-panel');
            this.thumbnailsVisible = !this.thumbnailsVisible;
            panel.style.display = this.thumbnailsVisible ? 'block' : 'none';
        }

        share() {
            const item = this.currentGallery[this.currentIndex];
            if (!item) return;

            // Формируем полный URL если он относительный
            let url = item.src;
            if (url.startsWith('/')) {
                url = window.location.origin + url;
            }

            // Пробуем современный API
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(url).then(() => {
                    this.showNotification('Ссылка скопирована в буфер обмена');
                }).catch(() => {
                    this.fallbackCopy(url);
                });
            } else {
                this.fallbackCopy(url);
            }
        }

        fallbackCopy(text) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            textarea.style.top = '-9999px';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            
            try {
                const success = document.execCommand('copy');
                if (success) {
                    this.showNotification('Ссылка скопирована в буфер обмена');
                } else {
                    this.showNotification('Не удалось скопировать ссылку', 'error');
                }
            } catch (err) {
                this.showNotification('Не удалось скопировать ссылку', 'error');
            }
            
            document.body.removeChild(textarea);
        }

        showNotification(message, type = 'success') {
            if (typeof NT_Notice === 'function') {
                NT_Notice({ type: type, message: message });
            } else if (typeof UM_Alert === 'function') {
                UM_Alert({ message: message, type: type });
            } else {
                alert(message);
            }
        }

        close() {
            if (this.overlay) {
                this.overlay.style.opacity = '0';
                setTimeout(() => {
                    this.overlay.remove();
                    this.overlay = null;
                    document.body.style.overflow = '';
                    this.isOpen = false;
                    this.thumbnailsVisible = false;
                }, 300);
            }
        }
    }

    // Инициализация
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => new GallerySlideImage());
    } else {
        new GallerySlideImage();
    }

    // Экспорт
    window.GallerySlideImage = GallerySlideImage;
    window.GSI = GallerySlideImage;

})();