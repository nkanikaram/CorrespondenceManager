const msalConfig = {
  auth: {
    clientId: "2726abc2-8c28-4c54-a583-7d612573ca3d",
    authority: "https://login.microsoftonline.com/807e0f06-84dd-4899-b6a9-16e234bd4470",
    redirectUri: window.location.origin
  },
  cache: { cacheLocation: "sessionStorage" }
};

const apiScope = "api://a4109042-e830-4cf9-ad4a-3ea2ecc0073d/access_as_user";
const apiBase = "https://as-ecco-agerdzhnf4h4bua0.centralus-01.azurewebsites.net";
const output = document.getElementById("output");
const msalInstance = new msal.PublicClientApplication(msalConfig);
const ready = msalInstance.initialize()
  .then(() => msalInstance.handleRedirectPromise())
  .catch(err => {
    output.textContent = `Sign-in error: ${err.message}`;
  });

document.getElementById("signin").onclick = async () => {
  await ready;
  msalInstance.loginRedirect({ scopes: [apiScope] });
};

document.getElementById("signout").onclick = async () => {
  await ready;
  msalInstance.logoutRedirect();
};

document.getElementById("callApi").onclick = async () => {
  await ready;
  const account = msalInstance.getAllAccounts()[0];
  if (!account) {
    output.textContent = "Sign in first.";
    return;
  }
  try {
    const result = await msalInstance.acquireTokenSilent({ scopes: [apiScope], account });
    const res = await fetch(`${apiBase}/api/portal/correspondence`, {
      headers: { Authorization: `Bearer ${result.accessToken}` }
    });
    output.textContent = `${res.status} ${res.statusText}\n${await res.text()}`;
  } catch (err) {
    output.textContent = `Error: ${err.message}`;
  }
};
