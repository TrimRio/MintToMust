//import { uploadCollection } from './fileUpload.js';
import { drawAreaChart } from './compareCollections.js';
// etc.

// window.showTab = function(tabId) {
//     document.querySelectorAll('.tab-content').forEach(div => {
//         div.style.display = div.id === tabId ? 'block' : 'none';
//     });
//
//     // Lazy-load chart if needed
//     if (tabId === 'tab1') uploadCollection('#tab1');
//     if (tabId === 'tab2') drawAreaChart('#tab2');

window.showTab = function(tabId) {
    document.querySelectorAll('.tab-content').forEach(div => {
        div.style.display = div.id === tabId ? 'block' : 'none';
    });

    if (tabId === 'tab1') {
        uploadCollection('#tab1');
    } else if (tabId === 'tab2') {
        setTimeout(() => drawAreaChart('#tab2'), 50); // delay to let browser render the tab
    }
}