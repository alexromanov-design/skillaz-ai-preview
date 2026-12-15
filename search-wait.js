export const SEARCH_SHIMMER_MS = 550;
const SEARCH_STATUS_DELAY_MS = 400;

export async function showSearchWhenReady(result, showStatus) {
  let firstPass;
  const statusTimer = setTimeout(() => {
    showStatus();
    firstPass = new Promise(resolve => setTimeout(resolve, SEARCH_SHIMMER_MS));
  }, SEARCH_STATUS_DELAY_MS);

  try {
    const reply = await result;
    await firstPass;
    return reply;
  } finally {
    clearTimeout(statusTimer);
  }
}
