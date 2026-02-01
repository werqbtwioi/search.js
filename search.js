// search.js - ПОЛНЫЙ МОДУЛЬ ПОИСКА (КАК ВО ВКОНТАКТЕ) - ИСПРАВЛЕННЫЙ
console.log('🔍 Загрузка модуля поиска (ВКонтакте стиль)...');

let searchTimeout = null;
let lastSearchQuery = '';
let searchResultsCache = {};
let isSearchModalOpen = false;

// ИНИЦИАЛИЗАЦИЯ ПОИСКА
function initializeSearch() {
    console.log('🔧 Инициализация поиска (ВКонтакте стиль)...');
    
    // Поиск в верхней панели - ВКОНТАКТЕ СТИЛЬ
    const mainSearch = document.getElementById('searchInput');
    if (mainSearch) {
        // Очищаем старые обработчики
        mainSearch.removeEventListener('input', handleGlobalSearch);
        mainSearch.removeEventListener('keypress', handleEnterKey);
        mainSearch.removeEventListener('focus', handleSearchFocus);
        mainSearch.removeEventListener('blur', handleSearchBlur);
        mainSearch.removeEventListener('click', handleSearchClick);
        
        // Новые обработчики
        mainSearch.addEventListener('input', handleGlobalSearch);
        mainSearch.addEventListener('keypress', handleEnterKey);
        mainSearch.addEventListener('focus', handleSearchFocus);
        mainSearch.addEventListener('blur', handleSearchBlur);
        mainSearch.addEventListener('click', handleSearchClick);
        
        console.log('✅ Поиск в верхней панели настроен');
    }
    
    // Поиск на вкладке поиска
    const userSearch = document.getElementById('userSearchInput');
    if (userSearch) {
        userSearch.addEventListener('input', handleUserSearch);
        userSearch.addEventListener('focus', () => {
            if (userSearch.value.trim()) {
                performUserSearch(userSearch.value.trim());
            }
        });
    }
    
    // Создаем модалку для результатов поиска
    createSearchResultsModal();
    
    // Показываем дефолтный вид на вкладке поиска
    showDefaultSearchView();
    
    console.log('✅ Поиск инициализирован (ВКонтакте стиль)');
}

// СОЗДАТЬ МОДАЛКУ ДЛЯ РЕЗУЛЬТАТОВ ПОИСКА
function createSearchResultsModal() {
    // Удаляем старую модалку если есть
    const oldModal = document.getElementById('searchResultsModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // Создаем новую модалку
    const modal = document.createElement('div');
    modal.id = 'searchResultsModal';
    modal.className = 'search-results-modal';
    modal.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: var(--bg-light);
        border-radius: 0 0 20px 20px;
        box-shadow: 0 20px 40px rgba(0,0,0,0.15);
        z-index: 1000;
        max-height: 500px;
        overflow-y: auto;
        display: none;
        border-top: 1px solid var(--border-light);
        margin-top: 10px;
    `;
    
    // Добавляем обработчик закрытия по клику вне модалки
    document.addEventListener('click', (e) => {
        const searchInput = document.getElementById('searchInput');
        const modal = document.getElementById('searchResultsModal');
        
        if (modal && modal.style.display === 'block') {
            // Если клик не по модалке и не по поиску
            if (!modal.contains(e.target) && e.target !== searchInput) {
                closeSearchResultsModal();
            }
        }
    });
    
    document.body.appendChild(modal);
    console.log('✅ Модалка результатов поиска создана');
}

// ОБРАБОТКА ВВОДА В ГЛОБАЛЬНОМ ПОИСКЕ
function handleGlobalSearch(e) {
    const query = e.target.value.trim();
    lastSearchQuery = query;
    
    clearTimeout(searchTimeout);
    
    if (query.length >= 1) {
        searchTimeout = setTimeout(() => {
            performGlobalSearch(query);
        }, 300);
    } else {
        closeSearchResultsModal();
    }
}

// ОБРАБОТКА НАЖАТИЯ ENTER В ПОИСКЕ
function handleEnterKey(e) {
    if (e.key === 'Enter') {
        const query = e.target.value.trim();
        if (query) {
            closeSearchResultsModal();
            // Переключаем на вкладку поиска с результатами
            if (typeof switchTab === 'function') {
                switchTab('search');
                setTimeout(() => {
                    const userSearchInput = document.getElementById('userSearchInput');
                    if (userSearchInput) {
                        userSearchInput.value = query;
                        userSearchInput.focus();
                        performUserSearch(query);
                    }
                }, 100);
            }
        }
    }
}

// ОБРАБОТКА ФОКУСА НА ПОИСКЕ
function handleSearchFocus(e) {
    const query = e.target.value.trim();
    if (query) {
        performGlobalSearch(query);
    } else {
        showRecentSearchesModal();
    }
}

// ОБРАБОТКА ПОТЕРИ ФОКУСА
function handleSearchBlur() {
    // Не закрываем сразу, даем время на клик по результатам
    setTimeout(() => {
        const modal = document.getElementById('searchResultsModal');
        if (modal) {
            const isMouseOverModal = modal.matches(':hover');
            if (!isMouseOverModal) {
                closeSearchResultsModal();
            }
        }
    }, 200);
}

// ОБРАБОТКА КЛИКА ПО ПОИСКУ
function handleSearchClick(e) {
    const query = e.target.value.trim();
    if (!query) {
        showRecentSearchesModal();
    }
}

// ПОКАЗАТЬ НЕДАВНИЕ ПОИСКИ В МОДАЛКЕ
function showRecentSearchesModal() {
    const modal = document.getElementById('searchResultsModal');
    if (!modal) return;
    
    const recentSearches = JSON.parse(localStorage.getItem('mxm_recent_searches')) || [];
    
    let contentHTML = '';
    
    if (recentSearches.length === 0) {
        contentHTML = `
            <div style="text-align: center; padding: 30px 20px;">
                <div style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;">🔍</div>
                <h3 style="margin-bottom: 10px; color: var(--text-light);">Начните поиск</h3>
                <p style="color: #666; margin-bottom: 5px;">Ищите по имени, ID или названию контекста</p>
                <p style="color: #888; font-size: 14px;">Результаты появятся здесь</p>
            </div>
        `;
    } else {
        contentHTML = `
            <div style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px;">
                    <h3 style="color: var(--text-light); font-size: 16px; font-weight: 600;">Недавние поиски</h3>
                    <button onclick="clearRecentSearches()" 
                            style="background: none; border: none; color: var(--primary-color); 
                                   cursor: pointer; font-size: 13px; padding: 5px 10px; border-radius: 6px;">
                        Очистить
                    </button>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
        `;
        
        recentSearches.slice(0, 5).forEach((search, index) => {
            contentHTML += `
                <div onclick="openRecentSearch('${search.query.replace(/'/g, "\\'")}')" 
                     style="display: flex; align-items: center; justify-content: space-between; 
                            padding: 12px; background: var(--surface-light); border-radius: 10px; 
                            cursor: pointer; transition: all 0.2s;"
                     onmouseenter="this.style.background='var(--surface-light)'; this.style.transform='translateX(3px)'"
                     onmouseleave="this.style.background='var(--surface-light)'; this.style.transform='translateX(0)'">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="font-size: 18px; color: #667eea;">🔍</div>
                        <div>
                            <div style="font-weight: 600; color: var(--text-light);">${search.query}</div>
                            <div style="font-size: 12px; color: #666;">${formatDate(search.timestamp)}</div>
                        </div>
                    </div>
                    <div style="color: #667eea; font-size: 12px; background: rgba(102, 126, 234, 0.1); 
                               padding: 2px 8px; border-radius: 10px;">
                        ${search.count} шт
                    </div>
                </div>
            `;
        });
        
        contentHTML += `
                </div>
                <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border-light);">
                    <div style="font-size: 13px; color: #666; text-align: center;">
                        Нажмите Enter для полного поиска
                    </div>
                </div>
            </div>
        `;
    }
    
    modal.innerHTML = contentHTML;
    modal.style.display = 'block';
    isSearchModalOpen = true;
    
    // Позиционируем модалку
    positionSearchModal();
}

// ОТКРЫТЬ НЕДАВНИЙ ПОИСК
function openRecentSearch(query) {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = query;
        searchInput.focus();
        performGlobalSearch(query);
    }
}

// ПОЗИЦИОНИРОВАТЬ МОДАЛКУ ПОИСКА
function positionSearchModal() {
    const searchInput = document.getElementById('searchInput');
    const modal = document.getElementById('searchResultsModal');
    const topBar = document.querySelector('.top-bar');
    
    if (searchInput && modal && topBar) {
        const inputRect = searchInput.getBoundingClientRect();
        const topBarRect = topBar.getBoundingClientRect();
        
        modal.style.width = `${inputRect.width}px`;
        modal.style.left = `${inputRect.left}px`;
        modal.style.top = `${topBarRect.bottom}px`;
        
        // Ограничиваем максимальную высоту
        const maxHeight = window.innerHeight - topBarRect.bottom - 20;
        modal.style.maxHeight = `${maxHeight}px`;
    }
}

// ВЫПОЛНИТЬ ГЛОБАЛЬНЫЙ ПОИСК (ВКОНТАКТЕ СТИЛЬ)
function performGlobalSearch(query) {
    if (!query) {
        closeSearchResultsModal();
        return;
    }
    
    console.log('🔍 Глобальный поиск:', query);
    
    // Сохраняем поиск в историю
    saveSearchToHistory(query, 0);
    
    // Проверяем кэш
    const cacheKey = `global_${query.toLowerCase()}`;
    if (searchResultsCache[cacheKey] && (Date.now() - searchResultsCache[cacheKey].timestamp < 30000)) {
        console.log('📦 Использую кэшированные результаты');
        showSearchResultsModal(searchResultsCache[cacheKey].results, query);
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    const results = {
        users: [],
        contexts: [],
        posts: []
    };
    
    // Поиск пользователей
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const currentUserId = window.currentUser?.id;
    
    results.users = users.filter(user => 
        user.id !== currentUserId && (
            user.username.toLowerCase().includes(lowerQuery) ||
            (user.userID && user.userID.toLowerCase().includes(lowerQuery)) ||
            (user.status && user.status.toLowerCase().includes(lowerQuery))
        )
    ).slice(0, 3); // Показываем только 3 пользователей в превью
    
    // Поиск контекстов
    if (window.contexts) {
        results.contexts = window.contexts.filter(context =>
            context.name.toLowerCase().includes(lowerQuery) ||
            (context.description && context.description.toLowerCase().includes(lowerQuery)) ||
            (context.contextID && context.contextID.toLowerCase().includes(lowerQuery))
        ).slice(0, 2); // Показываем 2 контекста
    }
    
    // Кэшируем результаты
    searchResultsCache[cacheKey] = {
        results: results,
        timestamp: Date.now()
    };
    
    // Очищаем старый кэш
    cleanupSearchCache();
    
    // Показываем результаты в модалке
    showSearchResultsModal(results, query);
}

// ПОКАЗАТЬ РЕЗУЛЬТАТЫ ПОИСКА В МОДАЛКЕ
function showSearchResultsModal(results, query) {
    const modal = document.getElementById('searchResultsModal');
    if (!modal) return;
    
    const totalResults = results.users.length + results.contexts.length + results.posts.length;
    
    let contentHTML = '';
    
    if (totalResults === 0) {
        contentHTML = `
            <div style="padding: 30px 20px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;">😕</div>
                <h3 style="margin-bottom: 10px; color: var(--text-light);">Ничего не найдено</h3>
                <p style="color: #666; margin-bottom: 5px;">По запросу "<strong>${query}</strong>"</p>
                <p style="color: #888; font-size: 14px;">Попробуйте другой запрос</p>
                <div style="margin-top: 20px;">
                    <button onclick="switchToFullSearch('${query.replace(/'/g, "\\'")}')" 
                            style="background: var(--primary-color); color: white; border: none; 
                                   padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px;">
                        Расширенный поиск
                    </button>
                </div>
            </div>
        `;
    } else {
        contentHTML = `
            <div style="padding: 20px;">
                <div style="margin-bottom: 15px;">
                    <div style="font-size: 12px; color: #667eea; margin-bottom: 5px;">Найдено ${totalResults} результатов</div>
                    <div style="font-weight: 600; color: var(--text-light);">По запросу: ${query}</div>
                </div>
        `;
        
        // Пользователи
        if (results.users.length > 0) {
            contentHTML += `
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                        <div style="font-size: 16px; color: #667eea;">👤</div>
                        <div style="font-weight: 600; color: var(--text-light);">Люди</div>
                        <div style="font-size: 12px; color: #667eea; background: rgba(102, 126, 234, 0.1); 
                                   padding: 2px 8px; border-radius: 10px;">
                            ${results.users.length}
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
            `;
            
            results.users.forEach(user => {
                contentHTML += createCompactUserCard(user);
            });
            
            contentHTML += `
                    </div>
                </div>
            `;
        }
        
        // Контексты
        if (results.contexts.length > 0) {
            contentHTML += `
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                        <div style="font-size: 16px; color: #667eea;">💬</div>
                        <div style="font-weight: 600; color: var(--text-light);">Контексты</div>
                        <div style="font-size: 12px; color: #667eea; background: rgba(102, 126, 234, 0.1); 
                                   padding: 2px 8px; border-radius: 10px;">
                            ${results.contexts.length}
                        </div>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
            `;
            
            results.contexts.forEach(context => {
                contentHTML += createCompactContextCard(context);
            });
            
            contentHTML += `
                    </div>
                </div>
            `;
        }
        
        // Кнопка "Все результаты"
        contentHTML += `
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid var(--border-light);">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div style="font-size: 13px; color: #666;">
                            Нажмите Enter для полного поиска
                        </div>
                        <button onclick="switchToFullSearch('${query.replace(/'/g, "\\'")}')" 
                                style="background: var(--primary-color); color: white; border: none; 
                                       padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 13px;">
                            Все результаты
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    modal.innerHTML = contentHTML;
    modal.style.display = 'block';
    isSearchModalOpen = true;
    
    // Позиционируем модалку
    positionSearchModal();
}

// СОЗДАТЬ КОМПАКТНУЮ КАРТОЧКУ ПОЛЬЗОВАТЕЛЯ
function createCompactUserCard(user) {
    const hasVoiceStatus = user.voiceStatus && new Date(user.voiceStatus.expiresAt) > new Date();
    const voiceStatusClass = hasVoiceStatus ? 'has-voice-status' : '';
    const voiceStatusPlayedClass = hasVoiceStatus && user.voiceStatus.listened ? 'voice-status-played' : '';
    
    return `
        <div onclick="openUserProfile('${user.id}')" 
             style="display: flex; align-items: center; gap: 12px; padding: 12px; 
                    background: var(--surface-light); border-radius: 12px; cursor: pointer;
                    transition: all 0.2s;"
             onmouseenter="this.style.background='var(--surface-light)'; this.style.transform='translateX(3px)'"
             onmouseleave="this.style.background='var(--surface-light)'; this.style.transform='translateX(0)'">
            <div style="position: relative;">
                <img src="${user.avatar || generateAvatar(user.username)}" 
                     style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; 
                            border: 2px solid ${hasVoiceStatus ? '#667eea' : 'var(--border-light)'};"
                     alt="${user.username}">
                ${hasVoiceStatus ? `
                    <div style="position: absolute; bottom: -2px; right: -2px; 
                                width: 12px; height: 12px; background: #667eea; 
                                border-radius: 50%; border: 2px solid white;"></div>
                ` : ''}
            </div>
            <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 600; font-size: 14px; color: var(--text-light); 
                            margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${user.username}
                </div>
                <div style="font-size: 12px; color: #667eea;">${user.userID || '@username'}</div>
            </div>
            <button onclick="startChatWithUser('${user.id}'); event.stopPropagation();"
                    style="background: rgba(102, 126, 234, 0.1); color: #667eea; border: none; 
                           padding: 6px 12px; border-radius: 8px; cursor: pointer; font-size: 12px; 
                           white-space: nowrap; transition: all 0.2s;"
                    onmouseenter="this.style.background='#667eea'; this.style.color='white'"
                    onmouseleave="this.style.background='rgba(102, 126, 234, 0.1)'; this.style.color='#667eea'">
                Написать
            </button>
        </div>
    `;
}

// СОЗДАТЬ КОМПАКТНУЮ КАРТОЧКУ КОНТЕКСТА
function createCompactContextCard(context) {
    return `
        <div onclick="selectContextById('${context.id}')" 
             style="display: flex; align-items: center; gap: 12px; padding: 12px; 
                    background: var(--surface-light); border-radius: 12px; cursor: pointer;
                    transition: all 0.2s;"
             onmouseenter="this.style.background='var(--surface-light)'; this.style.transform='translateX(3px)'"
             onmouseleave="this.style.background='var(--surface-light)'; this.style.transform='translateX(0)'">
            <div style="width: 44px; height: 44px; border-radius: 12px; 
                       background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                       display: flex; align-items: center; justify-content: center; 
                       font-size: 18px; color: white; flex-shrink: 0;">
                💬
            </div>
            <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 600; font-size: 14px; color: var(--text-light); 
                            margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    ${context.name}
                </div>
                <div style="font-size: 12px; color: #667eea;">${context.contextID || context.id.substring(0, 12)}</div>
            </div>
            <button onclick="selectContextById('${context.id}'); event.stopPropagation();"
                    style="background: rgba(102, 126, 234, 0.1); color: #667eea; border: none; 
                           padding: 6px 12px; border-radius: 8px; cursor: pointer; font-size: 12px; 
                           white-space: nowrap; transition: all 0.2s;"
                    onmouseenter="this.style.background='#667eea'; this.style.color='white'"
                    onmouseleave="this.style.background='rgba(102, 126, 234, 0.1)'; this.style.color='#667eea'">
                Перейти
            </button>
        </div>
    `;
}

// ЗАКРЫТЬ МОДАЛКУ РЕЗУЛЬТАТОВ ПОИСКА
function closeSearchResultsModal() {
    const modal = document.getElementById('searchResultsModal');
    if (modal) {
        modal.style.display = 'none';
        isSearchModalOpen = false;
    }
}

// ПЕРЕЙТИ К ПОЛНОМУ ПОИСКУ
function switchToFullSearch(query) {
    closeSearchResultsModal();
    
    // Очищаем поле поиска в верхней панели
    const mainSearch = document.getElementById('searchInput');
    if (mainSearch) {
        mainSearch.value = '';
    }
    
    // Переключаем на вкладку поиска
    if (typeof switchTab === 'function') {
        switchTab('search');
        
        // Устанавливаем значение в поле поиска на вкладке
        setTimeout(() => {
            const userSearchInput = document.getElementById('userSearchInput');
            if (userSearchInput) {
                userSearchInput.value = query;
                userSearchInput.focus();
                performUserSearch(query);
            }
        }, 100);
    }
}

// ПОИСК ПОЛЬЗОВАТЕЛЕЙ (на вкладке поиска)
function handleUserSearch(e) {
    const query = e.target.value.trim().toLowerCase();
    const container = document.getElementById('searchUsersList');
    
    if (!container) return;
    
    clearTimeout(searchTimeout);
    
    if (!query) {
        showDefaultSearchView();
        return;
    }
    
    searchTimeout = setTimeout(() => {
        performUserSearch(query);
    }, 300);
}

// ВЫПОЛНИТЬ ПОИСК ПОЛЬЗОВАТЕЛЕЙ (на вкладке)
function performUserSearch(query) {
    console.log('🔍 Поиск пользователей:', query);
    
    // Сохраняем в историю
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const currentUserId = window.currentUser?.id;
    
    const filteredUsers = users.filter(user => 
        user.id !== currentUserId && (
            user.username.toLowerCase().includes(query) ||
            (user.userID && user.userID.toLowerCase().includes(query))
        )
    );
    
    // Сохраняем поиск в историю
    saveSearchToHistory(query, filteredUsers.length);
    
    // Показываем результаты на вкладке
    displaySearchResults(filteredUsers, 'searchUsersList');
}

// ПОКАЗАТЬ СТАНДАРТНЫЙ ВИД ПОИСКА
function showDefaultSearchView() {
    const container = document.getElementById('searchUsersList');
    if (!container) return;
    
    container.innerHTML = `
        <div style="text-align: center; padding: 50px 20px; color: #999;">
            <div style="font-size: 64px; margin-bottom: 15px; opacity: 0.5;">🔍</div>
            <h3 style="margin-bottom: 10px; color: #666; font-size: 20px;">Найдите друзей или контексты</h3>
            <p style="color: #888; margin-bottom: 25px; font-size: 15px;">
                Ищите по имени, ID или названию контекста
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 15px; justify-content: center; margin-top: 30px;">
                <div onclick="showRecentSearchesOnTab()" 
                     style="background: var(--surface-light); padding: 20px; border-radius: 15px; width: 180px; 
                            text-align: center; cursor: pointer; transition: all 0.3s;"
                     onmouseenter="this.style.transform='translateY(-5px)'; this.style.boxShadow='0 10px 20px rgba(0,0,0,0.1)'"
                     onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                    <div style="font-size: 32px; margin-bottom: 10px;">🕐</div>
                    <div style="font-weight: 600; margin-bottom: 5px; color: var(--text-light);">Недавние</div>
                    <div style="font-size: 13px; color: #666;">Недавние поиски</div>
                </div>
                <div onclick="showPopularUsersOnTab()" 
                     style="background: var(--surface-light); padding: 20px; border-radius: 15px; width: 180px; 
                            text-align: center; cursor: pointer; transition: all 0.3s;"
                     onmouseenter="this.style.transform='translateY(-5px)'; this.style.boxShadow='0 10px 20px rgba(0,0,0,0.1)'"
                     onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                    <div style="font-size: 32px; margin-bottom: 10px;">🔥</div>
                    <div style="font-weight: 600; margin-bottom: 5px; color: var(--text-light);">Популярные</div>
                    <div style="font-size: 13px; color: #666;">Самые активные</div>
                </div>
            </div>
        </div>
    `;
}

// ПОКАЗАТЬ НЕДАВНИЕ ПОИСКИ НА ВКЛАДКЕ
function showRecentSearchesOnTab() {
    const container = document.getElementById('searchUsersList');
    if (!container) return;
    
    const recentSearches = JSON.parse(localStorage.getItem('mxm_recent_searches')) || [];
    
    if (recentSearches.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <div style="font-size: 64px; margin-bottom: 15px; opacity: 0.5;">🕐</div>
                <h3 style="margin-bottom: 10px; color: #666; font-size: 20px;">Нет недавних поисков</h3>
                <p style="color: #888; font-size: 15px;">Начните поиск чтобы увидеть историю</p>
            </div>
        `;
        return;
    }
    
    let contentHTML = `
        <div style="margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
            <h3 style="color: var(--text-light); font-size: 18px; display: flex; align-items: center; gap: 8px;">
                <span>🕐</span>
                <span>Недавние поиски</span>
            </h3>
            <button onclick="clearRecentSearches()" 
                    style="background: none; border: none; color: var(--primary-color); 
                           cursor: pointer; font-size: 14px; padding: 8px 12px; border-radius: 8px;">
                Очистить
            </button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
    `;
    
    recentSearches.slice(0, 10).forEach(search => {
        contentHTML += `
            <div onclick="openRecentSearchOnTab('${search.query.replace(/'/g, "\\'")}')"
                 style="display: flex; align-items: center; justify-content: space-between;
                        padding: 15px; background: var(--surface-light); border-radius: 12px;
                        cursor: pointer; transition: all 0.3s;"
                 onmouseenter="this.style.background='var(--surface-light)'; this.style.transform='translateX(5px)'"
                 onmouseleave="this.style.background='var(--surface-light)'; this.style.transform='translateX(0)'">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="font-size: 20px; color: #667eea;">🔍</div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-light);">${search.query}</div>
                        <div style="font-size: 12px; color: #666;">${formatDate(search.timestamp)}</div>
                    </div>
                </div>
                <div style="color: #667eea; font-size: 14px; background: rgba(102, 126, 234, 0.1); 
                           padding: 4px 10px; border-radius: 10px;">
                    ${search.count} ${search.count === 1 ? 'результат' : search.count < 5 ? 'результата' : 'результатов'}
                </div>
            </div>
        `;
    });
    
    contentHTML += `</div>`;
    container.innerHTML = contentHTML;
}

// ОТКРЫТЬ НЕДАВНИЙ ПОИСК НА ВКЛАДКЕ
function openRecentSearchOnTab(query) {
    const userSearchInput = document.getElementById('userSearchInput');
    if (userSearchInput) {
        userSearchInput.value = query;
        userSearchInput.focus();
        performUserSearch(query);
    }
}

// ПОКАЗАТЬ ПОПУЛЯРНЫХ ПОЛЬЗОВАТЕЛЕЙ НА ВКЛАДКЕ
function showPopularUsersOnTab() {
    const container = document.getElementById('searchUsersList');
    if (!container) return;
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const currentUserId = window.currentUser?.id;
    
    // Фильтруем и сортируем по активности (простая логика)
    const popularUsers = users
        .filter(user => user.id !== currentUserId)
        .slice(0, 10);
    
    if (popularUsers.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <div style="font-size: 64px; margin-bottom: 15px; opacity: 0.5;">🔥</div>
                <h3 style="margin-bottom: 10px; color: #666; font-size: 20px;">Нет данных</h3>
                <p style="color: #888; font-size: 15px;">Пока нет данных о пользователях</p>
            </div>
        `;
        return;
    }
    
    let contentHTML = `
        <div style="margin-bottom: 20px;">
            <h3 style="color: var(--text-light); font-size: 18px; display: flex; align-items: center; gap: 8px;">
                <span>🔥</span>
                <span>Популярные пользователи</span>
            </h3>
            <p style="color: #666; font-size: 14px; margin-top: 5px;">
                Самые активные пользователи MXM
            </p>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
    `;
    
    popularUsers.forEach(user => {
        contentHTML += createUserSearchCard(user, false);
    });
    
    contentHTML += `</div>`;
    container.innerHTML = contentHTML;
}

// ВЫБРАТЬ КОНТЕКСТ ПО ID
function selectContextById(contextId) {
    closeSearchResultsModal();
    
    const context = window.contexts.find(c => c.id === contextId);
    if (context) {
        if (typeof selectContext === 'function') {
            selectContext(context);
        }
        
        // Переключаем на вкладку чатов
        if (typeof switchTab === 'function') {
            setTimeout(() => switchTab('chats'), 100);
        }
        
        showNotification(`Переход в контекст: ${context.name}`, 'success');
    }
}

// ОТКРЫТЬ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
function openUserProfile(userId) {
    closeSearchResultsModal();
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (user) {
        // Создаем модалку профиля
        showUserProfileModal(user);
    }
}

// ПОКАЗАТЬ МОДАЛКУ ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ
function showUserProfileModal(user) {
    const modalId = 'userProfileModal';
    let modal = document.getElementById(modalId);
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            backdrop-filter: blur(5px);
        `;
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    const hasVoiceStatus = user.voiceStatus && new Date(user.voiceStatus.expiresAt) > new Date();
    const isListened = hasVoiceStatus && user.voiceStatus.listened;
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; max-height: 80vh; overflow-y: auto;">
            <div class="modal-header">
                <h2 style="display: flex; align-items: center; gap: 10px;">
                    <span>👤</span>
                    <span>Профиль пользователя</span>
                </h2>
                <button class="modal-close" onclick="closeModal('${modalId}')" style="background: none; border: none; color: white; font-size: 28px; cursor: pointer;">×</button>
            </div>
            <div class="modal-body" style="padding: 25px;">
                <div style="text-align: center; margin-bottom: 25px;">
                    <div style="position: relative; display: inline-block;">
                        <img src="${user.avatar || generateAvatar(user.username)}" 
                             style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; 
                                    border: 5px solid ${hasVoiceStatus ? (isListened ? '#666' : '#667eea') : 'var(--primary-color)'}; 
                                    margin-bottom: 15px; cursor: ${hasVoiceStatus ? 'pointer' : 'default'}; 
                                    ${hasVoiceStatus && !isListened ? 'animation: pulse-voice 2s infinite;' : ''}"
                             ${hasVoiceStatus ? `onclick="playUserVoiceStatus('${user.id}')"` : ''}
                             alt="${user.username}">
                        ${hasVoiceStatus ? `
                            <div style="position: absolute; bottom: 10px; right: 10px; background: #667eea; 
                                        color: white; width: 28px; height: 28px; border-radius: 50%; 
                                        display: flex; align-items: center; justify-content: center; 
                                        font-size: 14px; border: 2px solid white;">
                                🎤
                            </div>
                        ` : ''}
                    </div>
                    <h3 style="font-size: 24px; margin-bottom: 5px; color: var(--text-light);">${user.username}</h3>
                    <div style="color: var(--primary-color); font-size: 16px; margin-bottom: 10px;">${user.userID || '@username'}</div>
                    <div style="color: #666; font-size: 15px; margin-bottom: 20px;">${user.status || 'В сети'}</div>
                </div>
                
                ${user.bio ? `
                    <div style="background: var(--surface-light); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                        <div style="font-weight: 600; margin-bottom: 10px; color: var(--text-light);">О себе</div>
                        <div style="color: var(--text-light); line-height: 1.6;">${user.bio}</div>
                    </div>
                ` : ''}
                
                ${hasVoiceStatus ? `
                    <div style="background: var(--surface-light); padding: 20px; border-radius: 15px; margin-bottom: 20px;">
                        <div style="font-weight: 600; margin-bottom: 10px; color: var(--text-light); display: flex; align-items: center; gap: 8px;">
                            <span>🎤</span>
                            <span>Голосовой статус</span>
                            ${isListened ? '<span style="font-size: 12px; color: #666; margin-left: auto;">(прослушан)</span>' : ''}
                        </div>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <button onclick="playUserVoiceStatus('${user.id}')" 
                                    style="background: #667eea; color: white; border: none; 
                                           width: 40px; height: 40px; border-radius: 50%; font-size: 16px; 
                                           cursor: pointer; display: flex; align-items: center; justify-content: center;
                                           transition: all 0.3s;"
                                    onmouseenter="this.style.transform='scale(1.1)'"
                                    onmouseleave="this.style.transform='scale(1)'">
                                ▶️
                            </button>
                            <div style="font-size: 14px; color: #666;">
                                ${isListened ? 'Вы уже прослушали этот статус' : 'Нажмите чтобы прослушать'}
                            </div>
                        </div>
                    </div>
                ` : ''}
            </div>
            <div class="modal-footer" style="display: flex; gap: 10px; padding: 20px; border-top: 1px solid var(--border-light);">
                <button class="secondary-btn" onclick="closeModal('${modalId}')" style="flex: 1;">Закрыть</button>
                <button class="modal-btn" onclick="startChatWithUser('${user.id}')" style="flex: 2;">Написать сообщение</button>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// ПРОСЛУШАТЬ ГОЛОСОВОЙ СТАТУС ПОЛЬЗОВАТЕЛЯ
function playUserVoiceStatus(userId) {
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (!user || !user.voiceStatus || !user.voiceStatus.audioUrl) {
        showNotification('У пользователя нет голосового статуса', 'info');
        return;
    }
    
    const audioUrl = user.voiceStatus.audioUrl;
    const audio = new Audio(audioUrl);
    
    showNotification('Воспроизводится голосовой статус...', 'info');
    
    audio.onended = () => {
        // Помечаем как прослушанный
        if (user.voiceStatus) {
            user.voiceStatus.listened = true;
            
            // Обновляем пользователя в localStorage
            const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
            const index = users.findIndex(u => u.id === userId);
            if (index !== -1) {
                users[index] = user;
                localStorage.setItem('mxm_users', JSON.stringify(users));
            }
            
            // Обновляем модалку если она открыта
            const modal = document.getElementById('userProfileModal');
            if (modal && modal.style.display === 'flex') {
                showUserProfileModal(user);
            }
            
            showNotification('Голосовой статус прослушан', 'success');
        }
    };
    
    audio.onerror = (err) => {
        console.error('❌ Ошибка воспроизведения статуса:', err);
        showNotification('Не удалось воспроизвести статус', 'error');
    };
    
    audio.play().catch(err => {
        console.error('❌ Ошибка запуска аудио:', err);
        showNotification('Не удалось начать воспроизведение', 'error');
    });
}

// НАЧАТЬ ЧАТ С ПОЛЬЗОВАТЕЛЕМ
function startChatWithUser(userId) {
    closeModal('userProfileModal');
    
    const users = JSON.parse(localStorage.getItem('mxm_users')) || [];
    const user = users.find(u => u.id === userId);
    
    if (!user || !window.currentUser) return;
    
    // Создаем приватный контекст
    const contextId = `private_${[window.currentUser.id, userId].sort().join('_')}`;
    let context = window.contexts.find(c => c.id === contextId);
    
    if (!context) {
        context = {
            id: contextId,
            name: user.username,
            description: `Приватный чат с ${user.username}`,
            duration: Infinity,
            createdBy: window.currentUser.id,
            createdAt: new Date().toISOString(),
            expiresAt: null,
            participants: [window.currentUser.id, userId],
            unread: 0,
            isPublic: false,
            isPrivate: true,
            type: 'private',
            contextID: `PRIVATE-${Date.now()}`
        };
        
        window.contexts.push(context);
        
        // Сохраняем контексты
        try {
            localStorage.setItem('mxm_contexts', JSON.stringify(window.contexts));
        } catch (e) {
            console.error('Ошибка сохранения контекста:', e);
        }
        
        // Обновляем список
        if (typeof updateContextList === 'function') {
            updateContextList();
        }
    }
    
    // Выбираем контекст
    if (typeof selectContext === 'function') {
        selectContext(context);
    }
    
    // Переключаемся на вкладку чатов
    if (typeof switchTab === 'function') {
        switchTab('chats');
    }
    
    showNotification(`Открыт чат с ${user.username}`, 'success');
}

// ПОКАЗАТЬ РЕЗУЛЬТАТЫ ПОИСКА НА ВКЛАДКЕ
function displaySearchResults(users, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    if (users.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #999;">
                <div style="font-size: 64px; margin-bottom: 15px; opacity: 0.5;">😕</div>
                <h3 style="margin-bottom: 10px; color: #666; font-size: 20px;">Пользователи не найдены</h3>
                <p style="color: #888; font-size: 15px;">Попробуйте изменить запрос</p>
            </div>
        `;
        return;
    }
    
    // Заголовок с количеством
    const header = document.createElement('div');
    header.style.cssText = `
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 20px; padding: 0 10px;
    `;
    header.innerHTML = `
        <h3 style="color: var(--text-light); font-size: 18px; display: flex; align-items: center; gap: 8px;">
            <span>👤</span>
            <span>Найдено пользователей:</span>
            <span style="background: var(--primary-color); color: white; font-size: 12px; 
                         padding: 2px 8px; border-radius: 10px; margin-left: 8px;">
                ${users.length}
            </span>
        </h3>
    `;
    container.appendChild(header);
    
    users.forEach(user => {
        const userElement = document.createElement('div');
        userElement.className = 'search-user-card';
        userElement.onclick = () => openUserProfile(user.id);
        
        const hasVoiceStatus = user.voiceStatus && new Date(user.voiceStatus.expiresAt) > new Date();
        const isListened = hasVoiceStatus && user.voiceStatus.listened;
        
        userElement.innerHTML = `
            <div style="position: relative;">
                <img src="${user.avatar || generateAvatar(user.username)}" 
                     class="search-user-avatar ${hasVoiceStatus ? (isListened ? 'voice-status-played' : 'has-voice-status') : ''}" 
                     alt="${user.username}">
            </div>
            <div class="search-user-info">
                <div class="search-user-name">${user.username}</div>
                <div class="search-user-id">${user.userID || '@username'}</div>
                <div class="search-user-status">${user.status || 'В сети'}</div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button onclick="openUserProfile('${user.id}'); event.stopPropagation();"
                        style="background: var(--surface-light); color: var(--text-light); border: 2px solid var(--border-light);
                               padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 13px; 
                               display: flex; align-items: center; gap: 6px; transition: all 0.2s;"
                        onmouseenter="this.style.background='var(--primary-color)'; this.style.color='white'; this.style.borderColor='var(--primary-color)'"
                        onmouseleave="this.style.background='var(--surface-light)'; this.style.color='var(--text-light)'; this.style.borderColor='var(--border-light)'">
                    <span>👤</span>
                    <span>Профиль</span>
                </button>
                <button onclick="startChatWithUser('${user.id}'); event.stopPropagation();"
                        style="background: var(--primary-color); color: white; border: none;
                               padding: 8px 12px; border-radius: 8px; cursor: pointer; font-size: 13px; 
                               display: flex; align-items: center; gap: 6px; transition: all 0.2s;"
                        onmouseenter="this.style.background='#764ba2'; this.style.transform='translateY(-2px)'"
                        onmouseleave="this.style.background='var(--primary-color)'; this.style.transform='translateY(0)'">
                    <span>💬</span>
                    <span>Написать</span>
                </button>
            </div>
        `;
        
        container.appendChild(userElement);
    });
}

// СОХРАНИТЬ ПОИСК В ИСТОРИЮ
function saveSearchToHistory(query, count) {
    if (!query) return;
    
    const recentSearches = JSON.parse(localStorage.getItem('mxm_recent_searches')) || [];
    
    // Удаляем старый такой же поиск если есть
    const existingIndex = recentSearches.findIndex(s => s.query === query);
    if (existingIndex !== -1) {
        recentSearches.splice(existingIndex, 1);
    }
    
    // Добавляем новый поиск в начало
    recentSearches.unshift({
        query: query,
        count: count,
        timestamp: new Date().toISOString()
    });
    
    // Ограничиваем 20 записями
    if (recentSearches.length > 20) {
        recentSearches.splice(20);
    }
    
    localStorage.setItem('mxm_recent_searches', JSON.stringify(recentSearches));
}

// ОЧИСТИТЬ НЕДАВНИЕ ПОИСКИ
function clearRecentSearches() {
    localStorage.removeItem('mxm_recent_searches');
    
    // Если открыта модалка - обновляем
    const modal = document.getElementById('searchResultsModal');
    if (modal && modal.style.display === 'block') {
        showRecentSearchesModal();
    } else {
        showRecentSearchesOnTab();
    }
    
    showNotification('История поиска очищена', 'success');
}

// ОЧИСТКА КЭША
function cleanupSearchCache() {
    const now = Date.now();
    const cacheKeys = Object.keys(searchResultsCache);
    
    cacheKeys.forEach(key => {
        if (now - searchResultsCache[key].timestamp > 300000) { // 5 минут
            delete searchResultsCache[key];
        }
    });
}

// ФОРМАТИРОВАНИЕ ДАТЫ
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'только что';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} мин назад`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ч назад`;
    
    return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ЭКСПОРТИРУЕМ ВСЕ ФУНКЦИИ
window.initializeSearch = initializeSearch;
window.performGlobalSearch = performGlobalSearch;
window.openUserProfile = openUserProfile;
window.startChatWithUser = startChatWithUser;
window.selectContextById = selectContextById;
window.closeSearchResultsModal = closeSearchResultsModal;
window.showRecentSearchesOnTab = showRecentSearchesOnTab;
window.showPopularUsersOnTab = showPopularUsersOnTab;
window.clearRecentSearches = clearRecentSearches;
window.playUserVoiceStatus = playUserVoiceStatus;
window.showUserProfileModal = showUserProfileModal;

console.log('✅ Полный модуль поиска загружен (ВКонтакте стиль с модальным окном)');