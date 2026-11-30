// Chiave pubblica (publishable): può stare nel sito. I permessi li decide il database.
window.NUVOLA = Object.freeze({
  url: 'https://qjrqoznrpkawhlttfmyk.supabase.co',
  key: 'sb_publishable_RlgDFVGmN4eXvu3JuiwkcQ_OuozWlpA',
  // Ogni attività: il codice va nel link (?a=codice)
  attivita: {
    // tipo 'nuvola': parole libere · tipo 'scelta': una risposta tra le opzioni (corretta = indice, mostrata solo alla lavagna)
    'insulina': {
      tipo: 'scelta',
      domanda: 'Quante imprese producono la maggior parte dell’insulina usata nel mondo?',
      opzioni: ['Circa 3', 'Circa 30', 'Più di 300'],
      corretta: 0
    },
    'barriere': {
      tipo: 'nuvola',
      domanda: 'Volete produrre un nuovo vaccino antinfluenzale in Italia. Che cosa vi impedisce di entrare nel mercato?',
      consiglio: 'Scrivi una barriera all’entrata in una o due parole. Puoi mandarne più di una.'
    },
    'settore': {
      tipo: 'nuvola',
      domanda: 'Indovina il settore: di che settore stiamo parlando?',
      consiglio: 'Scrivi il prodotto o il settore in una o due parole. Puoi cambiare idea a ogni indizio e mandare un’altra risposta.'
    },
    'parmigiano': {
      tipo: 'scelta',
      domanda: 'Tra i circa 300 caseifici del Parmigiano Reggiano, dentro la zona d’origine, che forma di mercato c’è?',
      opzioni: ['Concorrenza perfetta', 'Concorrenza monopolistica', 'Oligopolio', 'Monopolio'],
      corretta: 1
    },
    'esercizio': {
      tipo: 'tabella',
      domanda: 'Esercizio a coppie: classificate il mercato',
      consiglio: 'Per ogni mercato: calcolate il CR4, dite se ci sono barriere all’entrata e scegliete la forma. Una sola risposta per coppia.',
      forme: {
        cp: 'Concorrenza perfetta (o quasi)',
        cmp: 'Concorrenza monopolistica poco concentrata',
        cmc: 'Concorrenza monopolistica concentrata',
        ol: 'Oligopolio',
        mo: 'Monopolio'
      },
      mercati: [
        { id: 'a', nome: 'Fragole al mercato agricolo', quote: '2% · 2% · 1% · 1%', cr4: 6, barriere: 'no', forma: 'cp' },
        { id: 'b', nome: 'Kombucha artigianale in Lombardia', quote: '6% · 5% · 4% · 3%', cr4: 18, barriere: 'si', forma: 'cmp' },
        { id: 'c', nome: 'Acqua minerale in bottiglia', quote: '25% · 20% · 15% · 10%', cr4: 70, barriere: 'si', forma: 'cmc' },
        { id: 'd', nome: 'Sementi di mais OGM', quote: '40% · 30% · 10% · 5%', cr4: 85, barriere: 'si', forma: 'ol' },
        { id: 'e', nome: 'Farmaco brevettato per una malattia rara', quote: '100%', cr4: 100, barriere: 'si', forma: 'mo' }
      ]
    },
    'fine': {
      tipo: 'nuvola',
      domanda: 'Una parola che vi portate a casa dalla lezione di oggi',
      consiglio: 'Una sola parola, la prima che vi viene in mente.'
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
