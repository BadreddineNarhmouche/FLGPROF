package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/** Candidature envoyée par un futur distributeur ou exportateur. */
@Entity
@Table(name = "demande_distributeur")
public class DemandeDistributeur extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String nom;
    @Column(nullable = false, length = 254)
    private String email;
    @Column(nullable = false, length = 40)
    private String telephone;
    @Column(nullable = false, length = 160)
    private String entreprise;
    @Column(nullable = false, length = 120)
    private String ville;
    @Column(nullable = false, length = 120)
    private String pays;
    @Column(length = 160)
    private String activite;
    @Column(columnDefinition = "text")
    private String message;
    @Column(name = "ip_hash", nullable = false, length = 128)
    private String ipHash;
    public String getNom() { return nom; }
    public String getEmail() { return email; }
    public String getEntreprise() { return entreprise; }
}
