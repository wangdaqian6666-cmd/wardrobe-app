// 数据管理模块
const WardrobeData = {
    // 本地存储key
    STORAGE_KEY: 'wardrobe_data',
    
    // 初始化数据
    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.OUTFITS_KEY)) {
            localStorage.setItem(this.OUTFITS_KEY, JSON.stringify({}));
        }
    },
    
    // 获取所有衣物
    getAll() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
    },
    
    // 添加衣物
    add(cloth) {
        const clothes = this.getAll();
        cloth.id = Date.now();
        cloth.addTime = new Date().toISOString();
        cloth.wearRecords = [];
        clothes.push(cloth);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clothes));
        return cloth;
    },
    
    // 获取单个衣物
    getById(id) {
        const clothes = this.getAll();
        return clothes.find(c => c.id === id);
    },
    
    // 更新衣物
    update(id, updates) {
        const clothes = this.getAll();
        const index = clothes.findIndex(c => c.id === id);
        if (index !== -1) {
            clothes[index] = { ...clothes[index], ...updates };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clothes));
            return clothes[index];
        }
        return null;
    },
    
    // 删除衣物
    delete(id) {
        let clothes = this.getAll();
        clothes = clothes.filter(c => c.id !== id);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(clothes));
    },
    
    // 添加穿着记录
    addWearRecord(id, record) {
        const cloth = this.getById(id);
        if (cloth) {
            cloth.wearRecords = cloth.wearRecords || [];
            cloth.wearRecords.push({
                date: new Date().toISOString(),
                ...record
            });
            this.update(id, cloth);
        }
    },
    
    // 获取沉睡衣物(超过90天未穿)
    getSleepingClothes() {
        const clothes = this.getAll();
        const now = Date.now();
        const nintyDays = 90 * 24 * 60 * 60 * 1000;
        
        return clothes.filter(cloth => {
            const records = cloth.wearRecords || [];
            if (records.length === 0) {
                // 没穿过,看添加时间
                return now - new Date(cloth.addTime).getTime() > nintyDays;
            }
            // 看最后一次穿着时间
            const lastWear = records[records.length - 1];
            return now - new Date(lastWear.date).getTime() > nintyDays;
        });
    },
    
    // 计算利用率
    getUtilizationRate() {
        const clothes = this.getAll();
        if (clothes.length === 0) return 0;
        
        const thirtyDays = 30 * 24 * 60 * 60 * 1000;
        const now = Date.now();
        
        const activeClothes = clothes.filter(cloth => {
            const records = cloth.wearRecords || [];
            if (records.length === 0) return false;
            const lastWear = records[records.length - 1];
            return now - new Date(lastWear.date).getTime() < thirtyDays;
        });
        
        return Math.round((activeClothes.length / clothes.length) * 100);
    },
    
    // 模拟AI识别
    mockAIRecognition(imageData) {
        // 实际应用中应该调用AI识别API
        const types = ['上衣', '裤子', '裙子', '外套', '连衣裙'];
        const colors = ['黑色', '白色', '蓝色', '灰色', '红色', '粉色'];
        const styles = ['休闲', '正式', '运动', '约会', '通勤'];
        const seasons = [
            ['春', '秋'],
            ['夏'],
            ['春', '夏', '秋'],
            ['冬'],
            ['春', '夏', '秋', '冬']
        ];
        
        return new Promise((resolve) => {
            setTimeout(() => {
                const seasonSet = seasons[Math.floor(Math.random() * seasons.length)];
                resolve({
                    type: types[Math.floor(Math.random() * types.length)],
                    color: colors[Math.floor(Math.random() * colors.length)],
                    style: styles[Math.floor(Math.random() * styles.length)],
                    seasons: seasonSet
                });
            }, 1000);
        });
    },
    
    // 生成穿搭推荐
    generateMatch() {
        const clothes = this.getAll();
        if (clothes.length < 2) return null;
        
        // 简单逻辑:随机选择上衣+下装
        const tops = clothes.filter(c => ['上衣', '外套', '连衣裙'].includes(c.type));
        const bottoms = clothes.filter(c => ['裤子', '裙子'].includes(c.type));
        
        if (tops.length === 0) return null;
        
        const top = tops[Math.floor(Math.random() * tops.length)];
        let bottom = null;
        
        if (top.type !== '连衣裙' && bottoms.length > 0) {
            bottom = bottoms[Math.floor(Math.random() * bottoms.length)];
        }
        
        return {
            top,
            bottom,
            desc: this.generateMatchDesc(top, bottom)
        };
    },
    
    // 生成穿搭描述
    generateMatchDesc(top, bottom) {
        const descs = [
            `${top.color}${top.type}搭配${bottom ? bottom.color + bottom.type : ''},简约又时尚!`,
            `这套${top.style}风格的搭配很适合今天的天气~`,
            `${top.color}系穿搭,让你气质满分!`,
            `经典不过时的搭配,适合多种场合~`
        ];
        return descs[Math.floor(Math.random() * descs.length)];
    },
    
    // 模拟OCR识别订单截图
    mockOrderOCR(imageData) {
        // 实际应用中调用腾讯云OCR、百度OCR等API
        return new Promise((resolve) => {
            setTimeout(() => {
                // 模拟识别出3件商品
                const mockItems = [
                    {
                        title: '2024春季新款纯色T恤女宽松圆领短袖上衣百搭',
                        image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23667eea" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="white" font-size="20"%3ET恤%3C/text%3E%3C/svg%3E',
                        price: 79,
                        buyDate: new Date().toISOString().split('T')[0],
                        platform: '淘宝',
                        orderId: 'TB2024041401234'
                    },
                    {
                        title: '高腰阔腿裤女夏季薄款垂感黑色直筒拖地裤',
                        image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23764ba2" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="white" font-size="20"%3E裤子%3C/text%3E%3C/svg%3E',
                        price: 128,
                        buyDate: new Date().toISOString().split('T')[0],
                        platform: '淘宝',
                        orderId: 'TB2024041401234'
                    },
                    {
                        title: '小白鞋女2024新款百搭休闲板鞋学生运动鞋',
                        image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23e0e0e0" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23333" font-size="20"%3E鞋子%3C/text%3E%3C/svg%3E',
                        price: 159,
                        buyDate: new Date().toISOString().split('T')[0],
                        platform: '淘宝',
                        orderId: 'TB2024041401234'
                    }
                ];
                resolve(mockItems);
            }, 2000);
        });
    },
    
    // 根据商品标题智能识别衣物属性
    smartRecognition(title) {
        const recognition = {
            type: '上衣',
            color: '白色',
            style: '休闲',
            seasons: ['春', '夏', '秋']
        };
        
        // 识别种类
        if (title.includes('T恤') || title.includes('短袖')) {
            recognition.type = '上衣';
            recognition.seasons = ['夏'];
        } else if (title.includes('裤') || title.includes('牛仔裤') || title.includes('阔腿裤')) {
            recognition.type = '裤子';
        } else if (title.includes('裙')) {
            recognition.type = '裙子';
        } else if (title.includes('外套') || title.includes('夹克') || title.includes('大衣')) {
            recognition.type = '外套';
            recognition.seasons = ['春', '秋', '冬'];
        } else if (title.includes('鞋')) {
            recognition.type = '鞋';
            recognition.seasons = ['春', '夏', '秋', '冬'];
        } else if (title.includes('连衣裙')) {
            recognition.type = '连衣裙';
        }
        
        // 识别颜色
        const colors = ['黑色', '白色', '蓝色', '灰色', '红色', '粉色', '黄色', '绿色', '紫色', '棕色'];
        for (let color of colors) {
            if (title.includes(color)) {
                recognition.color = color;
                break;
            }
        }
        
        // 识别风格
        if (title.includes('正装') || title.includes('西装') || title.includes('商务')) {
            recognition.style = '正式';
        } else if (title.includes('运动') || title.includes('跑步')) {
            recognition.style = '运动';
        } else if (title.includes('约会') || title.includes('甜美')) {
            recognition.style = '约会';
        } else if (title.includes('通勤') || title.includes('职业')) {
            recognition.style = '通勤';
        }
        
        return recognition;
    },
    
    // 批量添加订单商品
    batchAddFromOrder(items) {
        const added = [];
        items.forEach(item => {
            const recognition = this.smartRecognition(item.title);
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
            added.push(this.add(cloth));
        });
        return added;
    }
};

// 初始化
WardrobeData.init();
ITS_KEY) || '{}');
    },
    
    // 添加穿搭记录
    addOutfit(date, clothIds, occasion = '日常') {
        const outfits = this.getAllOutfits();
        const dateKey = this.formatDate(date);
        
        if (!outfits[dateKey]) {
            outfits[dateKey] = [];
        }
        
        outfits[dateKey].push({
            time: new Date().toISOString(),
            clothIds: clothIds,
            occasion: occasion
        });
        
        localStorage.setItem(this.OUTFITS_KEY, JSON.stringify(outfits));
        
        // 同时更新每件衣物的穿着记录
        clothIds.forEach(id => {
            this.addWearRecord(id, { date: dateKey, occasion });
        });
        
        return outfits[dateKey];
    },
    
    // 获取某天的穿搭记录
    getOutfitsByDate(date) {
        const outfits = this.getAllOutfits();
        const dateKey = this.formatDate(date);
        return outfits[dateKey] || [];
    },
    
    // 获取某月的穿搭记录
    getOutfitsByMonth(year, month) {
        const outfits = this.getAllOutfits();
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        
        return Object.keys(outfits)
            .filter(date => date.startsWith(prefix))
            .reduce((acc, date) => {
                acc[date] = outfits[date];
                return acc;
            }, {});
    },
    
    // 获取某月使用的衣物数量
    getMonthUtilization(year, month) {
        const monthOutfits = this.getOutfitsByMonth(year, month);
        const usedClothIds = new Set();
        
        Object.values(monthOutfits).forEach(dayOutfits => {
            dayOutfits.forEach(outfit => {
                outfit.clothIds.forEach(id => usedClothIds.add(id));
            });
        });
        
        return usedClothIds.size;
    },
    
    // 删除穿搭记录
    deleteOutfit(date, index) {
        const outfits = this.getAllOutfits();
        const dateKey = this.formatDate(date);
        
        if (outfits[dateKey] && outfits[dateKey][index]) {
            outfits[dateKey].splice(index, 1);
            if (outfits[dateKey].length === 0) {
                delete outfits[dateKey];
            }
            localStorage.setItem(this.OUTFITS_KEY, JSON.stringify(outfits));
        }
    },
    
    // 格式化日期
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },
    
    // 获取穿搭统计数据
    getOutfitStats() {
        const outfits = this.getAllOutfits();
        const totalDays = Object.keys(outfits).length;
        const totalOutfits = Object.values(outfits).reduce((sum, day) => sum + day.length, 0);
        
        return {
            totalDays,
            totalOutfits,
            avgPerDay: totalDays > 0 ? (totalOutfits / totalDays).toFixed(1) : 0
        };
    },
    
    // 更新穿搭评分
    updateOutfitRating(date, outfitId, rating, comment) {
        const outfits = this.getAllOutfits();
        const dateKey = this.formatDate(date);
        
        if (outfits[dateKey]) {
            const outfit = outfits[dateKey].find(o => o.id === outfitId);
            if (outfit) {
                outfit.rating = rating;
                outfit.comment = comment;
                localStorage.setItem(this.OUTFITS_KEY, JSON.stringify(outfits));
                return true;
            }
        }
        return false;
    },
    
    // 获取高评分穿搭(4-5星)
    getHighRatedOutfits() {
        const outfits = this.getAllOutfits();
        const highRated = [];
        
        Object.entries(outfits).forEach(([date, dayOutfits]) => {
            dayOutfits.forEach(outfit => {
                if (outfit.rating >= 4) {
                    highRated.push({ date, ...outfit });
                }
            });
        });
        
        return highRated.sort((a, b) => b.rating - a.rating);
    },
    
    // 获取某天的穿搭热度(用于热力图)
    getDayHeatLevel(date) {
        const outfits = this.getOutfitsByDate(date);
        const count = outfits.length;
        
        if (count === 0) return 0;
        if (count === 1) return 1;
        if (count === 2) return 2;
        if (count === 3) return 3;
        return 4; // 4次及以上
    }
};

// 初始化
WardrobeData.init();
