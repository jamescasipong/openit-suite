// Utility to get redirect target from URL and cookies
export function getRedirectTarget() {
  // Get returnTo and state from URL
  const urlParams = new URLSearchParams(window.location.search);
  const returnTo = urlParams.get("returnTo");
  const stateParam = urlParams.get("state");

  // Get cookies
  const cookies = document.cookie.split(';').reduce((acc, cookie) => {
    const [key, value] = cookie.trim().split('=');
    if (key && value) {
      acc[key.trim()] = decodeURIComponent(value);
    }
    return acc;
  }, {} as {[key: string]: string});
  const storedState = cookies['auth_state'];

  // Default target
  let targetPath = "/dashboard";
  if (returnTo && stateParam && storedState === stateParam) {
    const decodedReturnTo = decodeURIComponent(returnTo);
    if (decodedReturnTo.startsWith('/')) {
      targetPath = decodedReturnTo;
    }
  }
  return targetPath;
}
