package ma.casakauto.api;

import jakarta.inject.Inject;
import jakarta.mail.MessagingException;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountRole;
import ma.casakauto.security.RequireAccount;
import ma.casakauto.service.AccountAlreadyExistsException;
import ma.casakauto.service.AccountDeletionResult;
import ma.casakauto.service.AuthService;
import ma.casakauto.service.ContactMailService;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.logging.Level;
import java.util.logging.Logger;

@Path("/accounts")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RequireAccount(roles = AccountRole.ADMIN)
public class AccountResource {

    private static final Logger LOGGER = Logger.getLogger(AccountResource.class.getName());

    @Inject
    AuthService authService;

    @GET
    public List<AccountResponse> lister() {
        return authService.listerComptes().stream()
                .map(AccountResponse::depuis)
                .toList();
    }

    @POST
    public Response creer(CreateAccountRequest demande) {
        if (demande == null || !nomValide(demande.nom()) || !emailValide(demande.email())) {
            return reponseErreur(Response.Status.BAD_REQUEST,
                    "Vérifiez le nom et l’adresse e-mail.");
        }

        try {
            Account account = authService.creerCompteClient(
                    demande.nom(), demande.email()
            );
            return Response.status(Response.Status.CREATED)
                    .entity(AccountResponse.depuis(account))
                    .build();
        } catch (AccountAlreadyExistsException exception) {
            return reponseErreur(Response.Status.CONFLICT, "Un compte utilise déjà cette adresse e-mail.");
        } catch (ContactMailService.ConfigurationException exception) {
            return reponseErreur(Response.Status.SERVICE_UNAVAILABLE,
                    "L’envoi du lien d’activation n’est pas configuré.");
        } catch (MessagingException exception) {
            LOGGER.log(Level.SEVERE, "Échec de l’envoi du lien d’activation.", exception);
            return reponseErreur(Response.Status.SERVICE_UNAVAILABLE,
                    "L’envoi du lien d’activation a échoué. Réessayez plus tard.");
        }
    }

    @POST
    @Path("/{id}/activation")
    public Response renvoyerActivation(@PathParam("id") UUID id) {
        try {
            if (!authService.renvoyerLienActivation(id)) {
                return reponseErreur(Response.Status.NOT_FOUND,
                        "Compte client introuvable ou déjà activé.");
            }
            return Response.noContent().build();
        } catch (ContactMailService.ConfigurationException exception) {
            return reponseErreur(Response.Status.SERVICE_UNAVAILABLE,
                    "L’envoi du lien d’activation n’est pas configuré.");
        } catch (MessagingException exception) {
            LOGGER.log(Level.SEVERE, "Échec du renvoi du lien d’activation.", exception);
            return reponseErreur(Response.Status.SERVICE_UNAVAILABLE,
                    "L’envoi du lien d’activation a échoué. Réessayez plus tard.");
        }
    }

    @DELETE
    @Path("/{id}")
    public Response supprimer(@PathParam("id") UUID id) {
        AccountDeletionResult resultat = authService.supprimerCompteClient(id);
        return switch (resultat) {
            case DELETED -> Response.noContent().build();
            case NOT_FOUND -> reponseErreur(Response.Status.NOT_FOUND,
                    "Compte client introuvable.");
            case HAS_ORDERS -> reponseErreur(Response.Status.CONFLICT,
                    "Ce compte possède des commandes et ne peut pas être supprimé.");
        };
    }

    private boolean nomValide(String nom) {
        return nom != null && !nom.isBlank() && nom.trim().length() <= 120;
    }

    private boolean emailValide(String email) {
        return email != null && email.length() <= 254
                && email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    }

    private Response reponseErreur(Response.Status status, String message) {
        return Response.status(status).entity(Map.of("message", message)).build();
    }
}
