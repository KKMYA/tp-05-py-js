import { AuthConfig } from "angular-oauth2-oidc";


export const authConfig: AuthConfig = {
    loginUrl: 'http://localhost:8000/o/authorize/',
    tokenEndpoint: 'http://localhost:8000/o/token/',
    redirectUri: 'http://localhost:4200/callback',
    clientId: 'NlFnexHWxclWy5FcXXTnZt4ksFWVA4ERGRWUAuz4',
    responseType: 'code',
    scope: 'read write',
    requireHttps: false,
    oidc: false   
}