# Demonstration of OIDC Back-Channel Logout using OpenIssuer.com

This demo follows an application-reported security signal from report submission through OrgAdmin review, authorization revocation, and Java application session invalidation.

The reporting client and the affected OAuth client are separate. A confidential `reporting-client` uses the client credentials grant and the `security.events.write` scope to submit reports. Reports identify the affected client and user. The `oidc-private-client` is used by the Java OIDC web application.

Watch the [OIDC Back-Channel Logout demo](https://youtu.be/igfdU3jfEZs).

## Component overview

This is the big-picture view of the demo. The reporting app (represented by a script here) submits a signal to OpenIssuer. An OrgAdmin reviews it, then OpenIssuer tells the affected Java app to end its local session. In a real deployment, the Java app or another trusted server-side service could also submit reports.

```mermaid
flowchart LR
    Reporter[Reporting app<br/>Demo: script]
    OpenIssuer[OpenIssuer tenant]
    Admin[OrgAdmin<br/>Admin console]
    Slack[Slack channel]
    Java[Java OIDC web app<br/>Affected app]
    Browser[User browser]

    Reporter -->|Get reporting token<br/>Submit security event| OpenIssuer
    OpenIssuer -->|Rule match alert| Slack
    Slack --> Admin
    Admin -->|Review and manually revoke authorization| OpenIssuer
    OpenIssuer -->|Back-channel logout notification| Java
    Browser <-->|Sign in and protected app use| Java
    Browser -->|Next protected request| Java
    Java -->|Show signed-out state| Browser
```

## Security-event reporting endpoint

Submit reports with an HTTP `POST` to:

```text
https://<tenant>.openissuer.com/issuer/security/events
```

For this Free-tenant demo, the endpoint is:

```text
POST https://free.openissuer.com/issuer/security/events
```

The request must include a bearer access token issued to a confidential reporting client using the `client_credentials` grant and the `security.events.write` scope. The JSON body identifies the report and its affected app, organization, user, event type, severity, occurrence time, and summary. A valid report is accepted with HTTP `202 Accepted`. The reporting client may be different from the affected OAuth client.

```mermaid
sequenceDiagram
    participant Reporter as Reporting client app
    participant IdP as OpenIssuer tenant IdP
    participant Admin as OrgAdmin / Admin console
    participant Slack as Slack channel
    participant Java as Java OIDC web app
    participant Browser as User browser
    participant Tester as Demo operator

    Note over Java,IdP: The user has an active Java web-app session for the affected OAuth client.

    Note over Reporter,IdP: 1. Submit security-event reports
    Reporter->>IdP: POST https://TENANT.openissuer.com/issuer/security/events<br/>Bearer client_credentials token<br/>scope: security.events.write<br/>affectedClientId, userId, eventType, severity, summary
    IdP-->>Reporter: 202 Accepted

    Note over IdP,Slack: 2. Evaluate the rule and notify Slack
    IdP->>IdP: Store report and evaluate matching rules
    IdP->>Slack: Notify configured channel when rule matches
    Slack-->>Admin: Security-event alert

    Note over Admin,IdP: 3. Admin reviews and manually revokes authorization
    Admin->>IdP: Review reports and rule matches
    IdP-->>Admin: Show reported signals for the organization
    Admin->>IdP: Manually revoke authorization for affected user + client
    IdP->>IdP: Remove the user's authorization records for that client

    Note over IdP,Java: 4. Deliver back-channel logout
    IdP-->>Java: HTTP POST to registered back-channel logout URI<br/>logout_token identifies the session/user
    Java->>Java: Validate logout token and invalidate matching local session
    Java-->>IdP: 200 OK

    Note over Browser,Java: 5. On the next protected request, show the signed-out page
    Browser->>Java: Refresh a protected app page
    Java-->>Browser: Clear app site data and redirect to /userlogout

    Note over Tester,IdP: 6. Optionally verify the saved access token
    Tester->>IdP: POST /issuer/oauth2/introspect (authenticated client request)
    IdP-->>Tester: active: false
```

## What the demo demonstrates

- The reporting API is called by a trusted server-side reporting client. Its client secret is not exposed to browser or end-user applications.
- A matching rule can notify OrgAdmins through Slack. The report is a signal for review, not a confirmed finding; it does not automatically revoke access.
- The OrgAdmin explicitly revokes the affected user's authorization for the selected client in the admin console. The reporting client is not necessarily the affected client.
- OpenIssuer sends an OIDC back-channel logout token to the Java app's registered back-channel logout URI. The Java app validates the token and tears down its matching local session.
- Introspection can separately confirm that the affected access token is inactive. Back-channel logout handles the app's local session; it is not itself an API request made by the user's browser.

Replace `<tenant>` with the tenant's issuer host, for example `summit.openissuer.com`. Use disposable users and clients for a recorded demo, and keep client secrets, bearer tokens, and Slack webhook URLs off-screen.

## Introspect the saved access token

The report-submission script used in this demo is [`report-security-events.zsh`](https://github.com/sonamsamdupkhangsar/oidc-private-client/blob/main/report-security-events.zsh) in the [Java OIDC private-client repository](https://github.com/sonamsamdupkhangsar/oidc-private-client).

To inspect the saved access token, run this in zsh. Enter the affected Java OAuth client ID, paste only the access-token value (not the `Access Token =` label or refresh token), then enter that client's secret when `curl` prompts. The token is read silently and is not printed.

```zsh
set +x
issuer='https://free.openissuer.com/issuer'

read -r 'client_id?Affected Java OAuth client ID: '
read -s 'access_token?Paste the access token: '
printf '\n'

curl -sS --user "$client_id" \
  --data-urlencode "token=$access_token" \
  --data 'token_type_hint=access_token' \
  "$issuer/oauth2/introspect" |
  jq '{active, client_id, scope, exp}'

unset client_id access_token issuer
```

`curl` prompts for the Java OAuth client's secret; enter it at the prompt without putting it in the command. In the recorded demo, the selected fields were displayed as `null` after revocation:

```json
{
  "active": null,
  "client_id": null,
  "scope": null,
  "exp": null
}
```

This output means those selected fields were absent or null in the response; specifically, `active: null` is not the same as `active: false`. Use the issuer that minted the token, and verify the raw introspection response or HTTP status if the response does not include a boolean `active` value. When present, `active: false` indicates the token is inactive.

## Explain the security behavior

- The reporting client and affected `oidc-private-client` are separate. The reporter is authorized to submit a report about an affected client; it does not need to be that client.
- Reports are application-reported signals for OrgAdmin review. A matching rule can notify Slack, but the OrgAdmin manually confirms authorization revocation.
- Revoking the authorization removes the existing grant so the affected client cannot use that grant to obtain new tokens. The back-channel logout is a separate server-to-server message that tells the Java app to invalidate its matching local session. On the browser's next protected request, the app clears its own browser data and presents a signed-out page that waits for an explicit sign-in action.
- Introspection confirms whether the captured access token is still active. Back-channel logout itself does not redirect a browser; it invalidates the local session. The browser's next protected request triggers the local signed-out handoff.
