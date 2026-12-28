/**
 * @fileoverview DAV X Adobe Express for Education Portal Logic
 * Handles Welcome YouTube popup (shown on every load/reload), Student/Educator role switching,
 * prompt copy buttons, per-activity link submission, lightbox zoom, walkthrough modals,
 * voice animation preview, QR code display, and instant high-res Certificate generation.
 */

const DAV_CONFIG = {
    youtubeChannelUrl: 'https://www.youtube.com/@createjoyhappiness',
    adobeExpressLoginUrl: 'https://new.express.adobe.com/',
    adobeExpressEducatorSignupUrl: 'https://new.express.adobe.com/a/education',
    cpdPortalUrl: 'https://aeskills.github.io/CPD/',
    androidAppUrl: 'https://play.google.com/store/apps/details?id=com.adobe.spark.post',
    iosAppUrl: 'https://apps.apple.com/app/adobe-express-graphic-design/id1051937863',
    // Optional: Paste a deployed Google Apps Script Web App URL here to sync submissions to Google Sheets
    googleScriptUrl: ''
};

const davState = {
    role: 'student',
    submittedLinks: {
        1: '',
        2: '',
        3: ''
    },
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

/**
 * Validates whether a string is a valid HTTP(S) URL.
 */
function isValidUrl(str) {
    try {
        const parsed = new URL(str.trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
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
    const stepsEl = document.getElementById('dav-guide-steps');
    const cta = document.getElementById('dav-guide-cta');
    if (!modal || !stepsEl) return;

    if (mode === 'educator') {
        if (badge) badge.textContent = '👩‍🏫 TEACHER TUTORIAL';
        if (title) title.textContent = 'How to Sign Up for Adobe Express for Education';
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
    } else {
        if (badge) badge.textContent = '🎓 FOR STUDENTS';
        if (title) title.textContent = 'How to Login to Adobe Express';
        stepsEl.innerHTML = `
            <li>Collect your official Adobe Express Student ID and password from your DAV school teacher.</li>
            <li>Open <strong>Adobe Express</strong> using the button below and click <strong>Sign In</strong>.</li>
            <li>Choose <strong>Continue with School / Company Account</strong>, enter your credentials, and start creating!</li>
        `;
        if (cta) {
            cta.href = DAV_CONFIG.adobeExpressLoginUrl;
            cta.textContent = 'Go to Adobe Express Login ↗';
        }
    }

    modal.classList.remove('hidden');
}

function closeGuideModal() {
    const modal = document.getElementById('dav-guide-modal');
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
            if (!value || !isValidUrl(value)) {
                status.textContent = 'Please paste a valid link starting with https:// (e.g., https://new.express.adobe.com/...).';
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
 * Draws a crisp DAV Participation Certificate onto #dav-cert-canvas.
 */
function renderCertificateCanvas(student) {
    const canvas = document.getElementById('dav-cert-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Warm ivory background
    ctx.fillStyle = '#fdfbf6';
    ctx.fillRect(0, 0, W, H);

    // Subtle diagonal watermark accents
    ctx.fillStyle = 'rgba(30, 58, 138, 0.035)';
    ctx.beginPath();
    ctx.arc(140, 140, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.055)';
    ctx.beginPath();
    ctx.arc(W - 140, H - 140, 240, 0, Math.PI * 2);
    ctx.fill();

    // Outer Sapphire & Inner Saffron Gold borders
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 18;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    // Top Header Banner Pill
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 260, 95, 520, 52, 26);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAV  X  ADOBE EXPRESS FOR EDUCATION', W / 2, 129);

    // Main Certificate Title
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 58px "Outfit", sans-serif';
    ctx.fillText('Certificate of Participation', W / 2, 232);

    // Decorative gold divider
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, 262);
    ctx.lineTo(W / 2 + 180, 262);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('This certificate is proudly presented to', W / 2, 330);

    // Student Name
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '800 62px "Outfit", sans-serif';
    ctx.fillText(student.name, W / 2, 420);

    // Name underline
    ctx.strokeStyle = 'rgba(30, 58, 138, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 320, 444);
    ctx.lineTo(W / 2 + 320, 444);
    ctx.stroke();

    // School & Grade line
    const gradeText = student.section ? `${student.grade} (Section ${student.section})` : student.grade;
    ctx.fillStyle = '#334155';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${gradeText}  •  ${student.school}`, W / 2, 498);

    // Achievement body text
    ctx.fillStyle = '#475569';
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('for successfully completing all three creative digital storytelling challenges:', W / 2, 575);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('1. Generate an Image   •   2. Make a Comic Strip   •   3. Animate a Character', W / 2, 618);

    // Bottom Seal & Date / Signature
    const issuedDate = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    // Gold Seal
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(W / 2, 775, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "Outfit", sans-serif';
    ctx.fillText('DAV', W / 2, 770);
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VERIFIED', W / 2, 793);

    // Left Date
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(issuedDate, 290, 815);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(165, 830);
    ctx.lineTo(415, 830);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Date Issued', 290, 862);

    // Right Program Sign-off
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DAV X Adobe Express', W - 290, 815);
    ctx.beginPath();
    ctx.moveTo(W - 415, 830);
    ctx.lineTo(W - 165, 830);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Program Team', W - 290, 862);
}

/**
 * Validates student details and all 3 activity links, then generates the certificate.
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
                if (!val || !isValidUrl(val)) {
                    if (feedback) feedback.textContent = `Please enter and submit a valid Adobe Express link for Activity ${num}.`;
                    input?.focus();
                    return;
                }
                davState.submittedLinks[num] = val;
                if (status) {
                    status.textContent = `✓ Activity ${num} link saved!`;
                    status.className = 'dav-link-status is-ok';
                }
            }

            const payload = {
                name,
                school,
                grade,
                section,
                link1: davState.submittedLinks['1'],
                link2: davState.submittedLinks['2'],
                link3: davState.submittedLinks['3'],
                submittedAt: new Date().toISOString()
            };

            try {
                localStorage.setItem('dav_latest_submission', JSON.stringify(payload));
            } catch (e) {}

            // Optional Google Apps Script submission when configured
            if (DAV_CONFIG.googleScriptUrl) {
                const qs = new URLSearchParams({
                    action: 'submitDavWork',
                    name: payload.name,
                    school: payload.school,
                    grade: payload.grade,
                    section: payload.section,
                    link1: payload.link1,
                    link2: payload.link2,
                    link3: payload.link3
                }).toString();
                fetch(`${DAV_CONFIG.googleScriptUrl}?${qs}`, { mode: 'no-cors' }).catch(() => {});
            }

            renderCertificateCanvas(payload);
            if (certModal) certModal.classList.remove('hidden');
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
            const name = (document.getElementById('student-name')?.value || 'Student').trim().replace(/\s+/g, '_');
            if (!canvas) return;
            const a = document.createElement('a');
            a.download = `DAV_Adobe_Express_Certificate_${name}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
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
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Welcome YouTube popup: appears on first load and on every reload
    const ytModal = document.getElementById('yt-welcome-modal');
    const ytCloseX = document.getElementById('yt-modal-close-x');
    const ytContinue = document.getElementById('yt-modal-continue-btn');
    const closeYtModal = () => ytModal?.classList.add('hidden');

    if (ytModal) {
        ytModal.classList.remove('hidden');
        ytModal.addEventListener('click', (e) => {
            if (e.target === ytModal) closeYtModal();
        });
    }
    if (ytCloseX) ytCloseX.addEventListener('click', closeYtModal);
    if (ytContinue) ytContinue.addEventListener('click', closeYtModal);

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
