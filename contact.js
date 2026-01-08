// contact.js
// Handles contact form submission. Behavior:
// - If the form `action` attribute is a non-empty URL, submit via fetch POST
//   sending form fields as JSON (also supports form-encoded if preferred).
// - If action is empty or the network request fails, fall back to opening the
//   user's email client with a mailto: link containing the message.
// - Shows success/error messages in #form-status and disables the submit button
//   while sending.

(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');

  function setStatus(msg, isError) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.style.color = isError ? 'crimson' : 'green';
  }

  function disable(bool) {
    if (submitBtn) submitBtn.disabled = !!bool;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    setStatus('Sending...', false);
    disable(true);

    const formData = new FormData(form);
    const name = formData.get('name') || '';
    const email = formData.get('email') || '';
    const message = formData.get('message') || '';

    const action = (form.getAttribute('action') || '').trim();

    // Basic client-side validation
    if (!name || !email || !message) {
      setStatus('Please fill in all fields.', true);
      disable(false);
      return;
    }

    // If no action configured, do mailto fallback
    if (!action) {
      const subject = encodeURIComponent('Portfolio contact from ' + name);
      const body = encodeURIComponent(`Name: ${name}%0AEmail: ${email}%0A%0A${message}`);
      const mailto = `mailto:${encodeURIComponent('rakeshthulla2005@example.com')}?subject=${subject}&body=${body}`;
      // open mailto in a new window/tab
      window.location.href = mailto;
      setStatus('Opened your email client. Please send the message to complete.', false);
      disable(false);
      return;
    }

    // If action is provided, try to POST JSON (many services accept form-encoded too).
    try {
      const res = await fetch(action, {
        method: form.method || 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      });

      if (res.ok) {
        setStatus('Message sent successfully — thank you!', false);
        form.reset();
      } else {
        // Try to parse error
        let text = '';
        try { text = await res.text(); } catch (err) { text = res.statusText; }
        setStatus('Failed to send message: ' + (text || res.statusText), true);
      }
    } catch (err) {
      setStatus('Network error — opening your email client as fallback.', true);
      // fallback to mailto
      const subject = encodeURIComponent('Portfolio contact from ' + name);
      const body = encodeURIComponent(`Name: ${name}%0AEmail: ${email}%0A%0A${message}`);
      const mailto = `mailto:${encodeURIComponent('rakeshthulla2005@example.com')}?subject=${subject}&body=${body}`;
      window.location.href = mailto;
    } finally {
      disable(false);
    }
  });
})();
