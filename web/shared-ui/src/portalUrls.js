export function getPortalUrls() {
  if (typeof window === 'undefined') {
    return {
      publicUrl: 'http://localhost:5173',
      pupilUrl: 'http://localhost:5174',
      adminUrl: 'http://localhost:5175',
      staffUrl: 'http://localhost:5176',
    };
  }

  const { protocol, hostname, port, origin } = window.location;
  const isLocalPort = ['5173', '5174', '5175', '5176'].includes(port);

  if (isLocalPort) {
    const hostBase = `${protocol}//${hostname}`;
    return {
      publicUrl: `${hostBase}:5173`,
      pupilUrl: `${hostBase}:5174`,
      adminUrl: `${hostBase}:5175`,
      staffUrl: `${hostBase}:5176`,
    };
  }

  const basePath = '/passdrive';
  return {
    publicUrl: `${origin}${basePath}/`,
    pupilUrl: `${origin}${basePath}/pupil/`,
    adminUrl: `${origin}${basePath}/admin/`,
    staffUrl: `${origin}${basePath}/staff/`,
  };
}
