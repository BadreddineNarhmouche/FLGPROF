package ma.casakauto.api;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.CookieParam;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.casakauto.entity.Account;
import ma.casakauto.service.AuthService;
import ma.casakauto.service.AuthenticatedSession;

import java.util.Map;
import java.util.Optional;

@Path("/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

    private static final String SESSION_COOKIE = "casak_session";
    private static final int SESSION_MAX_AGE = 7 * 24 * 60 * 60;

    @Inject
    AuthService authService;

    @POST
    @Path("/login")
    public Response connecter(AuthRequest demande) {
        if (demande == null || !emailValide(demande.email())
                || demande.motDePasse() == null || demande.motDePasse().isBlank()) {
            return reponseErreur(Response.Status.BAD_REQUEST, "Saisissez un e-mail et un mot de passe.");
        }

        Optional<AuthenticatedSession> session = authService.connecter(
                demande.email(), demande.motDePasse()
        );
        if (session.isEmpty()) {
            return reponseErreur(Response.Status.UNAUTHORIZED, "E-mail ou mot de passe incorrect.");
        }
        AuthenticatedSession authentifie = session.get();
        return Response.ok(AccountResponse.depuis(authentifie.account()))
                .header("Set-Cookie", cookie(authentifie.token(), SESSION_MAX_AGE))
                .build();
    }

    @POST
    @Path("/activate")
    public Response activer(ActivationRequest demande) {
        if (demande == null || demande.token() == null || demande.token().isBlank()
                || demande.token().length() > 128) {
            return reponseErreur(Response.Status.BAD_REQUEST,
                    "Le lien d’activation est invalide.");
        }
        Optional<AuthenticatedSession> session = authService.activerCompte(demande.token());
        if (session.isEmpty()) {
            return reponseErreur(Response.Status.BAD_REQUEST,
                    "Ce lien est invalide, expiré ou déjà utilisé. Demandez un nouveau lien à l’administrateur.");
        }
        AuthenticatedSession authentifie = session.get();
        return Response.ok(AccountResponse.depuis(authentifie.account()))
                .header("Set-Cookie", cookie(authentifie.token(), SESSION_MAX_AGE))
                .build();
    }

    @POST
    @Path("/password")
    public Response definirMotDePasse(
            @CookieParam(SESSION_COOKIE) String token,
            PasswordUpdateRequest demande
    ) {
        if (demande == null || !motDePasseValide(demande.motDePasse())) {
            return reponseErreur(Response.Status.BAD_REQUEST,
                    "Le mot de passe doit contenir de 12 à 128 caractères.");
        }
        if (!authService.definirMotDePasse(token, demande.motDePasse())) {
            return reponseErreur(Response.Status.UNAUTHORIZED, "Connexion requise.");
        }
        return Response.noContent().build();
    }

    @GET
    @Path("/me")
    public Response compteActuel(@CookieParam(SESSION_COOKIE) String token) {
        Optional<Account> account = authService.trouverCompteActif(token);
        return account.map(value -> Response.ok(AccountResponse.depuis(value)).build())
                .orElseGet(() -> reponseErreur(Response.Status.UNAUTHORIZED, "Connexion requise."));
    }

    @POST
    @Path("/logout")
    public Response deconnecter(@CookieParam(SESSION_COOKIE) String token) {
        authService.deconnecter(token);
        return Response.noContent()
                .header("Set-Cookie", cookie("", 0))
                .build();
    }

    private boolean emailValide(String email) {
        return email != null && email.length() <= 254
                && email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    }

    private boolean motDePasseValide(String motDePasse) {
        return motDePasse != null && motDePasse.length() >= 12 && motDePasse.length() <= 128;
    }

    private String cookie(String token, int maxAge) {
        boolean secure = System.getenv().getOrDefault("PUBLIC_SITE_URL", "").startsWith("https://");
        return SESSION_COOKIE + "=" + token + "; Path=/; Max-Age=" + maxAge
                + "; HttpOnly; SameSite=Lax" + (secure ? "; Secure" : "");
    }

    private Response reponseErreur(Response.Status status, String message) {
        return Response.status(status).entity(Map.of("message", message)).build();
    }
}
