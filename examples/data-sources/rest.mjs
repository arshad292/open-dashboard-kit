import { createServer } from 'node:http';
const origins = new Set(['http://localhost:5173','http://127.0.0.1:5173']);
const payload = JSON.stringify([{team:'Operations',open:18},{team:'Shipping',open:12}]);
createServer((request, response) => {
  if (request.url !== '/tickets' || request.method !== 'GET') return response.writeHead(404).end();
  if (origins.has(request.headers.origin)) response.setHeader('Access-Control-Allow-Origin',request.headers.origin);
  response.setHeader('Vary','Origin');
  response.writeHead(200,{'Content-Type':'application/json'}).end(payload);
}).listen(4180,'127.0.0.1');
