// 主应用逻辑
const App = {
    currentFilter: 'all',
    currentImage: null,
    currentCalendarDate: new Date(),
    currentWearClothId: null,
    currentMatchClothIds: null,
    
    // 初始化
    init() {
        this.bindEvents();
        this.renderClothes();
        this.updateStats();
    },
    
    // 绑定事件
    bindEvents() {
        // 添加衣物按钮
        document.getElementById('addClothBtn').addEventListener('click', () => {
            this.showModal('addModal');
        });
        
        // 订单抓取按钮
        document.getElementById('orderBtn').addEventListener('click', () => {
            this.showModal('orderModal');
        });
        
        // 今日穿搭按钮
        document.getElementById('matchBtn').addEventListener('click', () => {
            this.showMatchModal();
        });
        
        // 沉睡提醒按钮
        document.getElementById('sleepingBtn').addEventListener('click', () => {
            this.showSleepingClothes();
        });
        
        // 分类标签
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderView();
            });
        });
        
        // 上传图片
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });
        
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.handleImageUpload(e.target.files[0]);
        });
        
        // 保存衣物
        document.getElementById('saveClothBtn').addEventListener('click', () => {
            this.saveCloth();
        });
        
        // 关闭弹窗
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal('addModal');
        });
        
        document.getElementById('closeDetail').addEventListener('click', () => {
            this.hideModal('detailModal');
        });
        
        document.getElementById('closeMatch').addEventListener('click', () => {
            this.hideModal('matchModal');
        });
        
        document.getElementById('closeOrder').addEventListener('click', () => {
            this.hideModal('orderModal');
        });
        
        document.getElementById('closeWearDate').addEventListener('click', () => {
            this.hideModal('wearDateModal');
        });
        
        document.getElementById('closeDayOutfit').addEventListener('click', () => {
            this.hideModal('dayOutfitModal');
        });
        
        // 刷新穿搭
        document.getElementById('refreshMatch').addEventListener('click', () => {
            this.showMatchModal();
        });
        
        // 保存穿搭
        document.getElementById('saveMatchBtn').addEventListener('click', () => {
            this.saveCurrentMatch();
        });
        
        // 订单面板切换
        document.querySelectorAll('.platform-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.platform-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                
                const platform = e.target.dataset.platform;
                document.querySelectorAll('.order-panel').forEach(p => p.classList.remove('active'));
                document.getElementById(platform + 'Panel').classList.add('active');
            });
        });
        
        // 订单截图上传
        document.getElementById('orderUploadArea').addEventListener('click', () => {
            document.getElementById('orderFileInput').click();
        });
        
        document.getElementById('orderFileInput').addEventListener('change', (e) => {
            this.handleOrderScreenshot(e.target.files[0]);
        });
        
        // 订单号查询
        document.getElementById('queryOrderBtn').addEventListener('click', () => {
            this.queryOrderById();
        });
        
        // 日历月份切换
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.currentCalendarDate.setMonth(this.currentCalendarDate.getMonth() - 1);
            this.renderCalendar();
        });
        
        document.getElementById('nextMonth').addEventListener('click', () => {
            this.currentCalendarDate.setMonth(this.currentCalendarDate.getMonth() + 1);
            this.renderCalendar();
        });
        
        // 确认穿着记录
        document.getElementById('confirmWearBtn').addEventListener('click', () => {
            this.confirmWearRecord();
        });
    },
    
    // 渲染视图(根据筛选条件)
    renderView() {
        if (this.currentFilter === 'calendar') {
            document.getElementById('calendarView').style.display = 'block';
            document.getElementById('clothesGrid').style.display = 'none';
            document.getElementById('emptyState').style.display = 'none';
            this.renderCalendar();
        } else {
            document.getElementById('calendarView').style.display = 'none';
            this.renderClothes();
        }
    },
    
    // 显示弹窗
    showModal(id) {
        document.getElementById(id).classList.add('show');
    },
    
    // 隐藏弹窗
    hideModal(id) {
        document.getElementById(id).classList.remove('show');
        if (id === 'addModal') {
            this.resetAddForm();
        }
    },
    
    // 处理图片上传
    async handleImageUpload(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            this.currentImage = e.target.result;
            
            // 显示预览
            const preview = document.getElementById('previewImg');
            preview.src = this.currentImage;
            preview.style.display = 'block';
            document.querySelector('.upload-placeholder').style.display = 'none';
            
            // 模拟AI识别
            const result = await WardrobeData.mockAIRecognition(this.currentImage);
            this.showAIResult(result);
        };
        reader.readAsDataURL(file);
    },
    
    // 显示AI识别结果
    showAIResult(result) {
        const aiResult = document.getElementById('aiResult');
        aiResult.style.display = 'block';
        
        document.getElementById('typeSelect').value = result.type;
        document.getElementById('colorInput').value = result.color;
        document.getElementById('styleSelect').value = result.style;
        
        // 设置季节
        document.querySelectorAll('input[name="season"]').forEach(checkbox => {
            checkbox.checked = result.seasons.includes(checkbox.value);
        });
        
        // 设置今天为购买日期
        document.getElementById('buyDate').value = new Date().toISOString().split('T')[0];
        
        document.getElementById('saveClothBtn').style.display = 'block';
    },
    
    // 保存衣物
    saveCloth() {
        const seasons = Array.from(document.querySelectorAll('input[name="season"]:checked'))
            .map(cb => cb.value);
        
        const cloth = {
            image: this.currentImage,
            type: document.getElementById('typeSelect').value,
            color: document.getElementById('colorInput').value,
            seasons: seasons,
            style: document.getElementById('styleSelect').value,
            buyDate: document.getElementById('buyDate').value,
            price: document.getElementById('priceInput').value || 0,
            brand: document.getElementById('brandInput').value || ''
        };
        
        WardrobeData.add(cloth);
        this.hideModal('addModal');
        this.renderView();
        this.updateStats();
    },
    
    // 重置添加表单
    resetAddForm() {
        this.currentImage = null;
        document.getElementById('fileInput').value = '';
        document.getElementById('previewImg').style.display = 'none';
        document.querySelector('.upload-placeholder').style.display = 'block';
        document.getElementById('aiResult').style.display = 'none';
        document.getElementById('saveClothBtn').style.display = 'none';
    },
    
    // 渲染衣物列表
    renderClothes() {
        let clothes = WardrobeData.getAll();
        const grid = document.getElementById('clothesGrid');
        const empty = document.getElementById('emptyState');
        
        // 应用筛选
        if (this.currentFilter === 'season') {
            const currentSeason = this.getCurrentSeason();
            clothes = clothes.filter(c => c.seasons.includes(currentSeason));
        }
        
        if (clothes.length === 0) {
            grid.style.display = 'none';
            empty.style.display = 'block';
            return;
        }
        
        grid.style.display = 'grid';
        empty.style.display = 'none';
        
        const sleepingIds = WardrobeData.getSleepingClothes().map(c => c.id);
        
        grid.innerHTML = clothes.map(cloth => `
            <div class="cloth-card" data-id="${cloth.id}">
                ${sleepingIds.includes(cloth.id) ? '<div class="sleeping-badge">💤 沉睡中</div>' : ''}
                <img src="${cloth.image}" alt="${cloth.type}" class="cloth-img">
                <div class="cloth-info">
                    <div class="cloth-title">${cloth.color} ${cloth.type}</div>
                    <div class="cloth-meta">
                        <span>${cloth.style}</span>
                        <span>${cloth.seasons.join('/')}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        // 绑定点击事件
        grid.querySelectorAll('.cloth-card').forEach(card => {
            card.addEventListener('click', () => {
                this.showDetail(parseInt(card.dataset.id));
            });
        });
    },
    
    // 渲染日历
    renderCalendar() {
        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth();
        
        // 更新标题
        document.getElementById('currentMonth').textContent = `${year}年${month + 1}月`;
        
        // 获取本月穿搭记录
        const monthOutfits = WardrobeData.getOutfitsByMonth(year, month + 1);
        
        // 获取本月第一天和最后一天
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const firstDayOfWeek = firstDay.getDay();
        
        // 生成日历
        const grid = document.getElementById('calendarGrid');
        grid.innerHTML = '';
        
        // 填充上月空白
        const prevMonthDays = new Date(year, month, 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonthDays - i;
            grid.innerHTML += `<div class="calendar-day other-month"><span class="day-number">${day}</span></div>`;
        }
        
        // 填充本月
        const today = new Date();
        const todayStr = WardrobeData.formatDate(today);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const outfits = monthOutfits[dateStr] || [];
            const isToday = dateStr === todayStr;
            const hasOutfit = outfits.length > 0;
            
            let className = 'calendar-day';
            if (isToday) className += ' today';
            if (hasOutfit) className += ' has-outfit';
            
            grid.innerHTML += `
                <div class="${className}" data-date="${dateStr}">
                    <span class="day-number">${day}</span>
                    ${hasOutfit ? `
                        <span class="outfit-indicator">👗</span>
                        ${outfits.length > 1 ? `<span class="outfit-count">${outfits.length}</span>` : ''}
                    ` : ''}
                </div>
            `;
        }
        
        // 填充下月空白
        const remainingDays = 42 - (firstDayOfWeek + daysInMonth);
        for (let day = 1; day <= remainingDays; day++) {
            grid.innerHTML += `<div class="calendar-day other-month"><span class="day-number">${day}</span></div>`;
        }
        
        // 绑定点击事件
        grid.querySelectorAll('.calendar-day:not(.other-month)').forEach(dayElem => {
            dayElem.addEventListener('click', () => {
                const date = dayElem.dataset.date;
                this.showDayOutfit(date);
            });
        });
        
        // 更新统计
        const totalOutfits = Object.values(monthOutfits).reduce((sum, day) => sum + day.length, 0);
        const utilization = WardrobeData.getMonthUtilization(year, month + 1);
        
        document.getElementById('monthOutfits').textContent = totalOutfits;
        document.getElementById('monthUtilization').textContent = utilization + '件';
    },
    
    // 显示某天的穿搭详情
    showDayOutfit(dateStr) {
        const outfits = WardrobeData.getOutfitsByDate(dateStr);
        const content = document.getElementById('dayOutfitContent');
        
        document.getElementById('dayOutfitTitle').textContent = `📅 ${dateStr} 穿搭记录`;
        
        if (outfits.length === 0) {
            content.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>这天还没有穿搭记录</p>
                    <p class="empty-hint">可以通过"标记已穿"添加记录</p>
                </div>
            `;
        } else {
            content.innerHTML = outfits.map((outfit, index) => {
                const clothes = outfit.clothIds.map(id => WardrobeData.getById(id)).filter(c => c);
                const stars = '⭐'.repeat(outfit.rating || 0);
                
                return `
                    <div class="outfit-card">
                        ${outfit.photo ? `<img src="${outfit.photo}" alt="实拍" class="outfit-photo">` : ''}
                        <div class="outfit-occasion">${outfit.occasion}</div>
                        ${outfit.rating > 0 ? `
                            <div class="outfit-rating">
                                <span class="outfit-stars">${stars}</span>
                                <span style="color:#999; font-size:12px;">${outfit.rating}分</span>
                            </div>
                        ` : ''}
                        ${outfit.comment ? `<div class="outfit-comment">"${outfit.comment}"</div>` : ''}
                        <div class="outfit-items">
                            ${clothes.map(cloth => `
                                <div class="outfit-item-mini">
                                    <img src="${cloth.image}" alt="${cloth.type}">
                                    <div class="outfit-item-label">${cloth.type}</div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="outfit-actions">
                            <button class="btn-primary" onclick="App.showRatingModal('${dateStr}', ${outfit.id})">
                                ${outfit.rating > 0 ? '✏️ 修改评价' : '⭐ 评价'}
                            </button>
                            <button class="btn-secondary" onclick="App.showShareModal('${dateStr}', ${outfit.id})">
                                📤 分享
                            </button>
                            <button class="btn-secondary" onclick="App.deleteOutfit('${dateStr}', ${index})">
                                🗑️ 删除
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        this.showModal('dayOutfitModal');
    },
    
    // 删除穿搭记录
    deleteOutfit(dateStr, index) {
        if (confirm('确定要删除这条穿搭记录吗?')) {
            WardrobeData.deleteOutfit(dateStr, index);
            this.showDayOutfit(dateStr);
            this.renderCalendar();
        }
    },
    
    // 显示详情
    showDetail(id) {
        const cloth = WardrobeData.getById(id);
        if (!cloth) return;
        
        const content = document.getElementById('detailContent');
        const lastWear = cloth.wearRecords && cloth.wearRecords.length > 0
            ? new Date(cloth.wearRecords[cloth.wearRecords.length - 1].date).toLocaleDateString('zh-CN')
            : '从未穿过';
        
        content.innerHTML = `
            <img src="${cloth.image}" alt="${cloth.type}" class="detail-img">
            
            <div class="detail-section">
                <h3>基本信息</h3>
                <div class="detail-tags">
                    <span class="tag">🏷️ ${cloth.type}</span>
                    <span class="tag">🎨 ${cloth.color}</span>
                    <span class="tag">👔 ${cloth.style}</span>
                    ${cloth.seasons.map(s => `<span class="tag">🌸 ${s}</span>`).join('')}
                </div>
            </div>
            
            <div class="detail-section">
                <h3>购买信息</h3>
                <div class="detail-tags">
                    <span class="tag">📅 ${new Date(cloth.buyDate).toLocaleDateString('zh-CN')}</span>
                    ${cloth.price ? `<span class="tag">💰 ¥${cloth.price}</span>` : ''}
                    ${cloth.brand ? `<span class="tag">🏪 ${cloth.brand}</span>` : ''}
                </div>
            </div>
            
            <div class="detail-section">
                <h3>穿着记录</h3>
                <div class="wear-record">
                    <div class="wear-item">最后穿着: ${lastWear}</div>
                    <div class="wear-item">穿着次数: ${cloth.wearRecords?.length || 0} 次</div>
                </div>
            </div>
            
            <div class="action-btns">
                <button class="btn-primary" onclick="App.showWearDatePicker(${id})">✅ 标记已穿</button>
                <button class="btn-secondary" onclick="App.deleteCloth(${id})">🗑️ 删除</button>
            </div>
        `;
        
        this.showModal('detailModal');
    },
    
    // 显示穿着日期选择器
    showWearDatePicker(id) {
        this.currentWearClothId = id;
        document.getElementById('wearDate').value = new Date().toISOString().split('T')[0];
        document.getElementById('occasionSelect').value = '日常';
        this.hideModal('detailModal');
        this.showModal('wearDateModal');
    },
    
    // 确认穿着记录
    confirmWearRecord() {
        const date = document.getElementById('wearDate').value;
        const occasion = document.getElementById('occasionSelect').value;
        
        if (!date) {
            alert('请选择日期');
            return;
        }
        
        WardrobeData.addOutfit(date, [this.currentWearClothId], occasion);
        this.hideModal('wearDateModal');
        this.renderView();
        this.updateStats();
        alert('✅ 穿着记录已保存!');
    },
    
    // 删除衣物
    deleteCloth(id) {
        if (confirm('确定要删除这件衣物吗?')) {
            WardrobeData.delete(id);
            this.hideModal('detailModal');
            this.renderView();
            this.updateStats();
        }
    },
    
    // 显示穿搭推荐
    showMatchModal() {
        const match = WardrobeData.generateMatch();
        const content = document.getElementById('matchContent');
        
        if (!match) {
            content.innerHTML = `
                <div class="empty-icon">🤷</div>
                <p>衣物太少啦,至少需要2件衣物才能推荐穿搭~</p>
            `;
            this.currentMatchClothIds = null;
        } else {
            const clothIds = [match.top.id];
            if (match.bottom) clothIds.push(match.bottom.id);
            this.currentMatchClothIds = clothIds;
            
            content.innerHTML = `
                <div class="match-preview">
                    <div class="match-item">
                        <img src="${match.top.image}" alt="上装">
                        <div class="match-label">${match.top.type}</div>
                    </div>
                    ${match.bottom ? `
                        <div class="match-item">
                            <img src="${match.bottom.image}" alt="下装">
                            <div class="match-label">${match.bottom.type}</div>
                        </div>
                    ` : ''}
                </div>
                <div class="match-desc">${match.desc}</div>
            `;
        }
        
        this.showModal('matchModal');
    },
    
    // 保存当前穿搭为今日穿搭
    saveCurrentMatch() {
        if (!this.currentMatchClothIds || this.currentMatchClothIds.length === 0) {
            alert('请先生成穿搭推荐');
            return;
        }
        
        const today = new Date().toISOString().split('T')[0];
        WardrobeData.addOutfit(today, this.currentMatchClothIds, '日常');
        this.hideModal('matchModal');
        alert('✅ 已保存为今日穿搭!');
    },
    
    // 显示沉睡衣物
    showSleepingClothes() {
        const sleeping = WardrobeData.getSleepingClothes();
        if (sleeping.length === 0) {
            alert('🎉 太棒了!没有沉睡的衣物~');
            return;
        }
        
        alert(`💤 有 ${sleeping.length} 件衣物超过90天未穿:\n${sleeping.map(c => `• ${c.color}${c.type}`).join('\n')}`);
    },
    
    // 更新统计
    updateStats() {
        const total = WardrobeData.getAll().length;
        const utilRate = WardrobeData.getUtilizationRate();
        
        document.getElementById('totalCount').textContent = total;
        document.getElementById('utilRate').textContent = utilRate + '%';
    },
    
    // 获取当前季节
    getCurrentSeason() {
        const month = new Date().getMonth() + 1;
        if (month >= 3 && month <= 5) return '春';
        if (month >= 6 && month <= 8) return '夏';
        if (month >= 9 && month <= 11) return '秋';
        return '冬';
    },
    
    // 处理订单截图
    async handleOrderScreenshot(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            // 显示预览
            const preview = document.getElementById('orderPreviewImg');
            preview.src = e.target.result;
            preview.style.display = 'block';
            document.querySelector('#orderUploadArea .upload-placeholder').style.display = 'none';
            
            // 显示识别中
            document.getElementById('orderRecognizing').style.display = 'block';
            document.getElementById('orderResult').style.display = 'none';
            
            // 调用OCR识别
            try {
                const items = await WardrobeData.mockOrderOCR(e.target.result);
                this.showOrderItems(items);
            } catch (error) {
                alert('识别失败,请重试或手动添加');
                document.getElementById('orderRecognizing').style.display = 'none';
            }
        };
        reader.readAsDataURL(file);
    },
    
    // 显示识别的订单商品
    showOrderItems(items) {
        document.getElementById('orderRecognizing').style.display = 'none';
        const resultDiv = document.getElementById('orderResult');
        resultDiv.style.display = 'block';
        
        resultDiv.innerHTML = `
            <div style="margin-bottom: 15px;">
                <strong>识别到 ${items.length} 件商品:</strong>
            </div>
            ${items.map((item, index) => `
                <div class="order-item" data-index="${index}">
                    <img src="${item.image}" alt="商品" class="order-item-img">
                    <div class="order-item-info">
                        <div class="order-item-title">${item.title}</div>
                        <div class="order-item-meta">
                            ${item.platform} | ¥${item.price} | ${item.buyDate}
                        </div>
                        <div class="order-item-actions">
                            <button class="btn-add-single" onclick="App.addSingleOrderItem(${index})">
                                ➕ 添加
                            </button>
                            <button class="btn-ignore" onclick="App.ignoreOrderItem(${index})">
                                ❌ 忽略
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
            <div class="order-batch-actions">
                <button class="btn-primary" style="flex:1" onclick="App.addAllOrderItems()">
                    ✅ 全部添加 (${items.length})
                </button>
            </div>
        `;
        
        // 保存当前订单商品数据
        this.currentOrderItems = items;
    },
    
    // 添加单个订单商品
    addSingleOrderItem(index) {
        const item = this.currentOrderItems[index];
        const recognition = WardrobeData.smartRecognition(item.title);
        
        const cloth = {
            image: item.image,
            type: recognition.type,
            color: recognition.color,
            seasons: recognition.seasons,
            style: recognition.style,
            buyDate: item.buyDate,
            price: item.price,
            brand: item.platform,
            orderId: item.orderId,
            fromOrder: true
        };
        
        WardrobeData.add(cloth);
        
        // 移除该项
        const orderItem = document.querySelector(`.order-item[data-index="${index}"]`);
        orderItem.style.opacity = '0.5';
        orderItem.querySelector('.btn-add-single').textContent = '✅ 已添加';
        orderItem.querySelector('.btn-add-single').disabled = true;
        
        this.updateStats();
    },
    
    // 忽略订单商品
    ignoreOrderItem(index) {
        const orderItem = document.querySelector(`.order-item[data-index="${index}"]`);
        orderItem.style.display = 'none';
    },
    
    // 全部添加
    addAllOrderItems() {
        const added = WardrobeData.batchAddFromOrder(this.currentOrderItems);
        this.hideModal('orderModal');
        this.renderView();
        this.updateStats();
        alert(`✅ 成功添加 ${added.length} 件衣物!`);
    },
    
    // 订单号查询
    async queryOrderById() {
        const platform = document.getElementById('platformSelect').value;
        const orderId = document.getElementById('orderIdInput').value.trim();
        
        if (!orderId) {
            alert('请输入订单号');
            return;
        }
        
        // 实际应用中调用电商API
        alert(`🚧 功能开发中\n\n订单号查询需要申请电商平台API权限。\n建议使用"订单截图"功能,更方便快捷!`);
    }
};

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
ed', () => {
    App.init();
});
�过90天未穿:\n${sleeping.map(c => `• ${c.color}${c.type}`).join('\n')}`);
    },
    
    // 更新统计
    updateStats() {
        const total = WardrobeData.getAll().length;
        const utilRate = WardrobeData.getUtilizationRate();
        
        document.getElementById('totalCount').textContent = total;
        document.getElementById('utilRate').textContent = utilRate + '%';
    },
    
    // 获取当前季节
    getCurrentSeason() {
        const month = new Date().getMonth() + 1;
        if (month >= 3 && month <= 5) return '春';
        if (month >= 6 && month <= 8) return '夏';
        if (month >= 9 && month <= 11) return '秋';
        return '冬';
    },
    
    // 处理订单截图
    async handleOrderScreenshot(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            // 显示预览
            const preview = document.getElementById('orderPreviewImg');
            preview.src = e.target.result;
            preview.style.display = 'block';
            document.querySelector('#orderUploadArea .upload-placeholder').style.display = 'none';
            
            // 显示识别中
            document.getElementById('orderRecognizing').style.display = 'block';
            document.getElementById('orderResult').style.display = 'none';
            
            // 调用OCR识别
            try {
                const items = await WardrobeData.mockOrderOCR(e.target.result);
                this.showOrderItems(items);
            } catch (error) {
                alert('识别失败,请重试或手动添加');
                document.getElementById('orderRecognizing').style.display = 'none';
            }
        };
        reader.readAsDataURL(file);
    },
    
    // 显示识别的订单商品
    showOrderItems(items) {
        document.getElementById('orderRecognizing').style.display = 'none';
        const resultDiv = document.getElementById('orderResult');
        resultDiv.style.display = 'block';
        
        resultDiv.innerHTML = `
            <div style="margin-bottom: 15px;">
                <strong>识别到 ${items.length} 件商品:</strong>
            </div>
            ${items.map((item, index) => `
                <div class="order-item" data-index="${index}">
                    <img src="${item.image}" alt="商品" class="order-item-img">
                    <div class="order-item-info">
                        <div class="order-item-title">${item.title}</div>
                        <div class="order-item-meta">
                            ${item.platform} | ¥${item.price} | ${item.buyDate}
                        </div>
                        <div class="order-item-actions">
                            <button class="btn-add-single" onclick="App.addSingleOrderItem(${index})">
                                ➕ 添加
                            </button>
                            <button class="btn-ignore" onclick="App.ignoreOrderItem(${index})">
                                ❌ 忽略
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')}
            <div class="order-batch-actions">
                <button class="btn-primary" style="flex:1" onclick="App.addAllOrderItems()">
                    ✅ 全部添加 (${items.length})
                </button>
            </div>
        `;
        
        // 保存当前订单商品数据
        this.currentOrderItems = items;
    },
    
    // 添加单个订单商品
    addSingleOrderItem(index) {
        const item = this.currentOrderItems[index];
        const recognition = WardrobeData.smartRecognition(item.title);
        
        const cloth = {
            image: item.image,
            type: recognition.type,
            color: recognition.color,
            seasons: recognition.seasons,
            style: recognition.style,
            buyDate: item.buyDate,
            price: item.price,
            brand: item.platform,
            orderId: item.orderId,
            fromOrder: true
        };
        
        WardrobeData.add(cloth);
        
        // 移除该项
        const orderItem = document.querySelector(`.order-item[data-index="${index}"]`);
        orderItem.style.opacity = '0.5';
        orderItem.querySelector('.btn-add-single').textContent = '✅ 已添加';
        orderItem.querySelector('.btn-add-single').disabled = true;
        
        this.updateStats();
    },
    
    // 忽略订单商品
    ignoreOrderItem(index) {
        const orderItem = document.querySelector(`.order-item[data-index="${index}"]`);
        orderItem.style.display = 'none';
    },
    
    // 全部添加
    addAllOrderItems() {
        const added = WardrobeData.batchAddFromOrder(this.currentOrderItems);
        this.hideModal('orderModal');
        this.renderView();
        this.updateStats();
        alert(`✅ 成功添加 ${added.length} 件衣物!`);
    },
    
    // 订单号查询
    async queryOrderById() {
        const platform = document.getElementById('platformSelect').value;
        const orderId = document.getElementById('orderIdInput').value.trim();
        
        if (!orderId) {
            alert('请输入订单号');
            return;
        }
        
        // 实际应用中调用电商API
        alert(`🚧 功能开发中\n\n订单号查询需要申请电商平台API权限。\n建议使用"订单截图"功能,更方便快捷!`);
    }
};

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
