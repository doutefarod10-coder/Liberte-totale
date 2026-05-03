// netlify/functions/create-payment.js
// Crée un paiement FedaPay et retourne le lien de paiement au client

const https = require('https');

function makeRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(new Error('Réponse invalide: ' + data)); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

exports.handler = async (event) => {
  // Autoriser les requêtes cross-origin
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { email, name } = JSON.parse(event.body);

    if (!email || !name) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Email et nom requis' })
      };
    }

    const FEDAPAY_SECRET = process.env.FEDAPAY_SECRET_KEY;
    const SITE_URL = process.env.URL || 'https://tonsite.netlify.app';

    if (!FEDAPAY_SECRET) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Clé FedaPay manquante dans les variables' })
      };
    }

    const bodyData = JSON.stringify({
      description: 'Formation Liberté Totale — Farod Douté',
      amount: 15000,
      currency: { iso: 'XOF' },
      callback_url: `${SITE_URL}/.netlify/functions/payment-success`,
      return_url: `${SITE_URL}/?paid=1`,
      customer: {
        email: email,
        firstname: name,
        lastname: ''
      }
    });

    const options = {
      hostname: 'api.fedapay.com',
      path: '/v1/transactions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${FEDAPAY_SECRET}`,
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(bodyData)
      }
    };

    const data = await makeRequest(options, bodyData);
    console.log('FedaPay response:', JSON.stringify(data));

    // FedaPay retourne la transaction dans différents formats
    const transaction = data.v1_transaction || data.transaction || data;
    const transactionId = transaction.id || transaction.token;

    if (!transactionId) {
      console.error('FedaPay error - pas de transaction ID:', data);
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Erreur FedaPay', details: data })
      };
    }

    const paymentUrl = `https://checkout.fedapay.com/${transactionId}?with=card,mobile_money`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ payment_url: paymentUrl })
    };

  } catch (err) {
    console.error('Erreur create-payment:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
