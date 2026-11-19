package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/** Constructeur automobile ou poids lourd utilisé pour les compatibilités. */
@Entity
@Table(name = "marque")
public class Marque extends BaseEntity {
    @Column(nullable = false, unique = true, length = 120)
    private String nom;
    public String getNom() { return nom; }
}
