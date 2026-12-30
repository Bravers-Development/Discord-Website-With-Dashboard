let csrfToken: string | null = null;

export function setDashboardCsrfToken(token: string | null) {
  csrfToken = token;
}

export function getDashboardCsrfToken() {
  return csrfToken;
}
