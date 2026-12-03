package ma.casakauto.security;

import jakarta.inject.Inject;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.core.Cookie;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ResourceInfo;
import jakarta.ws.rs.core.Context;
import jakarta.annotation.Priority;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountRole;
import ma.casakauto.service.AuthService;

import java.security.Principal;
import java.util.Map;
import java.util.Optional;

@Provider
@RequireAccount
@Priority(Priorities.AUTHENTICATION)
public class AccountSecurityFilter implements ContainerRequestFilter {

    @Context
    ResourceInfo resourceInfo;

    @Inject
    AuthService authService;

    @Override
    public void filter(ContainerRequestContext request) {
        Cookie cookie = request.getCookies().get("casak_session");
        Optional<Account> authenticated = authService.trouverCompteActif(
                cookie == null ? null : cookie.getValue()
        );
        if (authenticated.isEmpty()) {
            abort(request, Response.Status.UNAUTHORIZED, "Connexion requise.");
            return;
        }

        Account account = authenticated.get();
        RequireAccount policy = resourceInfo.getResourceMethod().getAnnotation(RequireAccount.class);
        if (policy == null) {
            policy = resourceInfo.getResourceClass().getAnnotation(RequireAccount.class);
        }
        if (policy != null && policy.roles().length > 0 && !hasAllowedRole(account, policy.roles())) {
            abort(request, Response.Status.FORBIDDEN, "Accès réservé.");
            return;
        }

        SecurityContext previous = request.getSecurityContext();
        boolean secure = previous != null && previous.isSecure();
        Principal principal = account::getEmail;
        request.setSecurityContext(new SecurityContext() {
            @Override
            public Principal getUserPrincipal() { return principal; }

            @Override
            public boolean isUserInRole(String role) {
                return account.getRole().name().equals(role);
            }

            @Override
            public boolean isSecure() { return secure; }

            @Override
            public String getAuthenticationScheme() { return "CASAK_SESSION"; }
        });
    }

    private boolean hasAllowedRole(Account account, AccountRole[] roles) {
        for (AccountRole role : roles) {
            if (account.getRole() == role) return true;
        }
        return false;
    }

    private void abort(ContainerRequestContext request, Response.Status status, String message) {
        request.abortWith(Response.status(status)
                .type(MediaType.APPLICATION_JSON_TYPE)
                .entity(Map.of("message", message))
                .build());
    }
}
