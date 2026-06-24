import axios from 'axios';
import { SCORE_FETCH_DELAY_MS } from '../utils/constants';

const client = axios.create({
  baseURL: import.meta.env.BASE_URL,
  timeout: 10000,
});

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Simulates network latency for realistic loading states.
 * Pass ?error=true in URL to test error handling.
 */
export async function fetchCreditData() {
  const simulateError = new URLSearchParams(window.location.search).get('error') === 'true';

  await delay(SCORE_FETCH_DELAY_MS);

  if (simulateError) {
    throw new Error('Unable to fetch credit report. Please try again later.');
  }

  const { data } = await client.get('data.json');
  return data;
}
