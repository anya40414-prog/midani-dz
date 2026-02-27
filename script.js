// ============================================
// تطبيق نظام المفقودات والموجودات - ميداني الجزائر
// ============================================

class MydaniAlgeriaApp {
    constructor() {
        // تحميل البيانات من التخزين المحلي
        this.ads = JSON.parse(localStorage.getItem('mydaniAlgeriaAds')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('mydaniAlgeriaUser')) || { 
            username: 'زائر', 
            phone: '',
            email: '',
            wilaya: '',
            createdAt: new Date().toISOString()
        };
        this.currentAd = null;

        // قائمة ولايات الجزائر (48 ولاية)
        this.wilayas = [
            "أدرار", "الشلف", "الأغواط", "أم البواقي", "باتنة", "بجاية",
            "بسكرة", "بشار", "البليدة", "البويرة", "تمنراست", "تبسة",
            "تلمسان", "تيارت", "تيزي وزو", "الجزائر", "الجلفة", "جيجل",
            "سطيف", "سعيدة", "سكيكدة", "سيدي بلعباس", "عنابة", "قالمة",
            "قسنطينة", "المدية", "مستغانم", "المسيلة", "معسكر", "ورقلة",
            "وهران", "البيض", "إليزي", "برج بوعريريج", "بومرداس", "الطارف",
            "تندوف", "تيسمسيلت", "الوادي", "خنشلة", "سوق أهراس", "تيبازة",
            "ميلة", "عين الدفلى", "النعامة", "عين تموشنت", "غرداية", "غليزان"
        ];

        this.initializeApp();
    }

    // تهيئة التطبيق
    initializeApp() {
        this.setupEventListeners();
        this.updateUserDisplay();
        this.loadAds();
        this.setupImageUpload();
        this.setupDateField();
        this.setupWilayaSelects();

        // إذا كان المستخدم زائراً، ننشئ له حساباً افتراضياً (يمكن تعديله لاحقاً)
        if (this.currentUser.username === 'زائر') {
            this.currentUser = {
                username: 'مستخدم',
                phone: '',
                email: '',
                wilaya: '',
                createdAt: new Date().toISOString()
            };
            localStorage.setItem('mydaniAlgeriaUser', JSON.stringify(this.currentUser));
            this.updateUserDisplay();
        }
    }

    // إضافة مستمعي الأحداث
    setupEventListeners() {
        // التنقل بين الصفحات
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.closest('.nav-link').dataset.page;
                this.showPage(page);
            });
        });

        // إضافة إعلان
        const addAdForm = document.getElementById('add-ad-form');
        if (addAdForm) {
            addAdForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addAd();
            });
        }

        // إلغاء إضافة إعلان
        const cancelAddBtn = document.getElementById('cancel-add');
        if (cancelAddBtn) {
            cancelAddBtn.addEventListener('click', () => {
                this.showPage('home');
                document.getElementById('add-ad-form').reset();
                document.getElementById('image-preview').style.display = 'none';
            });
        }

        // تغيير طريقة التواصل
        const contactMethod = document.getElementById('contact-method');
        if (contactMethod) {
            contactMethod.addEventListener('change', (e) => {
                const phoneField = document.getElementById('phone-field');
                const emailField = document.getElementById('email-field');
                phoneField.style.display = e.target.value === 'phone' ? 'block' : 'none';
                emailField.style.display = e.target.value === 'email' ? 'block' : 'none';
            });
        }

        // البحث
        const searchForm = document.getElementById('search-form');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.searchAds();
            });
        }

        // مسح البحث
        const clearSearchBtn = document.getElementById('clear-search');
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                this.clearSearchResults();
            });
        }

        // حفظ الملف الشخصي
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
        }

        // تغيير كلمة المرور (وهمي حالياً)
        const changePasswordBtn = document.getElementById('change-password');
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => {
                this.changePassword();
            });
        }

        // حذف الحساب
        const deleteAccountBtn = document.getElementById('delete-account');
        if (deleteAccountBtn) {
            deleteAccountBtn.addEventListener('click', () => {
                this.deleteAccount();
            });
        }

        // إغلاق المودال
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) this.closeModal();
        });

        // فلاتر الصفحة الرئيسية
        const filterType = document.getElementById('filter-type');
        const filterCity = document.getElementById('filter-city');
        if (filterType && filterCity) {
            filterType.addEventListener('change', () => {
                this.loadAds(filterType.value, filterCity.value);
            });
            filterCity.addEventListener('change', () => {
                this.loadAds(filterType.value, filterCity.value);
            });
        }
    }

    // إعداد رفع الصور
    setupImageUpload() {
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('item-image');
        if (!uploadArea || !fileInput) return;

        uploadArea.addEventListener('click', () => fileInput.click());

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#D4AF37';
            uploadArea.style.backgroundColor = 'rgba(212, 175, 55, 0.1)';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#333';
            uploadArea.style.backgroundColor = 'transparent';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#333';
            uploadArea.style.backgroundColor = 'transparent';
            if (e.dataTransfer.files.length) this.handleImageUpload(e.dataTransfer.files[0]);
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) this.handleImageUpload(e.target.files[0]);
        });
    }

    // معالجة رفع الصورة
    handleImageUpload(file) {
        if (!file.type.startsWith('image/')) {
            this.showToast('الرجاء اختيار صورة فقط', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            this.showToast('حجم الصورة كبير جداً (الحد الأقصى 5MB)', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('image-preview');
            preview.innerHTML = `
                <img src="${e.target.result}" alt="معاينة">
                <button type="button" class="btn btn-danger btn-sm" style="margin-top:10px;">
                    <i class="fas fa-trash"></i> حذف الصورة
                </button>
            `;
            preview.style.display = 'block';
            preview.querySelector('button').addEventListener('click', () => {
                preview.style.display = 'none';
                preview.innerHTML = '';
                document.getElementById('item-image').value = '';
            });
        };
        reader.readAsDataURL(file);
    }

    // إعداد حقل التاريخ (اليوم كحد أقصى)
    setupDateField() {
        const dateField = document.getElementById('item-date');
        if (dateField) {
            const today = new Date().toISOString().split('T')[0];
            dateField.value = today;
            dateField.max = today;
        }
    }

    // ملء قوائم الولايات
    setupWilayaSelects() {
        const selects = [
            'item-wilaya',
            'search-wilaya',
            'user-wilaya'
        ];
        selects.forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                // إبقاء الخيار الأول
                const firstOption = select.options[0];
                select.innerHTML = '';
                if (firstOption) select.appendChild(firstOption);
                this.wilayas.forEach(w => {
                    const option = document.createElement('option');
                    option.value = w;
                    option.textContent = w;
                    select.appendChild(option);
                });
            }
        });

        // تعيين ولاية المستخدم إذا كانت موجودة
        const userWilaya = document.getElementById('user-wilaya');
        if (userWilaya && this.currentUser.wilaya) {
            userWilaya.value = this.currentUser.wilaya;
        }
    }

    // التبديل بين الصفحات
    showPage(pageName) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

        const page = document.getElementById(`${pageName}-page`);
        if (page) page.classList.add('active');

        const link = document.querySelector(`.nav-link[data-page="${pageName}"]`);
        if (link) link.classList.add('active');

        // تحديث المحتوى حسب الصفحة
        switch (pageName) {
            case 'home':
                this.loadAds();
                break;
            case 'my-ads':
                this.loadMyAds();
                break;
            case 'search':
                this.clearSearchResults();
                break;
        }
    }

    // تحديث واجهة المستخدم بمعلومات المستخدم
    updateUserDisplay() {
        const elCurrentUser = document.getElementById('current-user');
        if (elCurrentUser) elCurrentUser.textContent = this.currentUser.username;

        const elProfileUsername = document.getElementById('profile-username');
        if (elProfileUsername) elProfileUsername.textContent = this.currentUser.username;

        const elUsername = document.getElementById('username');
        if (elUsername) elUsername.value = this.currentUser.username;

        const elPhone = document.getElementById('user-phone');
        if (elPhone && this.currentUser.phone) elPhone.value = this.currentUser.phone;

        const elEmail = document.getElementById('user-email');
        if (elEmail && this.currentUser.email) elEmail.value = this.currentUser.email;

        const elUserWilaya = document.getElementById('user-wilaya');
        if (elUserWilaya && this.currentUser.wilaya) elUserWilaya.value = this.currentUser.wilaya;

        const userAdsCount = this.ads.filter(ad => ad.userId === this.currentUser.username).length;
        const adsCountSpan = document.getElementById('ads-count');
        if (adsCountSpan) adsCountSpan.textContent = userAdsCount;
    }

    // تحميل الإعلانات (الصفحة الرئيسية)
    loadAds(filterType = 'all', filterWilaya = 'all') {
        const container = document.getElementById('ads-container');
        if (!container) return;

        let filtered = [...this.ads];

        if (filterType !== 'all') {
            filtered = filtered.filter(ad => ad.type === filterType);
        }
        if (filterWilaya !== 'all') {
            filtered = filtered.filter(ad => ad.wilaya === filterWilaya);
        }

        // ترتيب من الأحدث إلى الأقدم
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="no-ads" style="grid-column:1/-1; text-align:center; padding:3rem;">
                    <i class="fas fa-inbox" style="font-size:4rem; color:#D4AF37;"></i>
                    <h3 style="color:#D4AF37; margin:1rem 0;">لا توجد إعلانات حالياً</h3>
                    <p style="color:#CCC;">كن أول من يضيف إعلاناً في الجزائر</p>
                    <button class="btn btn-primary" onclick="app.showPage('add')">
                        <i class="fas fa-plus"></i> أضف إعلاناً
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        filtered.forEach(ad => {
            container.appendChild(this.createAdElement(ad));
        });

        this.updateWilayaFilter();
    }

    // إنشاء عنصر HTML لإعلان واحد
    createAdElement(ad) {
        const div = document.createElement('div');
        div.className = 'ad-card';
        div.dataset.id = ad.id;

        const isMine = ad.userId === this.currentUser.username;
        const imageHtml = ad.image
            ? `<img src="${ad.image}" alt="${ad.name}" style="width:100%; height:100%; object-fit:cover;">`
            : `<i class="fas fa-${ad.type === 'lost' ? 'search' : 'hand-holding-heart'}" style="font-size:3rem;"></i>`;

        const shortDesc = ad.description.length > 100 ? ad.description.substr(0, 100) + '…' : ad.description;

        div.innerHTML = `
            <div class="ad-image">${imageHtml}</div>
            <div class="ad-content">
                <span class="ad-type ${ad.type}">${ad.type === 'lost' ? 'مفقود' : 'موجود'}</span>
                <h3 class="ad-title">${ad.name}</h3>
                <p class="ad-description">${shortDesc}</p>
                <div class="ad-meta">
                    <div class="ad-location"><i class="fas fa-map-marker-alt"></i> ${ad.wilaya}</div>
                    <div class="ad-date"><i class="fas fa-calendar"></i> ${this.formatDate(ad.date)}</div>
                </div>
                <div class="ad-user"><i class="fas fa-user"></i> ${ad.userId}</div>
                <div class="ad-actions">
                    <button class="btn btn-primary btn-sm view-detail"><i class="fas fa-eye"></i> التفاصيل</button>
                    <button class="btn btn-secondary btn-sm contact-btn"><i class="fas fa-envelope"></i> تواصل</button>
                    ${isMine ? '<button class="btn btn-danger btn-sm delete-ad"><i class="fas fa-trash"></i> حذف</button>' : ''}
                </div>
            </div>
        `;

        div.querySelector('.view-detail').addEventListener('click', () => this.showAdDetail(ad.id));
        div.querySelector('.contact-btn').addEventListener('click', () => this.showContactModal(ad));
        if (isMine) {
            div.querySelector('.delete-ad').addEventListener('click', () => this.deleteAd(ad.id));
        }

        return div;
    }

    // إضافة إعلان جديد
    addAd() {
        const type = document.querySelector('input[name="ad-type"]:checked').value;
        const name = document.getElementById('item-name').value.trim();
        const desc = document.getElementById('item-description').value.trim();
        const wilaya = document.getElementById('item-wilaya').value;
        const commune = document.getElementById('item-commune').value.trim();
        const date = document.getElementById('item-date').value;
        const time = document.getElementById('item-time').value;
        const category = document.getElementById('item-category').value;
        const contactMethod = document.getElementById('contact-method').value;
        const phone = contactMethod === 'phone' ? document.getElementById('phone-number').value.trim() : '';
        const email = contactMethod === 'email' ? document.getElementById('email-address').value.trim() : '';
        const agree = document.getElementById('agree-terms').checked;

        if (!name || !desc || !wilaya || !date) {
            this.showToast('الرجاء ملء جميع الحقول المطلوبة', 'error');
            return;
        }
        if (!agree) {
            this.showToast('يجب الموافقة على شروط الاستخدام', 'error');
            return;
        }
        if (contactMethod === 'phone' && phone && !/^[0-9]{9}$/.test(phone)) {
            this.showToast('رقم الهاتف غير صحيح (يجب 9 أرقام)', 'error');
            return;
        }

        const imagePreview = document.querySelector('#image-preview img');
        const image = imagePreview ? imagePreview.src : null;

        const newAd = {
            id: Date.now().toString(),
            type,
            name,
            description: desc,
            wilaya,
            commune: commune || '',
            date,
            time: time || '',
            category: category || 'أخرى',
            image,
            contactMethod,
            phone,
            email,
            userId: this.currentUser.username,
            createdAt: new Date().toISOString()
        };

        this.ads.push(newAd);
        this.saveAds();

        this.showToast('تمت إضافة الإعلان بنجاح', 'success');

        // إعادة تعيين النموذج
        document.getElementById('add-ad-form').reset();
        document.getElementById('image-preview').style.display = 'none';
        document.getElementById('phone-field').style.display = 'none';
        document.getElementById('email-field').style.display = 'none';
        this.setupDateField(); // إعادة تعيين التاريخ إلى اليوم

        this.showPage('home');
    }

    // عرض تفاصيل الإعلان في مودال
    showAdDetail(adId) {
        const ad = this.ads.find(a => a.id === adId);
        if (!ad) return;
        this.currentAd = ad;

        const modal = document.getElementById('ad-detail-modal');
        const content = document.getElementById('ad-detail-content');
        if (!modal || !content) return;

        const imageHtml = ad.image
            ? `<img src="${ad.image}" alt="${ad.name}">`
            : `<i class="fas fa-${ad.type === 'lost' ? 'search' : 'hand-holding-heart'}" style="font-size:4rem;"></i>`;

        let contactInfo = '';
        if (ad.contactMethod === 'phone' && ad.phone) {
            contactInfo = `<div class="meta-item"><i class="fas fa-phone"></i><div><strong>رقم الهاتف:</strong><p>+213 ${ad.phone}</p></div></div>`;
        } else if (ad.contactMethod === 'email' && ad.email) {
            contactInfo = `<div class="meta-item"><i class="fas fa-envelope"></i><div><strong>البريد الإلكتروني:</strong><p>${ad.email}</p></div></div>`;
        }

        content.innerHTML = `
            <div class="ad-detail-image">${imageHtml}</div>
            <div class="ad-detail-content">
                <span class="ad-type ${ad.type}">${ad.type === 'lost' ? 'مفقود' : 'موجود'}</span>
                <h2 class="ad-detail-title">${ad.name}</h2>
                <p class="ad-detail-description">${ad.description}</p>
                <div class="ad-detail-meta">
                    <div class="meta-item"><i class="fas fa-map-marker-alt"></i><div><strong>الموقع:</strong><p>${ad.wilaya} ${ad.commune ? '- ' + ad.commune : ''}</p></div></div>
                    <div class="meta-item"><i class="fas fa-calendar"></i><div><strong>التاريخ:</strong><p>${this.formatDate(ad.date)} ${ad.time ? ad.time : ''}</p></div></div>
                    ${ad.category ? `<div class="meta-item"><i class="fas fa-tag"></i><div><strong>الفئة:</strong><p>${ad.category}</p></div></div>` : ''}
                    <div class="meta-item"><i class="fas fa-user"></i><div><strong>الناشر:</strong><p>${ad.userId}</p></div></div>
                    ${contactInfo}
                </div>
                <div class="contact-form">
                    <button class="btn btn-primary contact-btn"><i class="fas fa-envelope"></i> التواصل مع الناشر</button>
                    ${ad.userId === this.currentUser.username ? '<button class="btn btn-danger" id="delete-detail-ad"><i class="fas fa-trash"></i> حذف الإعلان</button>' : ''}
                </div>
            </div>
        `;

        content.querySelector('.contact-btn').addEventListener('click', () => this.showContactModal(ad));
        if (ad.userId === this.currentUser.username) {
            content.querySelector('#delete-detail-ad').addEventListener('click', () => {
                this.deleteAd(ad.id);
                this.closeModal();
            });
        }

        modal.style.display = 'block';
    }

    // عرض مودال التواصل
    showContactModal(ad) {
        const modal = document.getElementById('contact-modal');
        const content = document.getElementById('contact-content');
        if (!modal || !content) return;

        let innerHtml = '';
        if (ad.contactMethod === 'phone' && ad.phone) {
            innerHtml = `
                <h2 style="color:#D4AF37;">التواصل مع الناشر</h2>
                <p><strong>الإعلان:</strong> ${ad.name}</p>
                <p><strong>الناشر:</strong> ${ad.userId}</p>
                <div class="phone-contact" style="margin-top:1.5rem;">
                    <p><strong>رقم الهاتف:</strong> +213 ${ad.phone}</p>
                    <a href="tel:+213${ad.phone}" class="btn btn-primary"><i class="fas fa-phone"></i> الاتصال الآن</a>
                </div>
            `;
        } else if (ad.contactMethod === 'email' && ad.email) {
            innerHtml = `
                <h2 style="color:#D4AF37;">التواصل مع الناشر</h2>
                <p><strong>الإعلان:</strong> ${ad.name}</p>
                <p><strong>الناشر:</strong> ${ad.userId}</p>
                <p><strong>البريد الإلكتروني:</strong> ${ad.email}</p>
                <a href="mailto:${ad.email}" class="btn btn-primary"><i class="fas fa-envelope"></i> إرسال بريد</a>
            `;
        } else {
            innerHtml = `
                <h2 style="color:#D4AF37;">التواصل مع الناشر</h2>
                <p><strong>الإعلان:</strong> ${ad.name}</p>
                <p><strong>الناشر:</strong> ${ad.userId}</p>
                <form id="send-message-form">
                    <div class="form-group">
                        <label for="message-content">رسالتك:</label>
                        <textarea id="message-content" rows="4" required placeholder="اكتب رسالتك..."></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary"><i class="fas fa-paper-plane"></i> إرسال</button>
                </form>
            `;
        }

        content.innerHTML = innerHtml;

        if (!ad.contactMethod || ad.contactMethod === 'message') {
            content.querySelector('#send-message-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const msg = document.getElementById('message-content').value.trim();
                if (msg) {
                    this.sendMessage(ad, msg);
                }
            });
        }

        modal.style.display = 'block';
    }

    // إرسال رسالة (محاكاة تخزين محلي)
    sendMessage(ad, message) {
        const messages = JSON.parse(localStorage.getItem('mydaniMessages')) || [];
        messages.push({
            id: Date.now().toString(),
            adId: ad.id,
            adName: ad.name,
            sender: this.currentUser.username,
            receiver: ad.userId,
            message,
            timestamp: new Date().toISOString(),
            read: false
        });
        localStorage.setItem('mydaniMessages', JSON.stringify(messages));
        this.showToast('تم إرسال رسالتك بنجاح', 'success');
        this.closeModal();
    }

    // حذف إعلان
    deleteAd(adId) {
        if (!confirm('هل أنت متأكد من حذف هذا الإعلان؟')) return;
        this.ads = this.ads.filter(ad => ad.id !== adId);
        this.saveAds();
        this.showToast('تم حذف الإعلان', 'success');

        if (document.getElementById('my-ads-page').classList.contains('active')) {
            this.loadMyAds();
        } else {
            this.loadAds();
        }
    }

    // تحميل إعلانات المستخدم الحالي
    loadMyAds() {
        const container = document.getElementById('my-ads-container');
        if (!container) return;

        const userAds = this.ads.filter(ad => ad.userId === this.currentUser.username);

        if (userAds.length === 0) {
            container.innerHTML = `
                <div class="no-ads" style="text-align:center; padding:3rem;">
                    <i class="fas fa-list" style="font-size:4rem; color:#D4AF37;"></i>
                    <h3 style="color:#D4AF37;">ليس لديك إعلانات بعد</h3>
                    <button class="btn btn-primary" onclick="app.showPage('add')">أضف إعلاناً</button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        userAds.forEach(ad => container.appendChild(this.createAdElement(ad)));
    }

    // البحث
    searchAds() {
        const keyword = document.getElementById('search-keyword').value.trim().toLowerCase();
        const wilaya = document.getElementById('search-wilaya').value;
        const type = document.getElementById('search-type').value;
        const category = document.getElementById('search-category').value;
        const date = document.getElementById('search-date').value;

        let results = [...this.ads];

        if (keyword) {
            results = results.filter(ad =>
                ad.name.toLowerCase().includes(keyword) ||
                ad.description.toLowerCase().includes(keyword)
            );
        }
        if (wilaya) results = results.filter(ad => ad.wilaya === wilaya);
        if (type !== 'all') results = results.filter(ad => ad.type === type);
        if (category) results = results.filter(ad => ad.category === category);
        if (date) results = results.filter(ad => ad.date === date);

        this.displaySearchResults(results);
    }

    displaySearchResults(results) {
        const container = document.getElementById('search-results');
        if (!container) return;

        if (results.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:#CCC;">لا توجد نتائج</p>';
            return;
        }

        container.innerHTML = '';
        results.forEach(ad => container.appendChild(this.createAdElement(ad)));
    }

    clearSearchResults() {
        document.getElementById('search-results').innerHTML = '';
        document.getElementById('search-form').reset();
    }

    // تحديث الملف الشخصي
    updateProfile() {
        const username = document.getElementById('username').value.trim();
        const phone = document.getElementById('user-phone').value.trim();
        const email = document.getElementById('user-email').value.trim();
        const wilaya = document.getElementById('user-wilaya').value;

        if (!username) {
            this.showToast('اسم المستخدم مطلوب', 'error');
            return;
        }
        if (phone && !/^[0-9]{9}$/.test(phone)) {
            this.showToast('رقم الهاتف غير صحيح', 'error');
            return;
        }

        const oldUsername = this.currentUser.username;
        // تحديث اسم المستخدم في إعلاناته
        this.ads.forEach(ad => {
            if (ad.userId === oldUsername) ad.userId = username;
        });

        this.currentUser = { username, phone, email, wilaya, createdAt: this.currentUser.createdAt };
        localStorage.setItem('mydaniAlgeriaUser', JSON.stringify(this.currentUser));
        this.saveAds();

        this.updateUserDisplay();
        this.showToast('تم تحديث الملف الشخصي', 'success');

        if (document.getElementById('my-ads-page').classList.contains('active')) {
            this.loadMyAds();
        } else {
            this.loadAds();
        }
    }

    // تغيير كلمة المرور (وهمي)
    changePassword() {
        const newPass = prompt('أدخل كلمة المرور الجديدة (6 أحرف على الأقل):');
        if (newPass && newPass.length >= 6) {
            this.showToast('تم تغيير كلمة المرور', 'success');
        } else if (newPass) {
            this.showToast('كلمة المرور قصيرة جداً', 'error');
        }
    }

    // حذف الحساب
    deleteAccount() {
        if (!confirm('هل أنت متأكد؟ سيتم حذف جميع إعلاناتك.')) return;

        this.ads = this.ads.filter(ad => ad.userId !== this.currentUser.username);
        this.saveAds();

        this.currentUser = { username: 'زائر', phone: '', email: '', wilaya: '', createdAt: new Date().toISOString() };
        localStorage.removeItem('mydaniAlgeriaUser');

        this.updateUserDisplay();
        this.showPage('home');
        this.showToast('تم حذف الحساب', 'success');
    }

    // تحديث قائمة الولايات في الفلتر
    updateWilayaFilter() {
        const select = document.getElementById('filter-city');
        if (!select) return;

        const wilayas = [...new Set(this.ads.map(ad => ad.wilaya))].sort();
        const currentVal = select.value;

        select.innerHTML = '<option value="all">جميع الولايات</option>';
        wilayas.forEach(w => {
            const opt = document.createElement('option');
            opt.value = w;
            opt.textContent = w;
            select.appendChild(opt);
        });

        if (wilayas.includes(currentVal)) select.value = currentVal;
    }

    // حفظ الإعلانات
    saveAds() {
        localStorage.setItem('mydaniAlgeriaAds', JSON.stringify(this.ads));
    }

    // تنسيق التاريخ
    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ar-DZ', { year: 'numeric', month: 'long', day: 'numeric' });
        } catch {
            return dateString;
        }
    }

    // إظهار رسالة toast
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // إغلاق جميع المودالات
    closeModal() {
        document.getElementById('ad-detail-modal').style.display = 'none';
        document.getElementById('contact-modal').style.display = 'none';
        this.currentAd = null;
    }
}

// تهيئة التطبيق عند تحميل الصفحة
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MydaniAlgeriaApp();
    window.app = app; // للوصول من وحدات التحكم أو onclick
});
