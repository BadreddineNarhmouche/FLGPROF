package ma.casakauto.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.mail.Message;
import jakarta.mail.PasswordAuthentication;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import ma.casakauto.api.ContactRequest;

import java.nio.charset.StandardCharsets;
import java.util.Properties;

/** Envoi SMTP des demandes du formulaire public. */
@ApplicationScoped
public class ContactMailService {

    private static final String DEFAULT_DESTINATION = "casakauto1@gmail.com";

    public void envoyer(ContactRequest demande) throws Exception {
        String host = variable("SMTP_HOST", "smtp.gmail.com");
        String port = variable("SMTP_PORT", "587");
        String username = variable("SMTP_USERNAME", DEFAULT_DESTINATION);
        String password = System.getenv("SMTP_PASSWORD");
        String from = variable("SMTP_FROM", username);
        String destination = variable("SMTP_TO", DEFAULT_DESTINATION);

        if (password == null || password.isBlank()) {
            throw new ConfigurationException();
        }

        Properties properties = new Properties();
        properties.put("mail.smtp.host", host);
        properties.put("mail.smtp.port", port);
        properties.put("mail.smtp.auth", "true");
        properties.put("mail.smtp.starttls.enable", variable("SMTP_STARTTLS", "true"));
        properties.put("mail.smtp.connectiontimeout", "10000");
        properties.put("mail.smtp.timeout", "10000");

        Session session = Session.getInstance(properties, new jakarta.mail.Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(username, password);
            }
        });

        MimeMessage email = new MimeMessage(session);
        email.setFrom(new InternetAddress(from, "CASAK AUTO", StandardCharsets.UTF_8.name()));
        email.setRecipients(Message.RecipientType.TO, InternetAddress.parse(destination, false));
        email.setReplyTo(new InternetAddress[]{new InternetAddress(demande.email().trim(), demande.nom().trim(), StandardCharsets.UTF_8.name())});
        email.setSubject("[Site CASAK AUTO] " + sansSauts(demande.sujet()), StandardCharsets.UTF_8.name());
        email.setText(corps(demande), StandardCharsets.UTF_8.name());
        Transport.send(email);
    }

    private String corps(ContactRequest demande) {
        return "Nouveau message depuis le site CASAK AUTO\n\n"
                + "Nom : " + demande.nom().trim() + "\n"
                + "E-mail : " + demande.email().trim() + "\n"
                + "Téléphone : " + valeurOuNonRenseigne(demande.telephone()) + "\n"
                + "Entreprise : " + valeurOuNonRenseigne(demande.entreprise()) + "\n"
                + "Sujet : " + demande.sujet().trim() + "\n\n"
                + "Message :\n" + demande.message().trim() + "\n";
    }

    private String valeurOuNonRenseigne(String valeur) {
        return valeur == null || valeur.isBlank() ? "Non renseigné" : valeur.trim();
    }

    private String sansSauts(String valeur) {
        return valeur.replaceAll("[\\r\\n]", " ").trim();
    }

    private String variable(String nom, String valeurParDefaut) {
        String valeur = System.getenv(nom);
        return valeur == null || valeur.isBlank() ? valeurParDefaut : valeur.trim();
    }

    public static class ConfigurationException extends Exception {
    }
}
