(function () {
  var form = document.getElementById('cpForm');
  if (!form) return;

  var fields = ['message', 'name', 'email'];

  // Prefill the message from ?message=... (e.g. links from the Jielong pricing page).
  var prefill = new URLSearchParams(window.location.search).get('message');
  if (prefill) form.querySelector('[name="message"]').value = prefill.slice(0, 500);
  var btn = document.getElementById('cpSubmit');
  var serverError = document.getElementById('cpServerError');

  function showError(el, msg) {
    el.classList.add('cp-invalid');
    var span = document.createElement('span');
    span.className = 'cp-error-msg';
    span.textContent = msg;
    el.parentNode.appendChild(span);
  }

  function clearError(el) {
    el.classList.remove('cp-invalid');
    var existing = el.parentNode.querySelector('.cp-error-msg');
    if (existing) existing.remove();
  }

  function validate() {
    var valid = true;
    var firstInvalid = null;
    fields.forEach(function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      clearError(el);
      var val = el.value.trim();
      var msg = '';
      if (!val) {
        msg = 'This field is required.';
      } else if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = 'Please enter a valid email address.';
      }
      if (msg) {
        showError(el, msg);
        if (!firstInvalid) firstInvalid = el;
        valid = false;
      }
    });
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus();
    }
    return valid;
  }

  function setLoading(loading) {
    btn.disabled = loading;
    btn.textContent = loading ? 'Sending…' : 'Send message';
  }

  fields.forEach(function (name) {
    var el = form.querySelector('[name="' + name + '"]');
    el.addEventListener('input', function () { clearError(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    serverError.style.display = 'none';
    if (!validate()) return;

    setLoading(true);
    var action = form.getAttribute('action');
    if (action.indexOf('YOUR_FORM_ID') !== -1) {
      form.style.display = 'none';
      document.getElementById('cpSuccess').style.display = 'block';
      return;
    }
    fetch(action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (res.ok) {
        form.style.display = 'none';
        document.getElementById('cpSuccess').style.display = 'block';
      } else {
        setLoading(false);
        serverError.style.display = 'block';
      }
    }).catch(function () {
      setLoading(false);
      serverError.style.display = 'block';
    });
  });
})();
