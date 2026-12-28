// العناصر الأساسية
const typeBtns = document.querySelectorAll('.type-btn');
const itemNameInput = document.getElementById('itemName');
const priceInput = document.getElementById('price');
const priceLabel = document.getElementById('priceLabel');
const currencySelect = document.getElementById('currency');
const hourlyWageInput = document.getElementById('hourlyWage');
const assetSelect = document.getElementById('asset');
const yearsInput = document.getElementById('years');
const yearsValue = document.getElementById('yearsValue');

// عناصر النتائج
const resItemName = document.getElementById('resItemName');
const resYears = document.getElementById('resYears');
const futureValueEl = document.getElementById('futureValue');
const profitTextEl = document.getElementById('profitText');
const hoursCostEl = document.getElementById('hoursCost');
const daysCostEl = document.getElementById('daysCost');
const totalPaidEl = document.getElementById('totalPaid');
const assetLabelEl = document.getElementById('assetLabel');
const copyShareBtn = document.getElementById('copyShareBtn');
const copyMsg = document.getElementById('copyMsg');

let purchaseType = 'once'; // 'once' أو 'sub'
let growthChart = null;

// تنسيق الأرقام
function formatNum(num) {
    return Math.round(num).toLocaleString('en-US');
}

// التبديل بين شراء مرة واحدة واشتراك شهري
typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        typeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        purchaseType = btn.dataset.type;

        if (purchaseType === 'once') {
            priceLabel.textContent = 'سعر المنتج';
        } else {
            priceLabel.textContent = 'قيمة الاشتراك الشهري';
        }
        calculate();
    });
});

// الدالة الرئيسية للحساب وتحديث الواجهة
function calculate() {
    const itemName = itemNameInput.value.trim() || 'هذا المنتج';
    const price = parseFloat(priceInput.value) || 0;
    const currency = currencySelect.value;
    const hourlyWage = parseFloat(hourlyWageInput.value) || 1;
    const annualRate = parseFloat(assetSelect.value);
    const assetName = assetSelect.options[assetSelect.selectedIndex].dataset.name;
    const years = parseInt(yearsInput.value);

    yearsValue.textContent = years;
    resItemName.textContent = itemName;
    resYears.textContent = years;
    assetLabelEl.textContent = `مقارنةً بـ ${assetName}`;

    // حساب القيم سنويًا للرسم البياني
    const labels = ['البداية'];
    const investedData = [];
    const paidData = [];

    let totalPaid = 0;
    let futureValue = 0;

    if (purchaseType === 'once') {
        totalPaid = price;
        investedData.push(price);
        paidData.push(price);

        for (let y = 1; y <= years; y++) {
            labels.push(`سنة ${y}`);
            const val = price * Math.pow(1 + annualRate, y);
            investedData.push(Math.round(val));
            paidData.push(price);
        }
        futureValue = price * Math.pow(1 + annualRate, years);
    } else {
        // اشتراك شهري مستثمر بفائدة مركبة شهرية
        const monthlyRate = annualRate / 12;
        investedData.push(0);
        paidData.push(0);

        for (let y = 1; y <= years; y++) {
            labels.push(`سنة ${y}`);
            const months = y * 12;
            const paidSoFar = price * months;
            const val = price * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
            investedData.push(Math.round(val));
            paidData.push(paidSoFar);
        }
        totalPaid = price * years * 12;
        futureValue = investedData[investedData.length - 1];
    }

    const profit = futureValue - totalPaid;
    const hoursCost = totalPaid / hourlyWage;
    const workDays = hoursCost / 8;

    // عرض الأرقام في الصفحة
    futureValueEl.textContent = `${formatNum(futureValue)} ${currency}`;
    profitTextEl.textContent = `أرباح استثمارية صافية: +${formatNum(profit)} ${currency}`;
    totalPaidEl.textContent = `${formatNum(totalPaid)} ${currency}`;
    hoursCostEl.textContent = `${formatNum(hoursCost)} ساعة عمل`;
    daysCostEl.textContent = `أي حوالي ${workDays.toFixed(1)} يوم عمل (8 ساعات/يوم)`;

    // تحديث الرسم البياني
    updateChart(labels, investedData, paidData, currency);
}

// رسم وتحديث Chart.js
function updateChart(labels, investedData, paidData, currency) {
    const ctx = document.getElementById('growthChart').getContext('2d');

    if (growthChart) {
        growthChart.destroy();
    }

    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: `القيمة لو استُثمر (${currency})`,
                    data: investedData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.35
                },
                {
                    label: `المدفوع من جيبك (${currency})`,
                    data: paidData,
                    borderColor: '#f43f5e',
                    borderDash: [6, 6],
                    borderWidth: 2,
                    fill: false,
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#f8fafc',
                        font: { family: 'Tajawal', size: 12 }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                y: {
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                }
            }
        }
    });
}

// الاستماع لأي تغيير في المدخلات
[itemNameInput, priceInput, currencySelect, hourlyWageInput, assetSelect, yearsInput].forEach(el => {
    el.addEventListener('input', calculate);
});

// تفعيل البطاقات الجاهزة (أمثلة سريعة)
document.querySelectorAll('.example-card').forEach(card => {
    card.addEventListener('click', () => {
        itemNameInput.value = card.dataset.name;
        priceInput.value = card.dataset.price;
        hourlyWageInput.value = card.dataset.wage;
        yearsInput.value = card.dataset.years;

        // تفعيل نوع الشراء
        purchaseType = card.dataset.type;
        typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === purchaseType);
        });
        priceLabel.textContent = purchaseType === 'once' ? 'سعر المنتج' : 'قيمة الاشتراك الشهري';

        calculate();
        document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
    });
});

// زر نسخ النتيجة للمشاركة (Viral Share)
copyShareBtn.addEventListener('click', () => {
    const item = itemNameInput.value.trim() || 'المنتج';
    const years = yearsInput.value;
    const futureVal = futureValueEl.textContent;
    const hours = hoursCostEl.textContent;

    const shareText = `صدمة مالية 🤯!\nاكتشفت أن شراء "${item}" يكلفني ${hours} من عمري، ولو استثمرت ثمنه لمدة ${years} سنوات سيصبح ${futureVal}!\nجرّب تحسب مشترياتك أنت كمان 👇`;

    navigator.clipboard.writeText(shareText).then(() => {
        copyMsg.style.display = 'block';
        setTimeout(() => {
            copyMsg.style.display = 'none';
        }, 3000);
    });
});

// تشغيل الحساب أول مرة عند فتح الصفحة
calculate();