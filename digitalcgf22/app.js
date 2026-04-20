/* =========================================================
   DIGITAL CGF — MAIN JAVASCRIPT
   Features: Nav scroll, animations, eligibility, tracking,
   application flow, camera, admin, toast notifications
   ========================================================= */

(function () {
  'use strict';

  /* ── NAVBAR SCROLL ── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  /* ── HAMBURGER MENU ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.classList.toggle('open');
    });
  }

  /* ── SCROLL ANIMATIONS ── */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  /* ── TOAST NOTIFICATIONS ── */
  window.showToast = function (msg, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  /* ── ELIGIBILITY CALCULATOR ── */
  const eligForm = document.getElementById('eligForm');
  if (eligForm) {
    eligForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const dob = this.querySelector('[name="dob"]').value;
      const empType = this.querySelector('[name="empType"]').value;
      const salary = parseFloat(this.querySelector('[name="salary"]').value);
      const resultEl = document.getElementById('eligResult');
      if (!dob || !empType || !salary) {
        showToast('Please fill all fields', 'warning'); return;
      }
      const age = Math.floor((Date.now() - new Date(dob)) / 3.156e10);
      if (age < 21 || age > 58) {
        resultEl.innerHTML = `<div class="elig-result"><span class="badge badge-error">Not Eligible</span><p style="margin-top:12px;color:var(--text-muted)">Age must be between 21 and 58 years.</p></div>`;
        resultEl.style.display = 'block'; return;
      }
      const multiplierMap = { salaried: 24, self_employed: 18, freelancer: 15, business: 20 };
      const mult = multiplierMap[empType] || 18;
      const min = Math.round((salary * mult * 0.7) / 1000) * 1000;
      const max = Math.round((salary * mult) / 1000) * 1000;
      resultEl.innerHTML = `
        <div class="elig-result">
          <div class="badge badge-success" style="margin-bottom:8px">✓ Pre-Qualified</div>
          <div style="font-size:13px;color:var(--text-muted);margin-bottom:6px;">Estimated Facilitation Range</div>
          <div class="elig-range">₹${(min/100000).toFixed(1)}L – ₹${(max/100000).toFixed(1)}L</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:8px;">Based on ${age} yrs, ₹${salary.toLocaleString()}/mo, ${empType.replace('_',' ')}</div>
          <a href="borrower.html" class="btn btn-primary btn-sm" style="margin-top:18px;display:inline-flex;">Apply Now →</a>
        </div>`;
      resultEl.style.display = 'block';
    });
  }

  /* ── APPLICATION TRACKING ── */
  const trackForm = document.getElementById('trackForm');
  if (trackForm) {
    const mockApps = {
      'CGF-2024-001': { name: 'Rajesh Kumar', status: 'Approved', amount: '₹5,00,000', lender: 'IDFC FIRST Bank', date: '15 Apr 2024', step: 3 },
      'CGF-2024-002': { name: 'Priya Sharma', status: 'Under Review', amount: '₹3,50,000', lender: 'Aditya Birla Finance', date: '18 Apr 2024', step: 2 },
      'CGF-2024-003': { name: 'Amit Patel', status: 'Pending', amount: '₹2,00,000', lender: 'SMFG India Credit', date: '19 Apr 2024', step: 1 },
    };
    trackForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const ref = this.querySelector('[name="refNum"]').value.trim().toUpperCase();
      const resultEl = document.getElementById('trackResult');
      const app = mockApps[ref];
      if (!app) {
        resultEl.innerHTML = `<div class="track-result"><div class="badge badge-error">Not Found</div><p style="margin-top:12px;color:var(--text-muted);font-size:14px;">No application found for "${ref}". Please check the reference number.</p></div>`;
        resultEl.style.display = 'block'; return;
      }
      const statusBadge = { 'Approved': 'badge-success', 'Under Review': 'badge-pending', 'Pending': 'badge-pending' };
      const timelineHTML = ['Application Submitted','Documents Verified','Lender Coordination','Decision Issued'].map((t,i) => `
        <div class="timeline-item">
          <div class="timeline-dot ${i < app.step ? 'active' : ''}">${i < app.step ? '✓' : (i+1)}</div>
          <div class="timeline-text"><div class="title" style="color:${i < app.step ? 'var(--text-primary)' : 'var(--text-muted)'}">${t}</div><div class="time">${i < app.step ? 'Completed' : 'Pending'}</div></div>
        </div>`).join('');
      resultEl.innerHTML = `
        <div class="track-result">
          <div class="track-row"><span class="track-label">Applicant</span><span class="track-value">${app.name}</span></div>
          <div class="track-row"><span class="track-label">Reference</span><span class="track-value" style="font-family:monospace">${ref}</span></div>
          <div class="track-row"><span class="track-label">Loan Amount</span><span class="track-value text-gold">${app.amount}</span></div>
          <div class="track-row"><span class="track-label">Partner Lender</span><span class="track-value">${app.lender}</span></div>
          <div class="track-row"><span class="track-label">Applied On</span><span class="track-value">${app.date}</span></div>
          <div class="track-row"><span class="track-label">Status</span><span class="badge ${statusBadge[app.status]}">${app.status}</span></div>
          <div class="track-timeline" style="margin-top:24px">${timelineHTML}</div>
        </div>`;
      resultEl.style.display = 'block';
    });
  }

  /* ── BORROWER PORTAL ── */
  let currentStep = 1;
  let applicationData = {};
  const totalSteps = 3;

  function updatePortalSteps() {
    for (let i = 1; i <= totalSteps; i++) {
      const panel = document.getElementById(`step${i}`);
      const sideItem = document.querySelector(`[data-step="${i}"]`);
      if (panel) panel.classList.toggle('active', i === currentStep);
      if (sideItem) {
        sideItem.classList.toggle('active', i === currentStep);
        sideItem.classList.toggle('completed', i < currentStep);
      }
    }
  }

  // Step 1 submit
  const step1Form = document.getElementById('step1Form');
  if (step1Form) {
    step1Form.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(this));
      if (Object.values(data).some(v => !v)) { showToast('Please fill all fields', 'warning'); return; }
      applicationData = { ...applicationData, ...data };
      const age = Math.floor((Date.now() - new Date(data.dob)) / 3.156e10);
      if (age < 21 || age > 58) { showToast('Age must be 21–58 years', 'error'); return; }
      // Compute eligibility
      const mult = { salaried: 24, self_employed: 18, freelancer: 15, business: 20 }[data.empType] || 18;
      const sal = parseFloat(data.salary);
      applicationData.minOffer = Math.round(sal * mult * 0.7 / 1000) * 1000;
      applicationData.maxOffer = Math.round(sal * mult / 1000) * 1000;
      // Update step 2 display
      const s2Box = document.getElementById('step2EligBox');
      if (s2Box) {
        s2Box.innerHTML = `<div class="elig-range">₹${(applicationData.minOffer/100000).toFixed(1)}L – ₹${(applicationData.maxOffer/100000).toFixed(1)}L</div><div style="font-size:13px;color:var(--text-muted);margin-top:6px">Based on your profile — ${age} yrs, ₹${sal.toLocaleString()}/mo, ${data.empType}</div>`;
      }
      currentStep = 2; updatePortalSteps();
      showToast('Personal details saved!', 'success');
    });
  }

  window.goToStep = function(n) {
    if (n < currentStep) { currentStep = n; updatePortalSteps(); }
  };
  window.nextStep = function() {
    if (currentStep < totalSteps) { currentStep++; updatePortalSteps(); }
  };
  window.prevStep = function() {
    if (currentStep > 1) { currentStep--; updatePortalSteps(); }
  };

  // Step 3 submit
  const step3Form = document.getElementById('step3Form');
  if (step3Form) {
    step3Form.addEventListener('submit', function (e) {
      e.preventDefault();
      const bankData = Object.fromEntries(new FormData(this));
      if (Object.values(bankData).some(v => !v)) { showToast('Please fill all bank details', 'warning'); return; }
      if (!document.getElementById('mandateCheck')?.checked) { showToast('Please provide consent to proceed', 'warning'); return; }
      if (!applicationData.selfieCapt) { showToast('Please capture a live selfie', 'warning'); return; }
      applicationData = { ...applicationData, ...bankData };
      // Generate reference
      const ref = 'CGF-' + Date.now().toString().slice(-6);
      applicationData.refNum = ref;
      document.getElementById('refDisplay').textContent = ref;
      document.getElementById('refSidebar').textContent = ref;
      document.getElementById('appStatus').textContent = 'Submitted';
      document.getElementById('successOverlay').style.display = 'flex';
      showToast('Application submitted successfully!', 'success');
    });
  }

  /* ── CAMERA / SELFIE ── */
  let stream = null;
  const startCamBtn = document.getElementById('startCam');
  const captureSelfieBtn = document.getElementById('captureSelfie');
  const cameraBox = document.getElementById('cameraBox');
  const cameraVideo = document.getElementById('cameraVideo');
  const cameraCanvas = document.getElementById('cameraCanvas');

  if (startCamBtn) {
    startCamBtn.addEventListener('click', async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        cameraVideo.srcObject = stream;
        await cameraVideo.play();
        cameraBox.classList.add('active');
        cameraBox.classList.remove('captured');
        startCamBtn.style.display = 'none';
        captureSelfieBtn.style.display = 'inline-flex';
        document.querySelector('.camera-icon').style.display = 'none';
        document.querySelector('.camera-hint').style.display = 'none';
      } catch {
        showToast('Camera access denied. Please allow camera permissions.', 'error');
      }
    });
  }

  if (captureSelfieBtn) {
    captureSelfieBtn.addEventListener('click', () => {
      cameraCanvas.width = cameraVideo.videoWidth;
      cameraCanvas.height = cameraVideo.videoHeight;
      cameraCanvas.getContext('2d').drawImage(cameraVideo, 0, 0);
      cameraBox.classList.remove('active');
      cameraBox.classList.add('captured');
      if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
      captureSelfieBtn.textContent = '🔄 Retake Selfie';
      applicationData.selfieCapt = true;
      showToast('Selfie captured successfully!', 'success');
    });
  }

  /* ── ADMIN PANEL ── */
  const adminLoginForm = document.getElementById('adminLoginForm');
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const pass = this.querySelector('[name="adminPass"]').value;
      // Demo password: admin@cgf2024
      if (pass === 'admin@cgf2024') {
        document.getElementById('adminLogin').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        showToast('Welcome, Admin!', 'success');
      } else {
        showToast('Invalid credentials', 'error');
      }
    });
  }

  // Admin search
  const adminSearch = document.getElementById('adminSearch');
  if (adminSearch) {
    adminSearch.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      document.querySelectorAll('.app-row').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  // Status update
  document.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', function () {
      const row = this.closest('tr');
      showToast(`Status updated to "${this.value}"`, 'success');
    });
  });

  /* ── CONTACT FORM ── */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = '✓ Message Sent';
        btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
        showToast('Your message has been sent! We\'ll reply within 24 hours.', 'success');
        this.reset();
        setTimeout(() => { btn.textContent = 'Send Message'; btn.style.background = ''; btn.disabled = false; }, 3000);
      }, 1500);
    });
  }

  /* ── SMOOTH SCROLL for CTA anchors ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

  /* ── ACTIVE NAV LINK ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) link.classList.add('active');
  });

  /* ── INIT ── */
  updatePortalSteps();

})();
