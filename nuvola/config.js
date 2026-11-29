// Chiave pubblica (publishable): può stare nel sito. I permessi li decide il database.
window.NUVOLA = Object.freeze({
  url: 'https://qjrqoznrpkawhlttfmyk.supabase.co',
  key: 'sb_publishable_RlgDFVGmN4eXvu3JuiwkcQ_OuozWlpA',
  // Ogni attività: il codice va nel link (?a=codice)
  attivita: {
    'barriere': {
      domanda: 'Volete produrre un nuovo vaccino antinfluenzale in Italia. Che cosa vi impedisce di entrare nel mercato?',
      consiglio: 'Scrivi una barriera all’entrata in una o due parole. Puoi mandarne più di una.'
    }
  }
});
window.nuvolaCall = async function (fn, body) {
  const c = window.NUVOLA;
  let r;
  try {
    r = await fetch(c.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: c.key },
      body: JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(15000)
    });
  } catch (e) { throw Error('Connessione non disponibile: riprova.'); }
  let data = null; try { data = await r.json(); } catch (e) {}
  if (!r.ok) throw Error(data && typeof data.message === 'string' ? data.message : 'Invio non riuscito: riprova.');
  return data;
};
window.nuvolaAttivita = function () {
  const a = (new URLSearchParams(location.search).get('a') || 'barriere').toLowerCase();
  return /^[a-z0-9-]{1,40}$/.test(a) ? a : 'barriere';
};
