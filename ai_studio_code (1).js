document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const inputs = {
        price: document.getElementById('product-price'),
        downPayment: document.getElementById('down-payment'),
        duration: document.getElementById('duration'),
        interest: document.getElementById('interest'),
        fees: document.getElementById('admin-fees')
    };

    const btns = {
        calculate: document.getElementById('calculate-btn'),
        reset: document.getElementById('reset-btn'),
        theme: document.getElementById('theme-toggle'),
        copy: document.getElementById('copy-btn'),
        share: document.getElementById('share-btn'),
        export: document.getElementById('export-btn')
    };

    const resultsSection = document.getElementById('results-section');
    const toast = document.getElementById('toast');

    // Load saved data
    loadLocalStorage();

    // Theme Toggle
    btns.theme.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', targetTheme);
        btns.theme.innerHTML = targetTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', targetTheme);
    });

    // Load Theme
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        btns.theme.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Calculation Logic
    btns.calculate.addEventListener('click', calculateInstallment);

    function calculateInstallment() {
        const price = parseFloat(inputs.price.value) || 0;
        const downPayment = parseFloat(inputs.downPayment.value) || 0;
        const months = parseInt(inputs.duration.value) || 0;
        const annualInterest = parseFloat(inputs.interest.value) || 0;
        const adminFees = parseFloat(inputs.fees.value) || 0;

        // Validation
        if (price <= 0 || months <= 0) {
            showToast('يرجى إدخال سعر المنتج ومدة التقسيط بشكل صحيح');
            return;
        }
        if (downPayment >= price) {
            showToast('المقدم يجب أن يكون أقل من سعر المنتج');
            return;
        }

        const principal = price - downPayment;
        let monthlyPayment = 0;
        let totalInterest = 0;

        if (annualInterest > 0) {
            // Amortization Formula: M = P [ i(1 + i)^n ] / [ (1 + i)^n – 1 ]
            const monthlyInterestRate = (annualInterest / 100) / 12;
            monthlyPayment = principal * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, months)) / (Math.pow(1 + monthlyInterestRate, months) - 1);
            totalInterest = (monthlyPayment * months) - principal;
        } else {
            monthlyPayment = principal / months;
            totalInterest = 0;
        }

        const finalTotal = price + totalInterest + adminFees;

        // Display Results
        updateUI({
            price,
            downPayment,
            remaining: principal,
            totalInterest,
            adminFees,
            finalTotal,
            monthlyPayment
        });

        // Save to LocalStorage
        saveLocalStorage();
        
        // Show with animation
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    function updateUI(data) {
        const fmt = (num) => new Intl.NumberFormat('ar-EG').format(Math.round(num)) + ' جنيه';
        
        document.getElementById('res-total-price').textContent = fmt(data.price);
        document.getElementById('res-down-payment').textContent = fmt(data.downPayment);
        document.getElementById('res-remaining').textContent = fmt(data.remaining);
        document.getElementById('res-total-interest').textContent = fmt(data.totalInterest);
        document.getElementById('res-fees').textContent = fmt(data.adminFees);
        document.getElementById('res-final-total').textContent = fmt(data.finalTotal);
        document.getElementById('res-monthly').textContent = fmt(data.monthlyPayment);
    }

    // Reset
    btns.reset.addEventListener('click', () => {
        Object.values(inputs).forEach(input => input.value = '');
        resultsSection.classList.add('hidden');
        localStorage.removeItem('lastCalc');
    });

    // Copy Result
    btns.copy.addEventListener('click', () => {
        const text = `حساب التقسيط من تطبيق حاسبة التقسيط الذكية:
السعر: ${document.getElementById('res-total-price').textContent}
المقدم: ${document.getElementById('res-down-payment').textContent}
القسط الشهري: ${document.getElementById('res-monthly').textContent}
لمدة: ${inputs.duration.value} شهر`;
        
        navigator.clipboard.writeText(text);
        showToast('تم نسخ تفاصيل القسط!');
    });

    // Share Result
    btns.share.addEventListener('click', async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'حاسبة التقسيط',
                    text: `قسطي الشهري هو ${document.getElementById('res-monthly').textContent} لمدة ${inputs.duration.value} شهر.`,
                    url: window.location.href
                });
            } catch (err) {}
        } else {
            showToast('المشاركة غير مدعومة في متصفحك');
        }
    });

    // Export as Image
    btns.export.addEventListener('click', () => {
        const area = document.getElementById('capture-area');
        html2canvas(area, { backgroundColor: getComputedStyle(document.body).getPropertyValue('--card-bg') })
            .then(canvas => {
                const link = document.createElement('a');
                link.download = 'installment-result.png';
                link.href = canvas.toDataURL();
                link.click();
            });
    });

    function showToast(msg) {
        toast.textContent = msg;
        toast.style.display = 'block';
        setTimeout(() => toast.style.display = 'none', 3000);
    }

    function saveLocalStorage() {
        const data = {};
        for (let key in inputs) data[key] = inputs[key].value;
        localStorage.setItem('lastCalc', JSON.stringify(data));
    }

    function loadLocalStorage() {
        const saved = localStorage.getItem('lastCalc');
        if (saved) {
            const data = JSON.parse(saved);
            for (let key in data) if(inputs[key]) inputs[key].value = data[key];
        }
    }
});