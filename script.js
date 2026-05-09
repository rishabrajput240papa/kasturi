const defaultItems = [
    { id: 1, name: "Kasturi 10 MRP", quantity: 0 },
    { id: 2, name: "Kasturi 5 MRP", quantity: 0 },
    { id: 3, name: "Kasturi 1kg", quantity: 0 },
    { id: 4, name: "Kasturi 400gm", quantity: 0 },
    { id: 5, name: "Ganga Jamuna 1kg", quantity: 0 },
    { id: 6, name: "Ganga Jamuna 400gm", quantity: 0 },
    { id: 7, name: "Matar", quantity: 0 },
    { id: 8, name: "Moong", quantity: 0 },
    { id: 9, name: "Chanadal", quantity: 0 }
];

// Set your Admin PIN here
const ADMIN_PIN = "1234"; 

let inventory = JSON.parse(localStorage.getItem('kInventory')) || defaultItems;
let salesHistory = JSON.parse(localStorage.getItem('kSales')) || [];

function init() {
    const select = document.getElementById('productSelect');
    // Clears and re-populates dropdown with your specific list
    select.innerHTML = inventory.map(item => `<option value="${item.id}">${item.name}</option>`).join('');
    renderAll();
}

function handleTransaction(type) {
    const id = parseInt(document.getElementById('productSelect').value);
    const qty = parseInt(document.getElementById('bulkQty').value);
    const item = inventory.find(i => i.id === id);

    if (!qty || qty <= 0) return alert("Please enter a valid quantity");

    if (type === 'add') {
        item.quantity += qty;
    } else {
        if (item.quantity < qty) return alert("Stock too low to sell that amount!");
        item.quantity -= qty;
        
        // Adds to history with Date and Time
        salesHistory.unshift({
            date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            name: item.name,
            qty: qty
        });
    }
    
    saveData();
    document.getElementById('bulkQty').value = '';
    renderAll();
}

function saveData() {
    localStorage.setItem('kInventory', JSON.stringify(inventory));
    localStorage.setItem('kSales', JSON.stringify(salesHistory));
}

function renderAll() {
    document.getElementById('inventoryBody').innerHTML = inventory.map(i => 
        `<tr><td>${i.name}</td><td><b>${i.quantity}</b></td></tr>`).join('');
    
    document.getElementById('salesLogBody').innerHTML = salesHistory.map(s => 
        `<tr><td><small>${s.date}</small></td><td>${s.name}</td><td>-${s.qty}</td></tr>`).join('');
}

// SECURITY: Only you can delete if you know the PIN
function clearHistory() {
    const pin = prompt("Enter Admin PIN to delete history:");
    if (pin === ADMIN_PIN) {
        if(confirm("Are you sure? This cannot be undone.")) {
            salesHistory = [];
            localStorage.setItem('kSales', JSON.stringify([]));
            renderAll();
        }
    } else {
        alert("Incorrect PIN. Access Denied.");
    }
}

init();