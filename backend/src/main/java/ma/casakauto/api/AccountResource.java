package ma.casakauto.api;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountRole;
import ma.casakauto.security.RequireAccount;
import ma.casakauto.service.AccountAlreadyExistsException;
import ma.casakauto.service.AuthService;

import java.util.List;
import java.util.Map;

@Path("/accounts")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RequireAccount(roles = AccountRole.ADMIN)
public class AccountResource {

    @Inject
    AuthService authService;

    @GET
    public List<AccountResponse> lister() {
        return authService.listerComptes().stream()
                .map(AccountResponse::depuis)
                .toList();
    }

    @POST
    public Response creer(AuthRequest demande) {
        if (demande == null || !nomValide(demande.nom()) || !emailValide(demande.email())
                || !motDePasseValide(demande.motDePasse())) {
            return reponseErreur(Response.Status.BAD_REQUEST,
                    "Vérifiez le nom, l’adresse e-mail et le mot de passe (12 caractères minimum).");
        }

        try {
            Account account = authService.creerCompteClient(
                    demande.nom(), demande.email(), demande.motDePasse()
            );
            return Response.status(Response.Status.CREATED)
                    .entity(AccountResponse.depuis(account))
                    .build();
        } catch (AccountAlreadyExistsException exception) {
            return reponseErreur(Response.Status.CONFLICT, "Un compte utilise déjà cette adresse e-mail.");
        }
    }

    private boolean nomValide(String nom) {
        return nom != null && !nom.isBlank() && nom.trim().length() <= 120;
    }

    private boolean emailValide(String email) {
        return email != null && email.length() <= 254
                && email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    }

    private boolean motDePasseValide(String motDePasse) {
        return motDePasse != null && motDePasse.length() >= 12 && motDePasse.length() <= 128;
    }

    private Response reponseErreur(Response.Status status, String message) {
        return Response.status(status).entity(Map.of("message", message)).build();
    }
}
