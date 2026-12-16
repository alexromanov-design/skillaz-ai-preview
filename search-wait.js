export const SEARCH_SHIMMER_MS = 800;
export const SEARCH_STATUS_DELAY_MS = 400;

export async function showSearchWhenReady(result, showStatus) {
  let firstPass;
  const statusTimer = setTimeout(() => {
    showStatus();
    firstPass = new Promise(resolve => setTimeout(resolve, SEARCH_SHIMMER_MS));
  }, SEARCH_STATUS_DELAY_MS);

  try {
    return await result;
  } finally {
    clearTimeout(statusTimer);
    if (firstPass) await firstPass;
  }
}
