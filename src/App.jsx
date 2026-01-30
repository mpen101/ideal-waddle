import React, { useState, useEffect } from 'react';

export default function FridgeApp() {
  const [activeTab, setActiveTab] = useState('ingredients');
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [consumedIngredients, setConsumedIngredients] = useState([]);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [recipeFilterEnabled, setRecipeFilterEnabled] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM 형식
  const [ingredientSort, setIngredientSort] = useState('date'); // 'date', 'name', 'expiry'
  const [recipeSort, setRecipeSort] = useState('date'); // 'date', 'name'
  const [draggedItem, setDraggedItem] = useState(null);
  
  // 폼 상태
  const [ingredientName, setIngredientName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [storageLocation, setStorageLocation] = useState('');
  const [ingredientPhoto, setIngredientPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeIngredients, setRecipeIngredients] = useState('');
  const [recipeInstructions, setRecipeInstructions] = useState('');
  const [recipeSearch, setRecipeSearch] = useState('');

  // 로컬 스토리지에서 데이터 로드
  useEffect(() => {
    const loadedIngredients = JSON.parse(localStorage.getItem('fridge_ingredients') || '[]');
    const loadedRecipes = JSON.parse(localStorage.getItem('fridge_recipes') || '[]');
    const loadedConsumed = JSON.parse(localStorage.getItem('fridge_consumed_ingredients') || '[]');
    const loadedNotification = localStorage.getItem('fridge_notification_enabled') === 'true';
    const loadedFilter = localStorage.getItem('fridge_recipe_filter_enabled') === 'true';
    
    setIngredients(loadedIngredients);
    setRecipes(loadedRecipes);
    setConsumedIngredients(loadedConsumed);
    setNotificationEnabled(loadedNotification);
    setRecipeFilterEnabled(loadedFilter);
  }, []);

  // 데이터 저장
  useEffect(() => {
    localStorage.setItem('fridge_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('fridge_recipes', JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('fridge_consumed_ingredients', JSON.stringify(consumedIngredients));
  }, [consumedIngredients]);

  useEffect(() => {
    localStorage.setItem('fridge_notification_enabled', notificationEnabled);
  }, [notificationEnabled]);

  useEffect(() => {
    localStorage.setItem('fridge_recipe_filter_enabled', recipeFilterEnabled);
  }, [recipeFilterEnabled]);

  // 식재료 추가
  const addIngredient = () => {
    if (!ingredientName.trim()) return;

    const newIngredient = {
      id: Date.now(),
      name: ingredientName.trim(),
      expiryDate: expiryDate || null,
      storageLocation: storageLocation || null,
      addedDate: new Date().toISOString(),
      photo: photoPreview || null
    };

    setIngredients([...ingredients, newIngredient]);
    setIngredientName('');
    setExpiryDate('');
    setStorageLocation('');
    setIngredientPhoto(null);
    setPhotoPreview('');
  };

  // 식재료 삭제
  const deleteIngredient = (id) => {
    setIngredients(ingredients.filter(item => item.id !== id));
  };

  // 식재료 소비 완료
  const consumeIngredient = (id) => {
    const ingredient = ingredients.find(item => item.id === id);
    if (!ingredient) return;

    setConsumedIngredients([...consumedIngredients, {
      ...ingredient,
      consumedDate: new Date().toISOString()
    }]);
    setIngredients(ingredients.filter(item => item.id !== id));
    showToast(`✅ ${ingredient.name} 소비 완료!`);
  };

  // 소비 기록 삭제
  const deleteConsumedRecord = (id) => {
    if (confirm('이 소비 기록을 삭제하시겠습니까?')) {
      setConsumedIngredients(consumedIngredients.filter(item => item.id !== id));
    }
  };

  // 레시피 추가
  const addRecipe = () => {
    if (!recipeTitle.trim() || !recipeIngredients.trim()) {
      alert('레시피 이름과 재료는 필수입니다.');
      return;
    }

    const newRecipe = {
      id: Date.now(),
      title: recipeTitle.trim(),
      ingredients: recipeIngredients.split(',').map(i => i.trim()).filter(i => i),
      instructions: recipeInstructions.trim() || '',
      createdDate: new Date().toISOString()
    };

    setRecipes([...recipes, newRecipe]);
    setRecipeTitle('');
    setRecipeIngredients('');
    setRecipeInstructions('');
  };

  // 레시피 삭제
  const deleteRecipe = (id) => {
    if (confirm('이 레시피를 삭제하시겠습니까?')) {
      setRecipes(recipes.filter(item => item.id !== id));
    }
  };

  // 사진 처리
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // 토스트 메시지
  const showToast = (message) => {
    // React에서는 상태로 관리하는 게 좋지만, 간단하게 alert 사용
    const toastDiv = document.createElement('div');
    toastDiv.textContent = message;
    toastDiv.className = 'toast-message';
    document.body.appendChild(toastDiv);
    setTimeout(() => toastDiv.remove(), 2000);
  };

  // 유통기한 정보 계산
  const getExpiryInfo = (expiryDate) => {
    if (!expiryDate) {
      return { text: '유통기한 미등록', color: '#999', className: '' };
    }

    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) {
      return {
        text: `⚠️ 유통기한 ${Math.abs(daysUntilExpiry)}일 지남`,
        color: '#d32f2f',
        className: 'expired'
      };
    } else if (daysUntilExpiry === 0) {
      return {
        text: '⚠️ 오늘까지',
        color: '#f57c00',
        className: 'warning'
      };
    } else if (daysUntilExpiry <= 3) {
      return {
        text: `⚠️ ${daysUntilExpiry}일 남음`,
        color: '#f57c00',
        className: 'warning'
      };
    } else {
      return {
        text: `유통기한: ${expiry.toLocaleDateString('ko-KR')} (${daysUntilExpiry}일 남음)`,
        color: '#388e3c',
        className: ''
      };
    }
  };

  // 레시피 필터링
  const getFilteredRecipes = () => {
    let filtered = recipes;

    // 검색어 필터
    if (recipeSearch) {
      filtered = filtered.filter(recipe => {
        const titleMatch = recipe.title.toLowerCase().includes(recipeSearch.toLowerCase());
        const ingredientMatch = recipe.ingredients.some(ing =>
          ing.toLowerCase().includes(recipeSearch.toLowerCase())
        );
        return titleMatch || ingredientMatch;
      });
    }

    // 보유 재료 필터
    if (recipeFilterEnabled) {
      const availableIngredients = ingredients.map(ing => ing.name.toLowerCase());
      filtered = filtered.filter(recipe =>
        recipe.ingredients.every(ing =>
          availableIngredients.includes(ing.toLowerCase())
        )
      );
    }

    return filtered;
  };

  // 식재료 정렬
  const getSortedIngredients = () => {
    const sorted = [...ingredients];
    
    switch (ingredientSort) {
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
      case 'expiry':
        return sorted.sort((a, b) => {
          if (!a.expiryDate && !b.expiryDate) return 0;
          if (!a.expiryDate) return 1;
          if (!b.expiryDate) return -1;
          return new Date(a.expiryDate) - new Date(b.expiryDate);
        });
      case 'date':
      default:
        return sorted.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
    }
  };

  // 레시피 정렬
  const getSortedRecipes = () => {
    const filtered = getFilteredRecipes();
    
    switch (recipeSort) {
      case 'name':
        return filtered.sort((a, b) => a.title.localeCompare(b.title, 'ko'));
      case 'date':
      default:
        return filtered.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
    }
  };

  // 드래그 핸들러 - 식재료
  const handleIngredientDragStart = (e, index) => {
    setDraggedItem({ type: 'ingredient', index });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleIngredientDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleIngredientDrop = (e, dropIndex) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.type !== 'ingredient') return;

    const newIngredients = [...ingredients];
    const [removed] = newIngredients.splice(draggedItem.index, 1);
    newIngredients.splice(dropIndex, 0, removed);
    
    setIngredients(newIngredients);
    setDraggedItem(null);
  };

  // 드래그 핸들러 - 레시피
  const handleRecipeDragStart = (e, index) => {
    setDraggedItem({ type: 'recipe', index });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleRecipeDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleRecipeDrop = (e, dropIndex) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.type !== 'recipe') return;

    const newRecipes = [...recipes];
    const [removed] = newRecipes.splice(draggedItem.index, 1);
    newRecipes.splice(dropIndex, 0, removed);
    
    setRecipes(newRecipes);
    setDraggedItem(null);
  };

  // 레시피 통계
  const getRecipeStats = () => {
    const availableIngredients = ingredients.map(ing => ing.name.toLowerCase());
    
    const makable = recipes.filter(recipe =>
      recipe.ingredients.every(ing =>
        availableIngredients.includes(ing.toLowerCase())
      )
    ).length;

    const partial = recipes.filter(recipe => {
      const hasAny = recipe.ingredients.some(ing =>
        availableIngredients.includes(ing.toLowerCase())
      );
      const hasAll = recipe.ingredients.every(ing =>
        availableIngredients.includes(ing.toLowerCase())
      );
      return hasAny && !hasAll;
    }).length;

    return { makable, partial, total: recipes.length };
  };

  const stats = getRecipeStats();
  const sortedIngredients = getSortedIngredients();
  const sortedRecipes = getSortedRecipes();

  // 월별 소비 데이터 가져오기
  const getMonthlyConsumedData = () => {
    const filtered = consumedIngredients.filter(item => {
      const consumedDate = new Date(item.consumedDate);
      const itemMonth = consumedDate.toISOString().slice(0, 7);
      return itemMonth === selectedMonth;
    });

    return filtered.sort((a, b) => new Date(b.consumedDate) - new Date(a.consumedDate));
  };

  // 사용 가능한 월 목록
  const getAvailableMonths = () => {
    const months = new Set();
    consumedIngredients.forEach(item => {
      const month = new Date(item.consumedDate).toISOString().slice(0, 7);
      months.add(month);
    });
    return Array.from(months).sort().reverse();
  };

  // 월별 통계
  const getMonthlyStats = () => {
    const monthlyData = getMonthlyConsumedData();
    const totalItems = monthlyData.length;
    const avgKeepDays = monthlyData.length > 0
      ? Math.round(monthlyData.reduce((sum, item) => {
          const consumedDate = new Date(item.consumedDate);
          const addedDate = new Date(item.addedDate);
          const days = Math.ceil((consumedDate - addedDate) / (1000 * 60 * 60 * 24));
          return sum + days;
        }, 0) / monthlyData.length)
      : 0;

    // 카테고리별 분류
    const byStorage = {};
    monthlyData.forEach(item => {
      const storage = item.storageLocation || '미분류';
      byStorage[storage] = (byStorage[storage] || 0) + 1;
    });

    return { totalItems, avgKeepDays, byStorage };
  };

  const monthlyConsumedData = getMonthlyConsumedData();
  const availableMonths = getAvailableMonths();
  const monthlyStats = getMonthlyStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-purple-700 p-5">
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* 헤더 */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-700 text-white p-8 text-center relative">
          <h1 className="text-3xl font-bold mb-2">🧊 오늘은 뭘 해 먹을까?</h1>
          <p className="opacity-90 text-sm">식재료 관리와 레시피를 한 곳에서</p>
          
          {/* 통계 버튼 */}
          <button
            onClick={() => setActiveTab('stats')}
            className={`absolute top-6 right-6 p-3 rounded-full transition-all ${
              activeTab === 'stats'
                ? 'bg-white text-purple-600'
                : 'bg-white/20 hover:bg-white/30 text-white'
            }`}
            title="통계 보기"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
            </svg>
          </button>
        </div>

        {/* 탭 */}
        <div className="flex bg-gray-100 border-b-2 border-gray-300">
          <button
            onClick={() => setActiveTab('ingredients')}
            className={`flex-1 py-4 font-semibold text-base transition-all ${
              activeTab === 'ingredients'
                ? 'bg-white text-purple-600 border-b-3 border-purple-600'
                : 'text-gray-600'
            }`}
          >
            식재료
          </button>
          <button
            onClick={() => setActiveTab('recipes')}
            className={`flex-1 py-4 font-semibold text-base transition-all ${
              activeTab === 'recipes'
                ? 'bg-white text-purple-600 border-b-3 border-purple-600'
                : 'text-gray-600'
            }`}
          >
            레시피
          </button>
        </div>

        {/* 식재료 탭 */}
        {activeTab === 'ingredients' && (
          <div className="p-5">
            {/* 알림 토글 */}
            <div className="bg-blue-50 p-4 rounded-xl mb-5 flex justify-between items-center">
              <div>
                <div className="font-bold text-blue-800">🔔 유통기한 알림</div>
                <div className="text-xs text-gray-600 mt-1">D-3, D-1에 브라우저 알림을 받습니다</div>
              </div>
              <label className="relative inline-block w-12 h-6">
                <input
                  type="checkbox"
                  checked={notificationEnabled}
                  onChange={(e) => setNotificationEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition peer-checked:bg-purple-600"></span>
                <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-6"></span>
              </label>
            </div>

            {/* 입력 폼 */}
            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">식재료 이름</label>
              <input
                type="text"
                value={ingredientName}
                onChange={(e) => setIngredientName(e.target.value)}
                placeholder="예: 양파, 계란, 우유"
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
                onKeyPress={(e) => e.key === 'Enter' && addIngredient()}
              />
            </div>

            <div className="mb-4">
              <label className="block mb-2 font-semibold text-sm text-gray-700">사진 (선택사항)</label>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="photoInput"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('photoInput').click()}
                  className="flex-1 bg-purple-100 text-purple-700 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-purple-200 transition flex items-center justify-center gap-2"
                >
                  📷 카메라로 촬영
                </button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="galleryInput"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById('galleryInput').click()}
                  className="flex-1 bg-blue-100 text-blue-700 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-blue-200 transition flex items-center justify-center gap-2"
                >
                  🖼️ 갤러리에서 선택
                </button>
              </div>
              {photoPreview && (
                <div className="mt-3 relative inline-block">
                  <img src={photoPreview} alt="미리보기" className="max-w-32 max-h-32 rounded-lg border-2 border-gray-300" />
                  <button
                    onClick={() => {
                      setPhotoPreview('');
                      setIngredientPhoto(null);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">유통기한 (선택사항)</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">보관 위치 (선택사항)</label>
              <select
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
              >
                <option value="">선택 안 함</option>
                <option value="냉장">🧊 냉장</option>
                <option value="냉동">❄️ 냉동</option>
                <option value="실온">🌡️ 실온</option>
              </select>
            </div>

            <button
              onClick={addIngredient}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition mb-5"
            >
              식재료 추가
            </button>

            {/* 식재료 목록 */}
            <div className="border-t-2 border-gray-200 pt-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">냉장고 식재료</h3>
                <select
                  value={ingredientSort}
                  onChange={(e) => setIngredientSort(e.target.value)}
                  className="px-3 py-1.5 border-2 border-gray-200 rounded-lg text-xs font-semibold focus:border-purple-500 outline-none"
                >
                  <option value="date">최신순</option>
                  <option value="name">이름순</option>
                  <option value="expiry">유통기한순</option>
                </select>
              </div>
              {sortedIngredients.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-5xl mb-3">📦</div>
                  <p>냉장고에 있는 식재료를 추가해보세요</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {sortedIngredients.map((item, index) => {
                    const expiryInfo = getExpiryInfo(item.expiryDate);
                    return (
                      <div
                        key={item.id}
                        draggable={ingredientSort === 'date'}
                        onDragStart={(e) => handleIngredientDragStart(e, index)}
                        onDragOver={handleIngredientDragOver}
                        onDrop={(e) => handleIngredientDrop(e, index)}
                        className={`bg-gray-50 p-4 rounded-xl border-l-4 ${
                          expiryInfo.className === 'expired' ? 'border-red-600 bg-red-50' :
                          expiryInfo.className === 'warning' ? 'border-orange-500 bg-orange-50' :
                          'border-purple-600'
                        } flex gap-3 items-center ${ingredientSort === 'date' ? 'cursor-move' : ''}`}
                      >
                        {ingredientSort === 'date' && (
                          <div className="text-gray-400 cursor-move">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M9 3h6v2H9V3zm0 4h6v2H9V7zm0 4h6v2H9v-2zm0 4h6v2H9v-2zm0 4h6v2H9v-2z"/>
                            </svg>
                          </div>
                        )}
                        {item.photo && (
                          <img src={item.photo} alt={item.name} className="w-14 h-14 rounded-lg object-cover border-2 border-gray-200" />
                        )}
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">
                            {item.name}
                            {item.storageLocation && (
                              <span className={`ml-2 text-xs px-2 py-1 rounded-full font-semibold ${
                                item.storageLocation === '냉장' ? 'bg-blue-100 text-blue-800' :
                                item.storageLocation === '냉동' ? 'bg-cyan-100 text-cyan-800' :
                                'bg-orange-100 text-orange-800'
                              }`}>
                                {item.storageLocation}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-600 mt-1">
                            <span style={{ color: expiryInfo.color, fontWeight: 600 }}>{expiryInfo.text}</span>
                            <br />
                            추가: {new Date(item.addedDate).toLocaleDateString('ko-KR')}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => consumeIngredient(item.id)}
                            className="bg-green-500 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-green-600 transition"
                          >
                            소비완료
                          </button>
                          <button
                            onClick={() => deleteIngredient(item.id)}
                            className="bg-red-500 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-red-600 transition"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {ingredientSort === 'date' && sortedIngredients.length > 0 && (
                <p className="text-xs text-gray-500 mt-3 text-center">💡 드래그해서 순서를 변경할 수 있어요</p>
              )}
            </div>
          </div>
        )}

        {/* 레시피 탭 */}
        {activeTab === 'recipes' && (
          <div className="p-5">
            {/* 레시피 필터 */}
            <div className="bg-green-50 p-4 rounded-xl mb-5">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-bold text-green-800">✨ 만들 수 있는 레시피</div>
                  <div className="text-xs text-gray-600 mt-1">보유한 재료로 만들 수 있는 레시피를 추천합니다</div>
                </div>
                <label className="relative inline-block w-12 h-6">
                  <input
                    type="checkbox"
                    checked={recipeFilterEnabled}
                    onChange={(e) => setRecipeFilterEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <span className="absolute cursor-pointer inset-0 bg-gray-300 rounded-full transition peer-checked:bg-purple-600"></span>
                  <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition peer-checked:translate-x-6"></span>
                </label>
              </div>
              <div className="flex gap-4 mt-3 text-sm">
                <div className="flex-1">
                  <div className="text-2xl font-bold text-green-800">{stats.makable}</div>
                  <div className="text-xs text-gray-600">바로 만들 수 있음</div>
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-orange-600">{stats.partial}</div>
                  <div className="text-xs text-gray-600">재료 일부 보유</div>
                </div>
                <div className="flex-1">
                  <div className="text-2xl font-bold text-gray-500">{stats.total}</div>
                  <div className="text-xs text-gray-600">전체 레시피</div>
                </div>
              </div>
            </div>

            {/* 검색 */}
            <div className="mb-5">
              <input
                type="text"
                value={recipeSearch}
                onChange={(e) => setRecipeSearch(e.target.value)}
                placeholder="레시피 또는 재료로 검색..."
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
              />
            </div>

            {/* 입력 폼 */}
            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">레시피 이름</label>
              <input
                type="text"
                value={recipeTitle}
                onChange={(e) => setRecipeTitle(e.target.value)}
                placeholder="예: 김치볶음밥"
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">필요한 재료 (쉼표로 구분)</label>
              <input
                type="text"
                value={recipeIngredients}
                onChange={(e) => setRecipeIngredients(e.target.value)}
                placeholder="예: 김치, 밥, 계란, 참기름"
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none"
              />
            </div>

            <div className="mb-4">
              <label className="block mb-1 font-semibold text-sm text-gray-700">
                조리법 (선택사항) <span className="text-purple-600 font-normal text-xs">💡 레시피명을 검색하면 유튜브나 구글로 검색가능!</span>
              </label>
              <textarea
                value={recipeInstructions}
                onChange={(e) => setRecipeInstructions(e.target.value)}
                placeholder="조리 방법을 입력하세요... (생략 가능)"
                className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none min-h-20"
              />
            </div>

            <button
              onClick={addRecipe}
              className="w-full bg-gradient-to-r from-purple-500 to-purple-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition mb-5"
            >
              레시피 저장
            </button>

            {/* 레시피 목록 */}
            <div className="border-t-2 border-gray-200 pt-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">저장된 레시피</h3>
                <select
                  value={recipeSort}
                  onChange={(e) => setRecipeSort(e.target.value)}
                  className="px-3 py-1.5 border-2 border-gray-200 rounded-lg text-xs font-semibold focus:border-purple-500 outline-none"
                >
                  <option value="date">최신순</option>
                  <option value="name">이름순</option>
                </select>
              </div>
              {sortedRecipes.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-5xl mb-3">📖</div>
                  <p>{recipeFilterEnabled && recipes.length > 0 
                    ? '현재 보유한 재료로 만들 수 있는 레시피가 없습니다 😢' 
                    : recipeSearch 
                    ? '검색 결과가 없습니다'
                    : '레시피를 추가해보세요'}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedRecipes.map((recipe, index) => {
                    const availableIngredients = ingredients.map(ing => ing.name.toLowerCase());
                    const availableCount = recipe.ingredients.filter(ing =>
                      availableIngredients.includes(ing.toLowerCase())
                    ).length;
                    const isFullyAvailable = availableCount === recipe.ingredients.length;

                    return (
                      <div 
                        key={recipe.id} 
                        draggable={recipeSort === 'date'}
                        onDragStart={(e) => handleRecipeDragStart(e, index)}
                        onDragOver={handleRecipeDragOver}
                        onDrop={(e) => handleRecipeDrop(e, index)}
                        className={`bg-gray-50 p-4 rounded-xl border-l-4 border-purple-600 ${recipeSort === 'date' ? 'cursor-move' : ''}`}
                      >
                        <div className="flex gap-2 items-start">
                          {recipeSort === 'date' && (
                            <div className="text-gray-400 cursor-move mt-1">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 3h6v2H9V3zm0 4h6v2H9V7zm0 4h6v2H9v-2zm0 4h6v2H9v-2zm0 4h6v2H9v-2z"/>
                              </svg>
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800 mb-2">
                              {recipe.title}
                              {isFullyAvailable && (
                                <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">
                                  ✓ 바로 가능!
                                </span>
                              )}
                              {!isFullyAvailable && availableCount > 0 && (
                                <span className="ml-2 bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full font-semibold">
                                  {availableCount}/{recipe.ingredients.length} 재료 보유
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 mb-2">
                              {recipe.ingredients.map((ing, idx) => {
                                const isAvailable = availableIngredients.includes(ing.toLowerCase());
                                return (
                                  <span
                                    key={idx}
                                    className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                      isAvailable
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {isAvailable ? '✓' : '✗'} {ing}
                                  </span>
                                );
                              })}
                            </div>
                            {recipe.instructions ? (
                              <div className="text-sm text-gray-600 mb-3">{recipe.instructions}</div>
                            ) : (
                              <div className="text-sm text-gray-400 italic mb-3">조리법 미등록</div>
                            )}
                            <div className="flex gap-2">
                              <button
                                onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(recipe.title + ' 레시피')}`, '_blank')}
                                className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-600 transition flex items-center gap-1"
                              >
                                🔍 구글
                              </button>
                              <button
                                onClick={() => window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title + ' 레시피')}`, '_blank')}
                                className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-700 transition flex items-center gap-1"
                              >
                                ▶ 유튜브
                              </button>
                              <button
                                onClick={() => deleteRecipe(recipe.id)}
                                className="ml-auto bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-600 transition"
                              >
                                삭제
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {recipeSort === 'date' && sortedRecipes.length > 0 && (
                <p className="text-xs text-gray-500 mt-3 text-center">💡 드래그해서 순서를 변경할 수 있어요</p>
              )}
            </div>
          </div>
        )}

        {/* 통계 탭 */}
        {activeTab === 'stats' && (
          <div className="p-5">
            {consumedIngredients.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-lg font-semibold mb-2">아직 소비 기록이 없습니다</p>
                <p className="text-sm">식재료를 소비하면 통계가 나타납니다</p>
              </div>
            ) : (
              <>
                {/* 월 선택 */}
                <div className="mb-6">
                  <label className="block mb-2 font-semibold text-gray-700">조회 기간</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full p-3 border-2 border-gray-200 rounded-xl text-sm focus:border-purple-500 outline-none font-semibold"
                  >
                    {availableMonths.map(month => {
                      const date = new Date(month + '-01');
                      return (
                        <option key={month} value={month}>
                          {date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* 월별 통계 요약 */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-4 rounded-xl">
                    <div className="text-xs opacity-90 mb-1">소비 항목</div>
                    <div className="text-2xl font-bold">{monthlyStats.totalItems}</div>
                    <div className="text-xs opacity-75">개</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-4 rounded-xl">
                    <div className="text-xs opacity-90 mb-1">평균 보관</div>
                    <div className="text-2xl font-bold">{monthlyStats.avgKeepDays}</div>
                    <div className="text-xs opacity-75">일</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-xl">
                    <div className="text-xs opacity-90 mb-1">보관 위치</div>
                    <div className="text-2xl font-bold">{Object.keys(monthlyStats.byStorage).length}</div>
                    <div className="text-xs opacity-75">종류</div>
                  </div>
                </div>

                {/* 보관 위치별 분류 */}
                {Object.keys(monthlyStats.byStorage).length > 0 && (
                  <div className="mb-6 bg-gray-50 p-4 rounded-xl">
                    <h3 className="font-bold text-gray-800 mb-3">보관 위치별 소비</h3>
                    <div className="space-y-2">
                      {Object.entries(monthlyStats.byStorage).map(([storage, count]) => (
                        <div key={storage} className="flex justify-between items-center">
                          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                            storage === '냉장' ? 'bg-blue-100 text-blue-800' :
                            storage === '냉동' ? 'bg-cyan-100 text-cyan-800' :
                            storage === '실온' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {storage}
                          </span>
                          <span className="text-sm font-bold text-gray-700">{count}개</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 소비 기록 목록 */}
                <div className="border-t-2 border-gray-200 pt-5">
                  <h3 className="font-bold text-gray-800 mb-4">
                    📋 소비 내역 ({monthlyConsumedData.length}개)
                  </h3>
                  {monthlyConsumedData.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">
                      <p>해당 월에 소비한 식재료가 없습니다</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {monthlyConsumedData.map(item => {
                        const consumedDate = new Date(item.consumedDate);
                        const addedDate = new Date(item.addedDate);
                        const daysKept = Math.ceil((consumedDate - addedDate) / (1000 * 60 * 60 * 24));
                        
                        return (
                          <div key={item.id} className="bg-white border-2 border-gray-200 p-4 rounded-xl flex gap-3 items-center hover:shadow-md transition">
                            {item.photo && (
                              <img src={item.photo} alt={item.name} className="w-16 h-16 rounded-lg object-cover border-2 border-gray-300" />
                            )}
                            <div className="flex-1">
                              <div className="font-semibold text-gray-800 text-base mb-1">
                                {item.name}
                                {item.storageLocation && (
                                  <span className={`ml-2 text-xs px-2 py-1 rounded-full font-semibold ${
                                    item.storageLocation === '냉장' ? 'bg-blue-100 text-blue-800' :
                                    item.storageLocation === '냉동' ? 'bg-cyan-100 text-cyan-800' :
                                    'bg-orange-100 text-orange-800'
                                  }`}>
                                    {item.storageLocation}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-600 space-y-0.5">
                                <div>📅 소비일: {consumedDate.toLocaleDateString('ko-KR')}</div>
                                <div>⏱️ 보관기간: {daysKept}일</div>
                                {item.expiryDate && (
                                  <div>📆 유통기한: {new Date(item.expiryDate).toLocaleDateString('ko-KR')}</div>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => deleteConsumedRecord(item.id)}
                              className="bg-red-500 text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-red-600 transition"
                            >
                              삭제
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .toast-message {
          position: fixed;
          bottom: 30px;
          left: 50%;
          transform: translateX(-50%);
          background: #2e7d32;
          color: white;
          padding: 15px 25px;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          z-index: 10000;
          font-weight: 600;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from {
            transform: translateX(-50%) translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
