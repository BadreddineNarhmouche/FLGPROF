package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/** Message envoyé depuis le formulaire public de contact. */
@Entity
@Table(name = "contact")
public class Contact extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String nom;
    @Column(nullable = false, length = 254)
    private String email;
    @Column(length = 40)
    private String telephone;
    @Column(length = 160)
    private String entreprise;
    @Column(length = 180)
    private String sujet;
    @Column(nullable = false, columnDefinition = "text")
    private String message;
    @Column(name = "ip_hash", nullable = false, length = 128)
    private String ipHash;
    public String getNom() { return nom; }
    public String getEmail() { return email; }
}
