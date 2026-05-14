/*********************************************************
 * INVENTORY MANAGEMENT SYSTEM - IMPROVED VERSION
 *********************************************************/

/* =========================
   CONFIG
========================= */

const STORAGE_KEYS = {
    inventory: 'kInvV4',
    sales: 'kSalesV4',
    purchases: 'kPurchV4',
    adminPin: 'kAdminPinV4'
};

// Default PIN (first run only)
const DEFAULT_ADMIN_PIN = "1234";

/* =========================
   PRODUCTS
========================= */

const defaultItems = [

    { id: 1, name: "Kasturi 10 MRP", totalBundles: 0, bagSize: 25 },
    { id: 2, name: "Kasturi 5 MRP", totalBundles: 0, bagSize: 50 },

    { id: 3, name: "Kasturi 1kg", totalBundles: 0, bagSize: 20 },
    { id: 4, name: "Kasturi 400gm", totalBundles: 0, bagSize: 20 },

    { id: 5, name: "Ganga Jamuna 1kg", totalBundles: 0, bagSize: 20 },
    { id: 6, name: "Ganga Jamuna 400gm", totalBundles: 0, bagSize: 20 },

    { id: 7, name: "Matar", totalBundles: 0, bagSize: 30 },
    { id: 8, name: "Moong", totalBundles: 0, bagSize: 30 },
    { id: 9, name: "Chanadal", totalBundles: 0, bagSize: 30 }

];

/* =========================
   LOAD DATA
========================= */

let inventory =
    JSON.parse(localStorage.getItem(STORAGE_KEYS.inventory))
    || defaultItems;

let salesLog =
    JSON.parse(localStorage.getItem(STORAGE_KEYS.sales))
    || [];

let purchaseLog =
    JSON.parse(localStorage.getItem(STORAGE_KEYS.purchases))
    || [];

// Create PIN if not exists
if (!localStorage.getItem(STORAGE_KEYS.adminPin)) {

    localStorage.setItem(
        STORAGE_KEYS.adminPin,
        DEFAULT_ADMIN_PIN
    );
}

/* =========================
   DOM ELEMENTS
========================= */

const elements = {

    productSelect:
        document.getElementById('productSelect'),

    qtyInput:
        document.getElementById('qtyInput'),

    unitSelect:
        document.getElementById('unitSelect'),

    inventoryBody:
        document.getElementById('inventoryBody'),

    salesLogBody:
        document.getElementById('salesLogBody'),

    purchaseLogBody:
        document.getElementById('purchaseLogBody'),

    searchBox:
        document.getElementById('searchBox')
};

/* =========================
   INIT APP
========================= */

function init() {

    populateProducts();

    renderAll();

    // Live search
    if (elements.searchBox) {

        elements.searchBox.addEventListener(
            'input',
            renderAll
        );
    }
}

/* =========================
   POPULATE PRODUCT DROPDOWN
========================= */

function populateProducts() {

    elements.productSelect.innerHTML = inventory.map(item =>

        `<option value="${item.id}">
            ${item.name}
        </option>`

    ).join('');
}

/* =========================
   DATE FORMAT
========================= */

function getFormattedDate() {

    return new Date().toLocaleString('en-IN', {

        day: '2-digit',
        month: 'short',
        year: 'numeric',

        hour: '2-digit',
        minute: '2-digit'
    });
}

/* =========================
   HANDLE PURCHASE / SALE
========================= */

function handleTransaction(type) {

    const id = Number(
        elements.productSelect.value
    );

    const inputQty = Number(
        elements.qtyInput.value
    );

    const unit = elements.unitSelect.value;

    const item = inventory.find(i => i.id === id);

    /* VALIDATION */

    if (isNaN(inputQty) || inputQty <= 0) {

        return alert(
            "Please enter valid quantity"
        );
    }

    if (!item) {

        return alert(
            "Product not found"
        );
    }

    /* CONVERT TO BUNDLES */

    const qtyInBundles =

        unit === 'bag'

        ? inputQty * item.bagSize

        : inputQty;

    const displayQty =

        `${inputQty} ${
            unit === 'bag'
            ? 'Bag(s)'
            : 'Bundle(s)'
        }`;

    const timestamp = getFormattedDate();

    /* PURCHASE */

    if (type === 'purchase') {

        item.totalBundles += qtyInBundles;

        purchaseLog.unshift({

            date: timestamp,
            name: item.name,
            qty: displayQty
        });
    }

    /* SALE */

    else {

        if (item.totalBundles < qtyInBundles) {

            return alert(

                `Not enough stock!\n\n` +

                `Available:\n` +

                `${item.totalBundles} Bundle(s)`
            );
        }

        item.totalBundles -= qtyInBundles;

        salesLog.unshift({

            date: timestamp,
            name: item.name,
            qty: displayQty
        });
    }

    saveAndRefresh();

    // Clear input
    elements.qtyInput.value = '';
}

/* =========================
   RENDER EVERYTHING
========================= */

function renderAll() {

    renderInventory();

    renderSalesLog();

    renderPurchaseLog();
}

/* =========================
   RENDER INVENTORY
========================= */

function renderInventory() {

    const searchText =

        elements.searchBox

        ? elements.searchBox.value.toLowerCase()

        : '';

    const filteredInventory = inventory.filter(item =>

        item.name
            .toLowerCase()
            .includes(searchText)
    );

    elements.inventoryBody.innerHTML =

        filteredInventory.map(item => {

            const bagSize = item.bagSize || 1;

            const bags = Math.floor(
                item.totalBundles / bagSize
            );

            const looseBundles =
                item.totalBundles % bagSize;

            return `

                <tr>

                    <td>${item.name}</td>

                    <td>
                        <span class="stock-num">
                            ${bags}
                        </span>
                    </td>

                    <td>
                        <span class="stock-num">
                            ${looseBundles}
                        </span>
                    </td>

                    <td>
                        <span class="stock-num">
                            ${item.totalBundles}
                        </span>
                    </td>

                </tr>
            `;

        }).join('');
}

/* =========================
   RENDER SALES LOG
========================= */

function renderSalesLog() {

    elements.salesLogBody.innerHTML =

        salesLog.map(log => `

            <tr>

                <td>
                    <small>${log.date}</small>
                </td>

                <td>${log.name}</td>

                <td style="color:red;">
                    -${log.qty}
                </td>

            </tr>

        `).join('');
}

/* =========================
   RENDER PURCHASE LOG
========================= */

function renderPurchaseLog() {

    elements.purchaseLogBody.innerHTML =

        purchaseLog.map(log => `

            <tr>

                <td>
                    <small>${log.date}</small>
                </td>

                <td>${log.name}</td>

                <td style="color:green;">
                    +${log.qty}
                </td>

            </tr>

        `).join('');
}

/* =========================
   SHOW TABS
========================= */

function showTab(tab) {

    document.getElementById('salesTab').style.display =

        tab === 'sales'
        ? 'block'
        : 'none';

    document.getElementById('purchaseTab').style.display =

        tab === 'purchases'
        ? 'block'
        : 'none';
}

/* =========================
   SAVE DATA
========================= */

function saveAndRefresh() {

    localStorage.setItem(

        STORAGE_KEYS.inventory,

        JSON.stringify(inventory)
    );

    localStorage.setItem(

        STORAGE_KEYS.sales,

        JSON.stringify(salesLog)
    );

    localStorage.setItem(

        STORAGE_KEYS.purchases,

        JSON.stringify(purchaseLog)
    );

    renderAll();
}

/* =========================
   CLEAR LOGS
========================= */

function clearLogs() {

    const pin = prompt(
        "Enter Admin PIN:"
    );

    const savedPin = localStorage.getItem(
        STORAGE_KEYS.adminPin
    );

    if (pin !== savedPin) {

        return alert("Wrong PIN");
    }

    if (!confirm(
        "Delete ALL sales & purchase history?"
    )) {

        return;
    }

    salesLog = [];

    purchaseLog = [];

    saveAndRefresh();

    alert("Logs cleared successfully");
}

/* =========================
   CHANGE PIN
========================= */

function changePin() {

    const currentPin = prompt(
        "Enter Current PIN:"
    );

    const savedPin = localStorage.getItem(
        STORAGE_KEYS.adminPin
    );

    if (currentPin !== savedPin) {

        return alert("Wrong Current PIN");
    }

    const newPin = prompt(
        "Enter New PIN:"
    );

    if (!newPin || newPin.length < 4) {

        return alert(
            "PIN must be at least 4 characters"
        );
    }

    localStorage.setItem(
        STORAGE_KEYS.adminPin,
        newPin
    );

    alert("PIN changed successfully");
}

/* =========================
   EXPORT BACKUP
========================= */

function exportData() {

    const data = {

        inventory,
        salesLog,
        purchaseLog,

        exportDate: getFormattedDate()
    };

    const blob = new Blob(

        [JSON.stringify(data, null, 2)],

        { type: 'application/json' }
    );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement('a');

    a.href = url;

    a.download =
        `inventory-backup-${Date.now()}.json`;

    a.click();

    URL.revokeObjectURL(url);
}

/* =========================
   IMPORT BACKUP
========================= */

function importData(event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {

        try {

            const data = JSON.parse(
                e.target.result
            );

            if (
                !data.inventory ||
                !data.salesLog ||
                !data.purchaseLog
            ) {

                throw new Error(
                    "Invalid backup file"
                );
            }

            inventory = data.inventory;

            salesLog = data.salesLog;

            purchaseLog = data.purchaseLog;

            saveAndRefresh();

            populateProducts();

            alert(
                "Backup imported successfully"
            );

        } catch (err) {

            alert(
                "Invalid backup file"
            );
        }
    };

    reader.readAsText(file);
}

/* =========================
   RESET EVERYTHING
========================= */

function resetAllData() {

    const pin = prompt(
        "Enter Admin PIN:"
    );

    const savedPin = localStorage.getItem(
        STORAGE_KEYS.adminPin
    );

    if (pin !== savedPin) {

        return alert("Wrong PIN");
    }

    if (!confirm(
        "WARNING!\n\nDelete ALL inventory & history?"
    )) {

        return;
    }

    inventory = JSON.parse(
        JSON.stringify(defaultItems)
    );

    salesLog = [];

    purchaseLog = [];

    saveAndRefresh();

    populateProducts();

    alert("System reset completed");
}

/* =========================
   START APP
========================= */

init();
