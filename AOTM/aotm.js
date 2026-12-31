/**
 * @fileoverview Standalone Activity of the Month (/AOTM) archive & live showcase page.
 * Displays the current live monthly activity (with a blinking red indicator) and all
 * previously featured monthly activities with upload dates, removal dates, thumbnails, and links.
 */

const AOTM_HISTORY = [
    {
        id: 'future-me-vision-board',
        number: 8,
        isCurrent: true,
        thumbnail: '../future_me_vision_board_bg.jpg?v=1',
        thumbnailPosition: 'center center',
        uploadedDate: '31 Dec 2026',
        uploadedDateHi: '31 दिसंबर 2026',
        removedDate: 'Present',
        removedDateHi: 'वर्तमान (सक्रिय)',
        titleEn: 'Future Me Vision Board: Dream It, Plan It, Create It!',
        titleHi: 'Future Me Vision Board: Dream It, Plan It, Create It! (English Only)',
        descEn: "As we step into the New Year, let's take a moment to imagine the person we aspire to become and the dreams and goals we wish to achieve. Reflect on what inspires and motivates you, explore your aspirations, and bring your vision for the future to life by creating a personalised vision board using Adobe Express.",
        descHi: "As we step into the New Year, let's take a moment to imagine the person we aspire to become and the dreams and goals we wish to achieve. Reflect on what inspires and motivates you, explore your aspirations, and bring your vision for the future to life by creating a personalised vision board using Adobe Express.",
        templates: [
            {
                labelEn: 'Activity Template (English)',
                labelHi: 'Activity Template (English)',
                url: 'https://new.express.adobe.com/new?instructions=view%3Aexpress%2Fhow-to%2Fin-app%2Ffuture-me-vision-board'
            }
        ],
        submitUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScu7n1TAs4qke7E8vrL-iyzpVzewa9ChQkpMB9wpOyv2cpbAQ/viewform',
        tutorials: []
    },
    {
        id: 'one-year-one-word',
        number: 7,
        isCurrent: false,
        thumbnail: '../one_year_one_word_bg.jpg?v=1',
        thumbnailPosition: 'center center',
        uploadedDate: '11 Dec 2026',
        uploadedDateHi: '11 दिसंबर 2026',
        removedDate: '31 Dec 2026',
        removedDateHi: '31 दिसंबर 2026',
        titleEn: 'One Year One Word',
        titleHi: 'एक साल, एक शब्द',
        descEn: 'One Word, One Feeling – My Year in a Word! Choose one word that best describes how you felt this year and use the template to turn it into a creative and meaningful logo using Adobe Express.',
        descHi: 'एक शब्द, एक भावना – एक शब्द में मेरा साल! ऐसा एक शब्द चुनें जो इस वर्ष की आपकी भावनाओं को सबसे बेहतर दर्शाता हो और टेम्पलेट की मदद से Adobe Express पर एक रचनात्मक लोगो बनाएँ।',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:4578130d-2832-5a31-b822-208b7d153abe?category=text&entryPoint=template&taskID=logo'
            }
        ],
        tutorials: []
    },
    {
        id: 'childrens-day',
        number: 6,
        isCurrent: false,
        thumbnail: '../childrens_day_bg.jpg',
        thumbnailPosition: 'center center',
        uploadedDate: '19 Oct 2026',
        uploadedDateHi: '19 अक्टूबर 2026',
        removedDate: '11 Dec 2026',
        removedDateHi: '11 दिसंबर 2026',
        titleEn: "Happy Children's Day! ✨",
        titleHi: 'बाल दिवस की शुभकामनाएँ! ✨',
        descEn: 'Think of a magical childhood memory that still makes you smile, write about what made it special, and transform it into a creative visual with Adobe Express.',
        descHi: 'अपने बचपन की किसी जादुई याद के बारे में सोचिए, लिखिए कि वह पल खास क्यों था और Adobe Express की मदद से उसे एक सुंदर और रचनात्मक चित्र में बदलें।',
        templates: [
            {
                labelEn: 'Template (English)',
                labelHi: 'टेम्पलेट (अंग्रेज़ी)',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:fcf64e48-8456-5141-9d68-55b0d404d468?category=text&entryPoint=template&taskID=poster'
            },
            {
                labelEn: 'Template (Hindi)',
                labelHi: 'टेम्पलेट (हिंदी)',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:3fda717c-85e0-57ed-8cab-bf340edd76d9?category=text&entryPoint=template&taskID=poster'
            }
        ],
        tutorials: [
            { labelEn: 'Tutorial (EN)', labelHi: 'ट्यूटोरियल (EN)', url: 'https://youtu.be/eRA7DjSb5gs' },
            { labelEn: 'Tutorial (HI)', labelHi: 'ट्यूटोरियल (HI)', url: 'https://youtu.be/M1s8vTaJLrY' }
        ]
    },
    {
        id: 'diverse-in-culture',
        number: 5,
        isCurrent: false,
        thumbnail: '../festive_unity_bg.jpg',
        thumbnailPosition: 'center 55%',
        uploadedDate: '08 Oct 2026',
        uploadedDateHi: '08 अक्टूबर 2026',
        removedDate: '19 Oct 2026',
        removedDateHi: '19 अक्टूबर 2026',
        titleEn: 'Diverse in Culture. United in Spirit.',
        titleHi: 'संस्कृति में विविधता, भावना में एकता',
        descEn: 'Festivals remind us that our greatest strength lies in the unity we find in our diversity. Respect every difference, share genuine joy, and celebrate our unity.',
        descHi: 'त्योहार हमें याद दिलाते हैं कि हमारी सबसे बड़ी शक्ति हमारी विविधता में छिपी एकता है। हर अंतर का सम्मान करें, खुशियाँ बाँटें और एकता का जश्न मनाएँ।',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:0da26552-f748-5727-aca2-6840eeadd2ca?category=text&entryPoint=template&taskID=whatsapp-status'
            }
        ],
        tutorials: []
    },
    {
        id: 'gandhi-jayanti',
        number: 4,
        isCurrent: false,
        thumbnail: 'thumbnails/gandhi_jayanti_bg.jpg',
        thumbnailPosition: 'left center',
        uploadedDate: '01 Oct 2026',
        uploadedDateHi: '01 अक्टूबर 2026',
        removedDate: '08 Oct 2026',
        removedDateHi: '08 अक्टूबर 2026',
        titleEn: 'Gandhi Jayanti',
        titleHi: 'गांधी जयंती',
        descEn: "Let Peace Begin With Us! Honour Mahatma Gandhi's message of peace and non-violence: choose kindness, speak with respect, and respond with peace.",
        descHi: 'शांति की शुरुआत हमसे हो! महात्मा गांधी के सत्य और अहिंसा के संदेश को अपनाएँ — दया चुनें, सम्मान से बोलें और शांति से जवाब दें।',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:a10b68e9-5194-50e3-ae9c-78c325399858?category=text&entryPoint=template&taskID=instagram-portrait-post'
            }
        ],
        tutorials: []
    },
    {
        id: 'favourite-sport',
        number: 3,
        isCurrent: false,
        thumbnail: 'thumbnails/sports_activity_bg.jpg',
        thumbnailPosition: 'center center',
        uploadedDate: '17 Sep 2026',
        uploadedDateHi: '17 सितंबर 2026',
        removedDate: '01 Oct 2026',
        removedDateHi: '01 अक्टूबर 2026',
        titleEn: 'My Favourite Sport, My Inspiration!',
        titleHi: 'मेरा पसंदीदा खेल, मेरी प्रेरणा!',
        descEn: 'Ready to Play? Dive into your favourite sports and discover the incredible sportspersons who inspire you using an Adobe Express story template.',
        descHi: 'खेलने के लिए तैयार? अपने पसंदीदा खेल और उन खिलाड़ियों के बारे में रचनात्मक स्टोरी बनाएँ जो आपको प्रेरित करते हैं।',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:87e5a21a-1964-5201-977b-86984fb1c0ce?category=text&entryPoint=template&taskID=instagram-story'
            }
        ],
        tutorials: []
    },
    {
        id: 'teachers-day',
        number: 2,
        isCurrent: false,
        thumbnail: 'thumbnails/teachers_day_bg.jpg',
        thumbnailPosition: 'center center',
        uploadedDate: '02 Sep 2026',
        uploadedDateHi: '02 सितंबर 2026',
        removedDate: '17 Sep 2026',
        removedDateHi: '17 सितंबर 2026',
        titleEn: "Teacher's Day Special",
        titleHi: 'शिक्षक दिवस विशेष',
        descEn: "Celebrate Teacher's Day with Adobe Express! Express your gratitude by making personalized greeting templates, appreciation posters, and videos for your teachers.",
        descHi: 'Adobe Express के साथ शिक्षक दिवस मनाएँ! अपने शिक्षकों के लिए ग्रीटिंग कार्ड, पोस्टर और वीडियो बनाकर आभार व्यक्त करें।',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://express.adobe.com/design/template/urn:aaid:sc:VA6C2:d60097e3-7f0f-5614-a7b7-4a89ae8640af?category=text&entryPoint=template&taskID=instagram-portrait-post'
            }
        ],
        tutorials: [
            { labelEn: 'Tutorial Video', labelHi: 'ट्यूटोरियल वीडियो', url: 'https://youtu.be/EY_YMbJr6Zo' }
        ]
    },
    {
        id: 'independence-day',
        number: 1,
        isCurrent: false,
        thumbnail: '../student_classroom_bg.png',
        thumbnailPosition: 'center center',
        uploadedDate: '20 Jul 2026',
        uploadedDateHi: '20 जुलाई 2026',
        removedDate: '02 Sep 2026',
        removedDateHi: '02 सितंबर 2026',
        titleEn: 'Independence Day Special',
        titleHi: 'स्वतंत्रता दिवस विशेष',
        descEn: "Celebrate India's Independence Day by creating patriotic posters and videos using Adobe Express for Education!",
        descHi: 'Adobe Express for Education का उपयोग करके देशभक्ति पोस्टर और वीडियो बनाकर भारत का स्वतंत्रता दिवस मनाएँ!',
        templates: [
            {
                labelEn: 'Activity Template',
                labelHi: 'गतिविधि टेम्पलेट',
                url: 'https://new.express.adobe.com/design/template/urn:aaid:sc:VA6C2:2313db0a-a09f-5f71-8b5f-d07c4cc6df42?category=text&taskID=digital-activity'
            }
        ],
        tutorials: [
            { labelEn: 'Tutorial (EN)', labelHi: 'ट्यूटोरियल (EN)', url: 'https://www.youtube.com/watch?v=aUQLlw86Mdg' },
            { labelEn: 'Tutorial (HI)', labelHi: 'ट्यूटोरियल (HI)', url: 'https://www.youtube.com/watch?v=vOV5Fm-0Buk' }
        ]
    }
];

let currentLang = 'en';
let currentFilter = 'all';

function getUiCopy(lang) {
    if (lang === 'hi') {
        return {
            pageTitle: 'महीने की गतिविधि (AOTM)',
            pageSubtitle: 'वर्तमान सक्रिय महीने की गतिविधि देखें और अपलोड व हटाए जाने की तिथियों के साथ पिछली सभी Adobe Express मासिक गतिविधियों का संग्रह ब्राउज़ करें।',
            backHome: 'होम पेज पर वापस जाएँ',
            liveCount: '1 वर्तमान गतिविधि',
            totalCount: `${AOTM_HISTORY.length} कुल गतिविधियाँ`,
            filterAll: `सभी (${AOTM_HISTORY.length})`,
            filterCurrent: 'वर्तमान (1)',
            filterArchived: `पिछली (${AOTM_HISTORY.length - 1})`,
            statusCurrent: 'वर्तमान • सक्रिय',
            statusArchived: 'संग्रहीत',
            uploadedLabel: 'अपलोड तिथि',
            removedLabel: 'हटाई गई तिथि',
            presentLabel: 'वर्तमान (अभी सक्रिय)',
            submitLabel: 'लिंक जमा करें',
            footer: '© 2026 AIM - Activity Implementation Plan. सर्वाधिकार सुरक्षित।'
        };
    }
    return {
        pageTitle: 'Activity of the Month',
        pageSubtitle: 'Explore the current live Activity of the Month and browse every previously featured monthly Adobe Express challenge with upload and removal dates.',
        backHome: 'Back to Home',
        liveCount: '1 Present Activity',
        totalCount: `${AOTM_HISTORY.length} Total Activities`,
        filterAll: `All (${AOTM_HISTORY.length})`,
        filterCurrent: 'Current (1)',
        filterArchived: `Previous (${AOTM_HISTORY.length - 1})`,
        statusCurrent: 'CURRENT • PRESENT',
        statusArchived: 'ARCHIVED',
        uploadedLabel: 'Uploaded',
        removedLabel: 'Removed',
        presentLabel: 'Present (Active Now)',
        submitLabel: 'Submit Link',
        footer: '© 2026 AIM - Activity Implementation Plan. All rights reserved.'
    };
}

function renderAotmPage() {
    const isHi = currentLang === 'hi';
    document.documentElement.lang = currentLang;
    const copy = getUiCopy(currentLang);

    const langEnBtn = document.getElementById('lang-toggle-en');
    const langHiBtn = document.getElementById('lang-toggle-hi');
    if (langEnBtn && langHiBtn) {
        langEnBtn.classList.toggle('active-lang', !isHi);
        langHiBtn.classList.toggle('active-lang', isHi);
    }

    const setElText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setElText('aotm-page-title', copy.pageTitle);
    setElText('aotm-page-subtitle', copy.pageSubtitle);
    setElText('aotm-live-count-label', copy.liveCount);
    setElText('aotm-total-count-label', copy.totalCount);
    setElText('filter-all-btn', copy.filterAll);
    setElText('filter-current-text', copy.filterCurrent);
    setElText('filter-archived-btn', copy.filterArchived);
    setElText('aotm-footer-text', copy.footer);

    const grid = document.getElementById('aotm-archive-grid');
    if (!grid) return;

    const filtered = AOTM_HISTORY.filter(item => {
        if (currentFilter === 'current') return item.isCurrent;
        if (currentFilter === 'archived') return !item.isCurrent;
        return true;
    });

    grid.innerHTML = filtered.map(item => {
        const title = isHi ? item.titleHi : item.titleEn;
        const desc = isHi ? item.descHi : item.descEn;
        const uploaded = isHi ? item.uploadedDateHi : item.uploadedDate;
        const removed = isHi ? item.removedDateHi : item.removedDate;

        const statusBadge = item.isCurrent
            ? `<span class="aotm-status-badge is-live"><span class="aotm-red-blink-dot" aria-hidden="true"></span>${copy.statusCurrent}</span>`
            : `<span class="aotm-status-badge is-archived">${copy.statusArchived}</span>`;

        const removedValueHtml = item.isCurrent
            ? `<span class="aotm-present-indicator"><span class="aotm-red-blink-dot" aria-hidden="true"></span>${copy.presentLabel}</span>`
            : `<span class="aotm-date-val">${removed}</span>`;

        const templateBtnsHtml = item.templates.map((tpl, idx) => {
            const label = isHi ? tpl.labelHi : tpl.labelEn;
            const btnClass = idx === 0 ? 'aotm-card-btn is-primary' : 'aotm-card-btn is-secondary';
            return `<a href="${tpl.url}" target="_blank" rel="noopener noreferrer" class="${btnClass}">${label} ↗</a>`;
        }).join('');

        const submitBtnHtml = item.submitUrl
            ? `<a href="${item.submitUrl}" target="_blank" rel="noopener noreferrer" class="aotm-card-btn is-secondary">${copy.submitLabel} ↗</a>`
            : '';

        const tutorialBtnsHtml = (item.tutorials || []).map(tut => {
            const label = isHi ? tut.labelHi : tut.labelEn;
            return `<a href="${tut.url}" target="_blank" rel="noopener noreferrer" class="aotm-card-btn is-tutorial">▶ ${label}</a>`;
        }).join('');

        return `
            <article class="aotm-archive-card ${item.isCurrent ? 'is-current' : ''}">
                <div class="aotm-archive-thumb-wrap">
                    <img src="${item.thumbnail}" alt="${title}" class="aotm-archive-thumb" style="object-position: ${item.thumbnailPosition};" loading="lazy" />
                    ${statusBadge}
                    <span class="aotm-edition-badge">#${item.number}</span>
                </div>
                <div class="aotm-archive-body">
                    <h2 class="aotm-archive-title">${title}</h2>
                    <p class="aotm-archive-desc">${desc}</p>

                    <div class="aotm-dates-box" aria-label="Upload and removal timeline">
                        <div class="aotm-date-row">
                            <span class="aotm-date-label">${copy.uploadedLabel}</span>
                            <span class="aotm-date-val">${uploaded}</span>
                        </div>
                        <div class="aotm-date-divider" aria-hidden="true"></div>
                        <div class="aotm-date-row">
                            <span class="aotm-date-label">${copy.removedLabel}</span>
                            ${removedValueHtml}
                        </div>
                    </div>

                    <div class="aotm-archive-actions">
                        ${templateBtnsHtml}
                        ${submitBtnHtml}
                        ${tutorialBtnsHtml}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    try {
        const savedLang = localStorage.getItem('aim_preferred_lang');
        if (savedLang === 'hi' || savedLang === 'en') {
            currentLang = savedLang;
        }
    } catch (e) {}

    const langEnBtn = document.getElementById('lang-toggle-en');
    const langHiBtn = document.getElementById('lang-toggle-hi');
    if (langEnBtn) {
        langEnBtn.addEventListener('click', () => {
            currentLang = 'en';
            try { localStorage.setItem('aim_preferred_lang', 'en'); } catch (e) {}
            renderAotmPage();
        });
    }
    if (langHiBtn) {
        langHiBtn.addEventListener('click', () => {
            currentLang = 'hi';
            try { localStorage.setItem('aim_preferred_lang', 'hi'); } catch (e) {}
            renderAotmPage();
        });
    }

    document.querySelectorAll('.aotm-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.getAttribute('data-filter') || 'all';
            document.querySelectorAll('.aotm-filter-btn').forEach(b => {
                const isSelected = b === btn;
                b.classList.toggle('active', isSelected);
                b.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            });
            renderAotmPage();
        });
    });

    renderAotmPage();

    try {
        if (typeof gtag === 'function') {
            gtag('event', 'page_view', {
                page_title: 'AIM - Activity of the Month Archive',
                page_location: window.location.href
            });
        }
    } catch (e) {}
});
