/**
 * @fileoverview DAV X Adobe Express for Education Portal Logic
 * Handles Welcome YouTube popup (shown on every load/reload), Student/Educator role switching,
 * prompt copy buttons, per-activity link submission, lightbox zoom, walkthrough modals,
 * voice animation preview, QR code display, and instant high-res Certificate generation.
 */

const DAV_CONFIG = {
    youtubeChannelUrl: 'https://www.youtube.com/@createjoyhappiness',
    studentLoginVideoUrl: 'https://www.youtube.com/watch?v=y7da9oY5HbE',
    studentLoginVideoEmbedUrl: 'https://www.youtube.com/embed/y7da9oY5HbE?autoplay=1&rel=0',
    adobeExpressLoginUrl: 'https://new.express.adobe.com/',
    adobeExpressEducatorSignupUrl: 'https://new.express.adobe.com/a/education',
    cpdPortalUrl: 'https://aeskills.github.io/CPD/',
    cpdCertificatePortalUrl: 'https://aeskills.github.io/CPD/',
    androidAppUrl: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
    iosAppUrl: 'https://apps.apple.com/app/adobe-express-graphic-design/id1051937863',
    // Paste your deployed DAV Google Apps Script Web App URL (ending in /exec) below
    googleScriptUrl: 'https://script.google.com/macros/s/AKfycbxfYQ-mGRb2u6wJIAJoYv63YQHyl-RrNJi_io91DynGlnFosnjxi_68zYKUR-mCLdrv/exec'
};

const davState = {
    role: 'student',
    submittedLinks: {
        1: '',
        2: '',
        3: ''
    },
    activeSubmissionId: '',
    lastCertificateStudentName: '',
    markedDownloadedForCurrent: false,
    isSpeakingDemo: false
};

function trackDavEvent(name, params) {
    try {
        if (typeof gtag === 'function') {
            gtag('event', name, params || {});
        }
    } catch (e) { /* analytics must never block UI */ }
}

/**
 * Switches between Student and Educator views cleanly.
 */
function setPortalRole(role) {
    const target = role === 'educator' ? 'educator' : 'student';
    davState.role = target;

    const studentView = document.getElementById('view-student');
    const educatorView = document.getElementById('view-educator');
    const studentBtn = document.getElementById('role-btn-student');
    const educatorBtn = document.getElementById('role-btn-educator');

    if (studentView) studentView.classList.toggle('hidden', target !== 'student');
    if (educatorView) educatorView.classList.toggle('hidden', target !== 'educator');

    if (studentBtn && educatorBtn) {
        studentBtn.classList.toggle('active', target === 'student');
        educatorBtn.classList.toggle('active', target === 'educator');
        studentBtn.setAttribute('aria-selected', target === 'student' ? 'true' : 'false');
        educatorBtn.setAttribute('aria-selected', target === 'educator' ? 'true' : 'false');
    }

    if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#' + target);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    trackDavEvent('dav_switch_role', { role: target });
}

const ALLOWED_ADOBE_LINK_PREFIXES = [
    'https://express.adobe.com/',
    'https://new.express.adobe.com/',
    'https://go.adobe.com/'
];

const INVALID_ADOBE_LINK_MSG =
    'Invalid link. Only links starting with https://express.adobe.com/..., https://new.express.adobe.com/..., or https://go.adobe.com/... are accepted.';

/**
 * Validates that a pasted activity link uses https:// on express.adobe.com,
 * new.express.adobe.com, or go.adobe.com with a non-empty path.
 */
function isValidAdobeActivityLink(str) {
    const trimmed = (str || '').trim();
    if (!trimmed) return false;
    const lower = trimmed.toLowerCase();
    const hasAllowedPrefix = ALLOWED_ADOBE_LINK_PREFIXES.some(prefix => lower.startsWith(prefix));
    if (!hasAllowedPrefix) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' && Boolean(parsed.pathname && parsed.pathname.length > 1);
    } catch {
        return false;
    }
}

/**
 * Renders scannable QR codes for Google Play and App Store.
 */
function initQrCodes() {
    const androidWrap = document.getElementById('qr-android-container');
    const iosWrap = document.getElementById('qr-ios-container');

    const androidQrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&color=0f172a&data=${encodeURIComponent(DAV_CONFIG.androidAppUrl)}`;
    const iosQrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&color=0f172a&data=${encodeURIComponent(DAV_CONFIG.iosAppUrl)}`;

    if (androidWrap) {
        androidWrap.innerHTML = `<img src="${androidQrSrc}" alt="Android Play Store QR Code for Adobe Express" loading="lazy">`;
    }
    if (iosWrap) {
        iosWrap.innerHTML = `<img src="${iosQrSrc}" alt="iOS App Store QR Code for Adobe Express" loading="lazy">`;
    }

    document.querySelectorAll('.dav-qr-card').forEach(card => {
        card.addEventListener('click', () => {
            const platform = card.getAttribute('data-qr-platform');
            const src = platform === 'ios' ? iosQrSrc : androidQrSrc;
            const caption = platform === 'ios'
                ? 'Scan with your iPhone / iPad camera to download Adobe Express on the App Store'
                : 'Scan with your Android camera to download Adobe Express on Google Play';
            openZoomModal(src, caption);
        });
    });
}

/**
 * Opens image/QR lightbox modal.
 */
function openZoomModal(src, captionText) {
    const modal = document.getElementById('dav-zoom-modal');
    const content = document.getElementById('dav-zoom-content');
    const caption = document.getElementById('dav-zoom-caption');
    if (!modal || !content) return;

    content.innerHTML = `<img src="${src}" alt="${captionText || 'Preview'}">`;
    if (caption) caption.textContent = captionText || '';
    modal.classList.remove('hidden');
}

function closeZoomModal() {
    const modal = document.getElementById('dav-zoom-modal');
    if (modal) modal.classList.add('hidden');
}

/**
 * Opens step-by-step login/signup walkthrough modal.
 */
function openGuideModal(mode) {
    const modal = document.getElementById('dav-guide-modal');
    const badge = document.getElementById('dav-guide-badge');
    const title = document.getElementById('dav-guide-title');
    const videoWrap = document.getElementById('dav-guide-video-wrap');
    const iframe = document.getElementById('dav-guide-iframe');
    const stepsEl = document.getElementById('dav-guide-steps');
    const cta = document.getElementById('dav-guide-cta');
    const videoLink = document.getElementById('dav-guide-video-link');
    if (!modal || !stepsEl) return;

    if (mode === 'educator') {
        if (badge) badge.textContent = '👩‍🏫 TEACHER TUTORIAL';
        if (title) title.textContent = 'How to Sign Up for Adobe Express for Education';
        if (videoWrap) videoWrap.classList.add('hidden');
        if (iframe) iframe.src = '';
        stepsEl.innerHTML = `
            <li>Click <strong>Register Free Educator Account</strong> below to open Adobe Express for Education.</li>
            <li>Sign up using your official DAV school email address.</li>
            <li>Verify your educator profile to unlock free K-12 templates, AI creation tools, and student classrooms.</li>
            <li>Explore the <strong>Teacher Training / CPD</strong> portal to earn your certified educator badge.</li>
        `;
        if (cta) {
            cta.href = DAV_CONFIG.adobeExpressEducatorSignupUrl;
            cta.textContent = 'Register Free Educator Account ↗';
        }
        if (videoLink) {
            videoLink.href = DAV_CONFIG.youtubeChannelUrl;
            videoLink.textContent = '▶ Watch Video Tutorials';
        }
    } else {
        if (badge) badge.textContent = '🎓 FOR STUDENTS';
        if (title) title.textContent = 'How to Login to Adobe Express';
        if (videoWrap && iframe) {
            iframe.src = DAV_CONFIG.studentLoginVideoEmbedUrl;
            videoWrap.classList.remove('hidden');
        }
        stepsEl.innerHTML = `
            <li>Collect your official Adobe Express Student ID and password from your DAV school teacher.</li>
            <li>Open <strong>Adobe Express</strong> using the button below and click <strong>Sign In</strong>.</li>
            <li>Choose <strong>Continue with School / Company Account</strong>, enter your credentials, and start creating!</li>
        `;
        if (cta) {
            cta.href = DAV_CONFIG.adobeExpressLoginUrl;
            cta.textContent = 'Go to Adobe Express Login ↗';
        }
        if (videoLink) {
            videoLink.href = DAV_CONFIG.studentLoginVideoUrl;
            videoLink.textContent = '▶ Watch on YouTube';
        }
    }

    modal.classList.remove('hidden');
}

function closeGuideModal() {
    const modal = document.getElementById('dav-guide-modal');
    const iframe = document.getElementById('dav-guide-iframe');
    if (iframe) iframe.src = '';
    if (modal) modal.classList.add('hidden');
}

/**
 * Handles Copy button clicks on prompt/story/script ideas.
 */
function setupCopyButtons() {
    document.querySelectorAll('.dav-copy-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const text = btn.getAttribute('data-copy') || '';
            try {
                await navigator.clipboard.writeText(text);
            } catch {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
            }
            const original = btn.textContent;
            btn.textContent = '✓ Copied!';
            btn.classList.add('copied');
            setTimeout(() => {
                btn.textContent = original;
                btn.classList.remove('copied');
            }, 1600);
        });
    });
}

/**
 * Handles Activity 1, 2, 3 link submission buttons.
 */
function setupActivitySubmissions() {
    document.querySelectorAll('[data-activity-submit]').forEach(btn => {
        btn.addEventListener('click', () => {
            const num = btn.getAttribute('data-activity-submit');
            const input = document.getElementById(`activity-${num}-link`);
            const status = document.getElementById(`activity-${num}-status`);
            if (!input || !status) return;

            const value = input.value.trim();
            if (!isValidAdobeActivityLink(value)) {
                status.textContent = INVALID_ADOBE_LINK_MSG;
                status.className = 'dav-link-status is-err';
                input.focus();
                return;
            }

            davState.submittedLinks[num] = value;
            status.textContent = `✓ Activity ${num} link saved!`;
            status.className = 'dav-link-status is-ok';
            trackDavEvent('dav_submit_activity_link', { activity: num });
        });
    });
}

/**
 * Interactive speech preview for Activity 3 demo card.
 */
function setupActivity3Preview() {
    const playBtn = document.getElementById('demo-speak-btn');
    const previewWrap = document.getElementById('activity-3-demo-player');
    const icon = document.getElementById('demo-speak-icon');
    const label = document.getElementById('demo-speak-label');
    if (!playBtn || !previewWrap) return;

    const demoLine = 'Namaste friends! Every drop of water counts. Let us protect our rivers together!';
    let fallbackTimer = null;

    function stopSpeaking() {
        davState.isSpeakingDemo = false;
        previewWrap.classList.remove('is-speaking');
        if (icon) icon.textContent = '▶';
        if (label) label.textContent = 'Preview Voice Animation';
        if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = null;
        }
        try {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        } catch (e) {}
    }

    playBtn.addEventListener('click', () => {
        if (davState.isSpeakingDemo) {
            stopSpeaking();
            return;
        }
        davState.isSpeakingDemo = true;
        previewWrap.classList.add('is-speaking');
        if (icon) icon.textContent = '⏹';
        if (label) label.textContent = 'Stop Preview';

        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
                const utter = new SpeechSynthesisUtterance(demoLine);
                utter.rate = 0.96;
                utter.onend = stopSpeaking;
                utter.onerror = stopSpeaking;
                window.speechSynthesis.speak(utter);
                fallbackTimer = setTimeout(stopSpeaking, 8000);
                return;
            } catch (e) {}
        }
        fallbackTimer = setTimeout(stopSpeaking, 4500);
    });
}

/**
 * Draws the official Adobe Express for Education Certificate of Participation
 * onto #dav-cert-canvas using the student's Name, School, and Class.
 */
function renderCertificateCanvas(student) {
    const canvas = document.getElementById('dav-cert-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const topH = 290;
    const botY = 825;

    // Pure white certificate body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // =========================================================================
    // 1. TOP RAINBOW MESH BANNER
    // =========================================================================
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, topH);
    ctx.clip();

    // Base vibrant horizontal rainbow gradient
    const topGrad = ctx.createLinearGradient(0, 0, W, 0);
    topGrad.addColorStop(0, '#ff0098');
    topGrad.addColorStop(0.22, '#ff186b');
    topGrad.addColorStop(0.32, '#ff4d00');
    topGrad.addColorStop(0.50, '#ffbf00');
    topGrad.addColorStop(0.75, '#b2ea00');
    topGrad.addColorStop(1, '#00e600');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, topH);

    // Left magenta curved fold overlay matching official template
    const foldGrad = ctx.createLinearGradient(0, 0, W * 0.34, topH);
    foldGrad.addColorStop(0, 'rgba(255, 0, 148, 0.92)');
    foldGrad.addColorStop(0.75, 'rgba(255, 18, 92, 0.85)');
    foldGrad.addColorStop(1, 'rgba(255, 72, 0, 0)');
    ctx.fillStyle = foldGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.25, 0);
    ctx.bezierCurveTo(W * 0.28, topH * 0.45, W * 0.24, topH * 0.78, W * 0.21, topH);
    ctx.lineTo(0, topH);
    ctx.closePath();
    ctx.fill();

    // Top-left brand label: Adobe Express / for Education
    ctx.fillStyle = '#0d0c1d';
    ctx.textAlign = 'left';
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Adobe Express', 48, 66);
    ctx.fillText('for Education', 48, 100);

    // Center white headline
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '800 46px "Outfit", sans-serif';
    ctx.fillText('Adobe Express for Education', W / 2, 160);
    ctx.font = '900 50px "Outfit", sans-serif';
    ctx.fillText('Creative Activity', W / 2, 222);
    ctx.restore();

    // Top-right delicate white line-art pencil + organic curves
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const px = W * 0.865;
    const tipY = topH * 0.83;

    // Pencil shaft & tip
    ctx.beginPath();
    ctx.moveTo(px - 14, tipY - 56);
    ctx.lineTo(px - 14, tipY - 110);
    ctx.moveTo(px + 14, tipY - 56);
    ctx.lineTo(px + 14, tipY - 110);
    ctx.moveTo(px - 14, tipY - 56);
    ctx.lineTo(px, tipY);
    ctx.lineTo(px + 14, tipY - 56);
    ctx.closePath();
    ctx.stroke();

    // Sketch ground lines under pencil tip
    ctx.beginPath();
    ctx.moveTo(px - 80, tipY + 12);
    ctx.lineTo(px + 80, tipY + 12);
    ctx.moveTo(px - 55, tipY + 24);
    ctx.lineTo(px + 55, tipY + 24);
    ctx.stroke();

    // Flowing swirl curves rising from pencil
    ctx.beginPath();
    ctx.moveTo(px - 14, tipY - 110);
    ctx.bezierCurveTo(px - 40, topH * 0.12, px - 140, topH * 0.45, px - 185, -10);
    ctx.moveTo(px + 14, tipY - 110);
    ctx.bezierCurveTo(px + 30, topH * 0.28, px + 95, topH * 0.55, px + 135, -10);
    ctx.moveTo(px, tipY - 115);
    ctx.bezierCurveTo(px + 45, topH * 0.12, px - 30, topH * 0.15, px + 70, -10);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // =========================================================================
    // 2. CENTER WHITE CERTIFICATE BODY
    // =========================================================================
    ctx.textAlign = 'center';

    // Certificate of Participation
    ctx.fillStyle = '#0d0c22';
    ctx.font = '800 54px "Outfit", sans-serif';
    ctx.fillText('Certificate of Participation', W / 2, 392);

    // This is presented to
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('This is presented to', W / 2, 444);

    // Student Name (Bold Italic Serif, auto-scaled for long names)
    let nameFontSize = 64;
    ctx.font = `italic 700 ${nameFontSize}px "Playfair Display", Georgia, serif`;
    while (ctx.measureText(student.name).width > 940 && nameFontSize > 36) {
        nameFontSize -= 2;
        ctx.font = `italic 700 ${nameFontSize}px "Playfair Display", Georgia, serif`;
    }
    ctx.fillStyle = '#0d0c22';
    ctx.fillText(student.name, W / 2, 534);

    // Horizontal rule under Student Name
    ctx.strokeStyle = '#1e1b2e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 420, 566);
    ctx.lineTo(W / 2 + 420, 566);
    ctx.stroke();

    // School Name, Class (auto-scaled if very long)
    const classText = student.section ? `${student.grade} (${student.section})` : student.grade;
    const schoolClassLine = `${student.school}, ${classText}`;
    let schoolFontSize = 25;
    ctx.font = `500 ${schoolFontSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(schoolClassLine).width > 1100 && schoolFontSize > 18) {
        schoolFontSize -= 1;
        ctx.font = `500 ${schoolFontSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillStyle = '#1e1b2e';
    ctx.fillText(schoolClassLine, W / 2, 616);

    // Official citation paragraph
    ctx.fillStyle = '#0d0c22';
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('for actively participating in the Adobe Express for Education Creative Activity', W / 2, 704);
    ctx.fillText('and demonstrating creativity and innovative use of the platform.', W / 2, 742);

    // =========================================================================
    // 3. BOTTOM GRADIENT BAR & AWARDED DATE
    // =========================================================================
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, botY, W, H - botY);
    ctx.clip();

    const botGrad = ctx.createLinearGradient(0, botY, W, botY);
    botGrad.addColorStop(0, '#62afff');
    botGrad.addColorStop(0.09, '#626bff');
    botGrad.addColorStop(0.28, '#8f00ff');
    botGrad.addColorStop(0.55, '#eb00c8');
    botGrad.addColorStop(0.82, '#ff0088');
    botGrad.addColorStop(1, '#ff0059');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, botY, W, H - botY);

    // Subtle soft blue curved highlight on the far left of the bottom bar
    const botLeftGrad = ctx.createLinearGradient(0, botY, W * 0.14, botY);
    botLeftGrad.addColorStop(0, 'rgba(130, 195, 255, 0.72)');
    botLeftGrad.addColorStop(1, 'rgba(110, 40, 255, 0)');
    ctx.fillStyle = botLeftGrad;
    ctx.beginPath();
    ctx.moveTo(0, botY);
    ctx.lineTo(W * 0.10, botY);
    ctx.quadraticCurveTo(W * 0.08, botY + (H - botY) * 0.55, W * 0.12, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Date awarded text on bottom right
    const issuedDate = new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`The certificate is awarded on: ${issuedDate}`, W - 56, botY + 72);
    ctx.restore();
}

/**
 * Sends data to Google Apps Script via JSONP (with silent no-cors fetch fallback).
 */
function sendToAppsScript(params) {
    if (!DAV_CONFIG.googleScriptUrl || !DAV_CONFIG.googleScriptUrl.trim()) {
        return Promise.resolve(null);
    }
    const baseUrl = DAV_CONFIG.googleScriptUrl.trim();
    const qs = new URLSearchParams(params).toString();

    return new Promise((resolve) => {
        const cbName = 'dav_jsonp_' + Math.round(100000 * Math.random());
        const sep = baseUrl.includes('?') ? '&' : '?';
        const script = document.createElement('script');
        let settled = false;

        const cleanup = () => {
            if (script.parentNode) script.parentNode.removeChild(script);
            delete window[cbName];
        };

        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                cleanup();
                resolve(null);
            }
        }, 8000);

        window[cbName] = (res) => {
            if (!settled) {
                settled = true;
                clearTimeout(timer);
                cleanup();
                resolve(res);
            }
        };

        script.onerror = () => {
            if (!settled) {
                settled = true;
                clearTimeout(timer);
                cleanup();
                fetch(`${baseUrl}${sep}${qs}`, { mode: 'no-cors' }).catch(() => {});
                resolve(null);
            }
        };

        script.src = `${baseUrl}${sep}${qs}&prefix=${cbName}`;
        script.async = true;
        document.head.appendChild(script);
    });
}

/**
 * Resets all student form inputs and activity link states for the next response.
 */
function resetStudentForm() {
    ['student-name', 'student-school', 'student-section', 'activity-1-link', 'activity-2-link', 'activity-3-link'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    const gradeEl = document.getElementById('student-grade');
    if (gradeEl) gradeEl.value = '';

    const consentEl = document.getElementById('student-consent');
    if (consentEl) consentEl.checked = false;

    ['1', '2', '3'].forEach(num => {
        davState.submittedLinks[num] = '';
        const status = document.getElementById(`activity-${num}-status`);
        if (status) {
            status.textContent = '';
            status.className = 'dav-link-status';
        }
    });

    const feedback = document.getElementById('cert-validation-msg');
    if (feedback) feedback.textContent = '';
}

/**
 * Marks the active submission as downloaded ("Yes") in Google Sheets.
 */
function markCertificateDownloaded() {
    if (!davState.activeSubmissionId || davState.markedDownloadedForCurrent) return;
    davState.markedDownloadedForCurrent = true;

    try {
        const saved = JSON.parse(localStorage.getItem('dav_latest_submission') || '{}');
        saved.certificateDownloaded = 'Yes';
        localStorage.setItem('dav_latest_submission', JSON.stringify(saved));
    } catch (e) {}

    sendToAppsScript({
        action: 'markDownloaded',
        submissionId: davState.activeSubmissionId
    });
}

/**
 * Validates student details and all 3 activity links, submits to Google Sheets,
 * generates the certificate, and resets the form for a fresh response.
 */
function setupCertificateFlow() {
    const getCertBtn = document.getElementById('get-certificate-btn');
    const feedback = document.getElementById('cert-validation-msg');
    const certModal = document.getElementById('dav-cert-modal');
    const certClose = document.getElementById('dav-cert-close');
    const downloadBtn = document.getElementById('download-cert-png-btn');
    const printBtn = document.getElementById('print-cert-btn');

    if (getCertBtn) {
        getCertBtn.addEventListener('click', () => {
            if (feedback) feedback.textContent = '';

            const name = (document.getElementById('student-name')?.value || '').trim();
            const school = (document.getElementById('student-school')?.value || '').trim();
            const grade = (document.getElementById('student-grade')?.value || '').trim();
            const section = (document.getElementById('student-section')?.value || '').trim();
            const consent = Boolean(document.getElementById('student-consent')?.checked);

            if (!name || !school || !grade) {
                if (feedback) feedback.textContent = 'Please fill in your Name, School Name, and Grade / Class in Student Details.';
                document.getElementById('student-name')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
            if (!consent) {
                if (feedback) feedback.textContent = 'Please tick the agreement checkbox under Student Details to generate your certificate.';
                document.getElementById('student-consent')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            // Read directly from input boxes if student pasted links without clicking individual Submit
            for (const num of ['1', '2', '3']) {
                const input = document.getElementById(`activity-${num}-link`);
                const status = document.getElementById(`activity-${num}-status`);
                const val = (input?.value || davState.submittedLinks[num] || '').trim();
                if (!isValidAdobeActivityLink(val)) {
                    if (status) {
                        status.textContent = INVALID_ADOBE_LINK_MSG;
                        status.className = 'dav-link-status is-err';
                    }
                    if (feedback) feedback.textContent = `Activity ${num}: ${INVALID_ADOBE_LINK_MSG}`;
                    input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    input?.focus();
                    return;
                }
                davState.submittedLinks[num] = val;
                if (status) {
                    status.textContent = `✓ Activity ${num} link saved!`;
                    status.className = 'dav-link-status is-ok';
                }
            }

            const submissionId = `DAV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
            davState.activeSubmissionId = submissionId;
            davState.lastCertificateStudentName = name;
            davState.markedDownloadedForCurrent = false;

            const payload = {
                submissionId,
                name,
                school,
                grade,
                section,
                consent: 'Yes',
                link1: davState.submittedLinks['1'],
                link2: davState.submittedLinks['2'],
                link3: davState.submittedLinks['3'],
                certificateDownloaded: 'No',
                submittedAt: new Date().toISOString()
            };

            try {
                localStorage.setItem('dav_latest_submission', JSON.stringify(payload));
            } catch (e) {}

            // Submit initial row to Google Apps Script (Certificate Downloaded = "No" until clicked)
            sendToAppsScript({
                action: 'submitDavWork',
                submissionId: payload.submissionId,
                name: payload.name,
                school: payload.school,
                grade: payload.grade,
                section: payload.section,
                consent: payload.consent,
                link1: payload.link1,
                link2: payload.link2,
                link3: payload.link3,
                certificateDownloaded: 'No'
            });

            const renderAfterFonts = () => {
                renderCertificateCanvas(payload);
                if (certModal) certModal.classList.remove('hidden');
            };

            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(renderAfterFonts).catch(renderAfterFonts);
            } else {
                renderAfterFonts();
            }

            // Reset form right away so the portal is ready for a new response
            resetStudentForm();
            trackDavEvent('dav_certificate_generated', { grade });
        });
    }

    if (certClose) {
        certClose.addEventListener('click', () => certModal?.classList.add('hidden'));
    }
    if (certModal) {
        certModal.addEventListener('click', (e) => {
            if (e.target === certModal) certModal.classList.add('hidden');
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const canvas = document.getElementById('dav-cert-canvas');
            const name = (davState.lastCertificateStudentName || 'Student').trim().replace(/\s+/g, '_');
            if (!canvas) return;
            const a = document.createElement('a');
            a.download = `DAV_Adobe_Express_Certificate_${name}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
            markCertificateDownloaded();
        });
    }

    if (printBtn) {
        printBtn.addEventListener('click', () => {
            const canvas = document.getElementById('dav-cert-canvas');
            if (!canvas) return;
            const win = window.open('', '_blank', 'width=1000,height=720');
            if (!win) return;
            win.document.write(`
                <html><head><title>DAV Participation Certificate</title>
                <style>body{margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#fff;}img{max-width:100%;height:auto;}</style>
                </head><body><img src="${canvas.toDataURL('image/png')}" onload="window.print();"></body></html>
            `);
            win.document.close();
            markCertificateDownloaded();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Welcome YouTube popup & Navbar YouTube Tooltip
    const ytModal = document.getElementById('yt-welcome-modal');
    const ytCloseX = document.getElementById('yt-modal-close-x');
    const ytContinue = document.getElementById('yt-modal-continue-btn');
    const ytTooltip = document.getElementById('dav-yt-tooltip');
    const ytTooltipClose = document.getElementById('dav-yt-tooltip-close');
    let ytTooltipTimer = null;

    const hideYtTooltip = () => {
        ytTooltip?.classList.add('hidden');
        if (ytTooltipTimer) {
            clearTimeout(ytTooltipTimer);
            ytTooltipTimer = null;
        }
    };

    const closeYtModal = () => {
        ytModal?.classList.add('hidden');
        if (ytTooltip) {
            ytTooltip.classList.remove('hidden');
            if (ytTooltipTimer) clearTimeout(ytTooltipTimer);
            ytTooltipTimer = setTimeout(hideYtTooltip, 4000);
        }
    };

    if (ytModal) {
        ytModal.classList.remove('hidden');
        ytModal.addEventListener('click', (e) => {
            if (e.target === ytModal) closeYtModal();
        });
    }
    if (ytCloseX) ytCloseX.addEventListener('click', closeYtModal);
    if (ytContinue) ytContinue.addEventListener('click', closeYtModal);
    if (ytTooltipClose) {
        ytTooltipClose.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            hideYtTooltip();
        });
    }

    // Wire Quick CPD Certificate Card URL
    const quickCpdCard = document.getElementById('quick-cpd-cert-card');
    if (quickCpdCard && DAV_CONFIG.cpdCertificatePortalUrl) {
        quickCpdCard.href = DAV_CONFIG.cpdCertificatePortalUrl;
    }

    // 2. Role Switcher (Student / Educator)
    const studentBtn = document.getElementById('role-btn-student');
    const educatorBtn = document.getElementById('role-btn-educator');
    if (studentBtn) studentBtn.addEventListener('click', () => setPortalRole('student'));
    if (educatorBtn) educatorBtn.addEventListener('click', () => setPortalRole('educator'));

    if ((window.location.hash || '').toLowerCase() === '#educator') {
        setPortalRole('educator');
    }

    // 3. Smooth Scroll from Hero CTA
    const scrollBtn = document.getElementById('scroll-to-activities-btn');
    if (scrollBtn) {
        scrollBtn.addEventListener('click', () => {
            document.getElementById('student-activities')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    // 4. Video Walkthrough Modals
    const studentLoginTrigger = document.getElementById('student-login-video-trigger');
    const educatorSignupTrigger = document.getElementById('educator-signup-video-trigger');
    const guideModal = document.getElementById('dav-guide-modal');
    const guideClose = document.getElementById('dav-guide-close');

    if (studentLoginTrigger) {
        studentLoginTrigger.addEventListener('click', () => openGuideModal('student'));
        studentLoginTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openGuideModal('student');
            }
        });
    }
    if (educatorSignupTrigger) {
        educatorSignupTrigger.addEventListener('click', () => openGuideModal('educator'));
        educatorSignupTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openGuideModal('educator');
            }
        });
    }
    if (guideClose) guideClose.addEventListener('click', closeGuideModal);
    if (guideModal) {
        guideModal.addEventListener('click', (e) => {
            if (e.target === guideModal) closeGuideModal();
        });
    }

    // 5. Zoom Lightbox for Activity 1 Collage & Activity 2 Comic Strip
    document.querySelectorAll('.dav-zoomable').forEach(el => {
        el.addEventListener('click', () => {
            const src = el.getAttribute('data-zoom-src');
            const cap = el.getAttribute('data-zoom-caption');
            if (src) openZoomModal(src, cap);
        });
    });
    const zoomClose = document.getElementById('dav-zoom-close');
    const zoomModal = document.getElementById('dav-zoom-modal');
    if (zoomClose) zoomClose.addEventListener('click', closeZoomModal);
    if (zoomModal) {
        zoomModal.addEventListener('click', (e) => {
            if (e.target === zoomModal) closeZoomModal();
        });
    }

    // 6. Initialize interactive sections
    setupCopyButtons();
    setupActivitySubmissions();
    setupActivity3Preview();
    setupCertificateFlow();
    initQrCodes();

    trackDavEvent('page_view', {
        page_title: 'DAV X Adobe Express for Education',
        page_location: window.location.href
    });
});
