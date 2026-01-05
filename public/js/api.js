async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const contentType = res.headers.get('content-type') || '';
  let data = null;

  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const err = new Error((data && data.Error && data.Error.Message) || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

function pickRedirect(err) {
  // Server may put redirect in JSON or in Extra
  const d = err?.data;
  return d?.redirect || d?.Extra?.redirect || d?.meta?.redirect || null;
}

window.API = { fetchJson, pickRedirect };
