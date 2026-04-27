(() => {
  'use strict';

  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const successState = document.getElementById('successState');
  const resetBtn = document.getElementById('resetBtn');
  const messageField = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  const charCountWrap = charCount.parentElement;
  const MAX_CHARS = 500;

  // Validation rules
  const rules = {
    firstName: { required: true, msg: 'First name is required.' },
    lastName:  { required: true, msg: 'Last name is required.' },
    email:     { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Enter a valid email address.' },
    phone:     { required: false },
    subject:   { required: true, msg: 'Please select a subject.' },
    message:   { required: true, minLen: 10, msg: 'Message must be at least 10 characters.' },
    terms:     { required: true, msg: 'You must accept the terms.' }
  };

  // --- Character counter ---
  messageField.addEventListener('input', () => {
    const len = messageField.value.length;
    charCount.textContent = len;
    charCountWrap.classList.toggle('over-limit', len > MAX_CHARS);
  });

  // --- Real-time clear errors on input ---
  form.querySelectorAll('input, select, textarea').forEach(el => {
    const ev = el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      const group = document.getElementById('group-' + el.name);
      if (group) group.classList.remove('has-error');
    });
  });

  // --- Validate a single field ---
  function validate(name) {
    const rule = rules[name];
    if (!rule) return true;

    const el = form.elements[name];
    const group = document.getElementById('group-' + name);
    const errEl = document.getElementById('error-' + name);
    let value = el.type === 'checkbox' ? el.checked : el.value.trim();

    let valid = true;

    if (rule.required && !value) valid = false;
    if (valid && rule.pattern && !rule.pattern.test(value)) valid = false;
    if (valid && rule.minLen && value.length < rule.minLen) valid = false;

    if (!valid && group && errEl) {
      group.classList.add('has-error');
      errEl.textContent = rule.msg || 'This field is invalid.';
    }

    return valid;
  }

  // --- Form submit ---
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Clear all errors
    form.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));

    // Validate all
    let allValid = true;
    let firstBad = null;
    for (const name of Object.keys(rules)) {
      if (!validate(name)) {
        allValid = false;
        if (!firstBad) firstBad = form.elements[name];
      }
    }

    // Check char limit
    if (messageField.value.length > MAX_CHARS) {
      const group = document.getElementById('group-message');
      const errEl = document.getElementById('error-message');
      group.classList.add('has-error');
      errEl.textContent = `Message exceeds ${MAX_CHARS} character limit.`;
      allValid = false;
      if (!firstBad) firstBad = messageField;
    }

    if (!allValid) {
      if (firstBad) firstBad.focus();
      // Shake the button
      submitBtn.style.animation = 'none';
      submitBtn.offsetHeight; // reflow
      submitBtn.style.animation = 'shake 0.4s ease';
      return;
    }

    // Simulate submission
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(r => setTimeout(r, 1500));

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Show success
    form.style.display = 'none';
    document.querySelector('.form-subtitle').style.display = 'none';
    successState.classList.add('active');
  });

  // --- Reset ---
  resetBtn.addEventListener('click', () => {
    successState.classList.remove('active');
    form.style.display = 'block';
    document.querySelector('.form-subtitle').style.display = 'block';
    form.reset();
    charCount.textContent = '0';
    charCountWrap.classList.remove('over-limit');
  });

  // --- Shake keyframes (inject) ---
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
})();
