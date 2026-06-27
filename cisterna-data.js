/**
 * cisterna-data.js — تحميل البيانات من Firebase لجميع صفحات سيسترنا
 * يجلب: السياسات، روابط التواصل الاجتماعي، روابط متاجر التطبيقات، معلومات الاتصال
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, doc, getDoc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyDlK024Zv2eoZjYrx0XujtJMNxUkEk2bWU",
    authDomain: "cisterna-22630.firebaseapp.com",
    projectId: "cisterna-22630",
    storageBucket: "cisterna-22630.firebasestorage.app",
    messagingSenderId: "850141445924",
    appId: "1:850141445924:web:9299405fe3e8bea53ebdb1",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ══ جلب إعدادات التطبيق من Firestore ══
// يبحث في مجموعة "app_settings" ويجمع كل الوثائق في كائن { key: value }
async function loadAppSettings() {
    try {
        const docRef = doc(db, "settings", "app_settings");
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) return null;

        return docSnap.data();
    } catch (e) {
        console.warn("cisterna-data: فشل تحميل الإعدادات", e);
        return null;
    }
}

// ══ تحديث روابط التواصل الاجتماعي ══
function applySocialLinks(s) {
    const map = {
        facebook:  s.facebook_url,
        instagram: s.instagram_url,
        tiktok:    s.tiktok_url,
        twitter:   s.twitter_url,
        whatsapp:  s.whatsapp_support,
        youtube:   s.youtube_url,
    };
    Object.entries(map).forEach(([cls, url]) => {
        if (!url || url === 'EMPTY') return;
        document.querySelectorAll(`.social-icon.${cls}`).forEach(el => {
            el.href = url;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
        });
    });
}

// ══ تحديث روابط متاجر التطبيقات ══
function applyStoreLinks(s) {
    const heroPlayBtns   = document.querySelectorAll('.store-btn[data-store="play"]');
    const heroAppBtns    = document.querySelectorAll('.store-btn[data-store="app"]');
    const footerPlayBtns = document.querySelectorAll('.footer-store-btn[data-store="play"]');
    const footerAppBtns  = document.querySelectorAll('.footer-store-btn[data-store="app"]');

    if (s.customer_playstore_url && s.customer_playstore_url !== 'EMPTY') {
        heroPlayBtns.forEach(el => { el.href = s.customer_playstore_url; el.target = '_blank'; });
        footerPlayBtns.forEach(el => { el.href = s.customer_playstore_url; el.target = '_blank'; });
    }
    if (s.customer_appstore_url && s.customer_appstore_url !== 'EMPTY') {
        heroAppBtns.forEach(el => { el.href = s.customer_appstore_url; el.target = '_blank'; });
        footerAppBtns.forEach(el => { el.href = s.customer_appstore_url; el.target = '_blank'; });
    }

    // تطبيق السائق
    const driverPlayBtns = document.querySelectorAll('.store-btn[data-store="driver-play"]');
    const driverAppBtns  = document.querySelectorAll('.store-btn[data-store="driver-app"]');
    if (s.driver_playstore_url && s.driver_playstore_url !== 'EMPTY') {
        driverPlayBtns.forEach(el => { el.href = s.driver_playstore_url; el.target = '_blank'; });
    }
    if (s.driver_appstore_url && s.driver_appstore_url !== 'EMPTY') {
        driverAppBtns.forEach(el => { el.href = s.driver_appstore_url; el.target = '_blank'; });
    }
}

// ══ تحديث واتساب الدعم ══
function applyWhatsapp(s) {
    const num = s.admin_whatsapp || s.whatsapp_support;
    if (!num || num === 'EMPTY') return;
    const waUrl = `https://wa.me/${num.replace(/\D/g, '')}`;
    document.querySelectorAll('[data-cisterna="whatsapp"]').forEach(el => {
        el.href = waUrl;
        el.target = '_blank';
    });
    document.querySelectorAll('[data-cisterna="whatsapp-num"]').forEach(el => {
        el.textContent = '+' + num.replace(/\D/g, '');
    });
}

// ══ تحديث معلومات التواصل المباشر ══
function applyContactInfo(s) {
    const phoneEl = document.getElementById('contact-phone');
    if (phoneEl && s.support_phone && s.support_phone !== 'EMPTY') {
        const num = s.support_phone.replace(/\D/g, '');
        phoneEl.innerHTML = `<a href="tel:+${num}" style="color:inherit;text-decoration:none;">+${num}</a>`;
    }

    const emailEl = document.getElementById('contact-email');
    if (emailEl && s.support_email && s.support_email !== 'EMPTY') {
        emailEl.innerHTML = `<a href="mailto:${s.support_email}" style="color:inherit;text-decoration:none;">${s.support_email}</a>`;
    }

    const waEl = document.getElementById('contact-whatsapp');
    if (waEl && s.whatsapp_direct && s.whatsapp_direct !== 'EMPTY') {
        const num = s.whatsapp_direct.replace(/\D/g, '');
        waEl.innerHTML = `<a href="https://wa.me/${num}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;">+${num}</a>`;
    }
}

// ══ عرض محتوى السياسة أو الشروط ══
// تجلب الإعدادات مباشرة وتطبّق المحتوى بمجرد الاستدعاء
async function renderPolicyContent(contentKey, containerId) {
    const s = await loadAppSettings();
    if (s) applyPolicyPage(s, contentKey, containerId);
}

// ══ تحديث صفحة السياسة/الشروط ══
function applyPolicyPage(s, contentKey, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const raw = s[contentKey];
    if (!raw || raw.trim() === '') return;

    const html = raw
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2><span class="legal-num">●</span> $1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*?<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');

    container.innerHTML = `<div class="legal-block"><p>${html}</p></div>`;
}

// ══ التنفيذ عند تحميل الصفحة ══
document.addEventListener('DOMContentLoaded', async () => {
    const s = await loadAppSettings();
    if (!s) return;

    applySocialLinks(s);
    applyStoreLinks(s);
    applyWhatsapp(s);
    applyContactInfo(s);

    // السياسة تُحمَّل عبر renderPolicyContent مباشرة
});

export { db, loadAppSettings, applySocialLinks, applyStoreLinks, applyWhatsapp, applyContactInfo, renderPolicyContent };