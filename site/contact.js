// Submit the contact form in place. Without JavaScript the form still posts natively to Formspree.
const form = document.querySelector('form.contact');
const status = document.getElementById('contact-status');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.className = 'status';
  status.textContent = 'Sending…';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    form.reset();
    status.className = 'status ok';
    status.textContent = 'Thanks — your message was sent.';
  } catch {
    // Keep what the visitor typed so they can retry.
    status.className = 'status err';
    status.textContent = 'Sorry, sending failed. Please try again.';
  } finally {
    button.disabled = false;
  }
});
