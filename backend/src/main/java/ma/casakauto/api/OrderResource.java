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
import ma.casakauto.entity.AccountRole;
import ma.casakauto.entity.PaymentMethod;
import ma.casakauto.security.RequireAccount;
import ma.casakauto.service.AuthService;
import ma.casakauto.service.OrderService;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Path("/orders")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
@RequireAccount
public class OrderResource {

    private static final String SESSION_COOKIE = "casak_session";

    @Inject
    AuthService authService;

    @Inject
    OrderService orderService;

    @POST
    @RequireAccount(roles = AccountRole.CUSTOMER)
    public Response creer(@CookieParam(SESSION_COOKIE) String token, OrderRequest demande) {
        String erreur = valider(demande);
        if (erreur != null) {
            return reponseErreur(Response.Status.BAD_REQUEST, erreur);
        }

        Optional<Account> client = authService.trouverCompteActif(token);
        if (client.isEmpty()) {
            return reponseErreur(Response.Status.UNAUTHORIZED, "Connexion requise.");
        }

        OrderResponse commande = orderService.creer(client.get().getId(), demande);
        return Response.status(Response.Status.CREATED).entity(commande).build();
    }

    @GET
    @RequireAccount(roles = AccountRole.ADMIN)
    public List<OrderResponse> lister() {
        return orderService.lister();
    }

    @GET
    @Path("/mine")
    @RequireAccount(roles = AccountRole.CUSTOMER)
    public Response mesCommandes(@CookieParam(SESSION_COOKIE) String token) {
        Optional<Account> client = authService.trouverCompteActif(token);
        if (client.isEmpty()) {
            return reponseErreur(Response.Status.UNAUTHORIZED, "Connexion requise.");
        }
        return Response.ok(orderService.listerParCompte(client.get().getId())).build();
    }

    private String valider(OrderRequest demande) {
        if (demande == null || demande.telephone() == null || demande.telephone().isBlank()
                || demande.telephone().trim().length() > 40
                || demande.adresseLivraison() == null || demande.adresseLivraison().isBlank()
                || demande.adresseLivraison().trim().length() > 500) {
            return "Saisissez un téléphone et une adresse de livraison valides.";
        }
        if (demande.modePaiement() == null
                || (demande.modePaiement() != PaymentMethod.CHEQUE
                && demande.modePaiement() != PaymentMethod.ESPECES)) {
            return "Choisissez un mode de paiement : chèque ou espèces.";
        }
        if (demande.articles() == null || demande.articles().isEmpty() || demande.articles().size() > 50) {
            return "Le panier doit contenir entre 1 et 50 références.";
        }
        for (OrderRequest.ArticleDemande article : demande.articles()) {
            if (article == null || article.referenceCasak() == null
                    || article.referenceCasak().isBlank() || article.referenceCasak().trim().length() > 80
                    || article.quantite() == null || article.quantite() < 1 || article.quantite() > 99) {
                return "Vérifiez les références et les quantités du panier.";
            }
        }
        return null;
    }

    private Response reponseErreur(Response.Status status, String message) {
        return Response.status(status).entity(Map.of("message", message)).build();
    }
}
