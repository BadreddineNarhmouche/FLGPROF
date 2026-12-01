package ma.casakauto.api;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import ma.casakauto.service.ContactMailService;

import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

@Path("/contact")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ContactResource {

    private static final Logger LOGGER = Logger.getLogger(ContactResource.class.getName());

    @Inject
    ContactMailService contactMailService;

    @POST
    public Response envoyer(ContactRequest demande) {
        if (!estValide(demande)) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("message", "Les informations envoyées sont invalides."))
                    .build();
        }
        // Champ invisible : une valeur indique un robot, sans envoyer de message.
        if (demande.siteWeb() != null && !demande.siteWeb().isBlank()) {
            return Response.noContent().build();
        }
        try {
            contactMailService.envoyer(demande);
            return Response.ok(Map.of("message", "Votre message a bien été envoyé.")).build();
        } catch (ContactMailService.ConfigurationException exception) {
            return Response.status(Response.Status.SERVICE_UNAVAILABLE)
                    .entity(Map.of("message", "Le formulaire est temporairement indisponible."))
                    .build();
        } catch (Exception exception) {
            LOGGER.log(Level.SEVERE, "Échec de l’envoi du formulaire de contact.", exception);
            return Response.serverError()
                    .entity(Map.of("message", "L’envoi a échoué. Merci de réessayer."))
                    .build();
        }
    }

    private boolean estValide(ContactRequest demande) {
        return demande != null
                && tailleEntre(demande.nom(), 1, 120)
                && tailleEntre(demande.email(), 3, 254)
                && demande.email().contains("@")
                && tailleMax(demande.telephone(), 40)
                && tailleMax(demande.entreprise(), 160)
                && tailleEntre(demande.sujet(), 1, 180)
                && tailleEntre(demande.message(), 20, 3000)
                && tailleMax(demande.siteWeb(), 255);
    }

    private boolean tailleEntre(String valeur, int minimum, int maximum) {
        return valeur != null && valeur.trim().length() >= minimum && valeur.trim().length() <= maximum;
    }

    private boolean tailleMax(String valeur, int maximum) {
        return valeur == null || valeur.length() <= maximum;
    }
}
