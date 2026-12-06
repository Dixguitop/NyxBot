import axios from 'axios';
import http from 'node:http';
import https from 'node:https';

export default axios.create({
  timeout: 15000,
  httpAgent: new http.Agent({ family: 4, keepAlive: true }),
  httpsAgent: new https.Agent({ family: 4, keepAlive: true }),
});
