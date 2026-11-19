package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Modèle rattaché à une marque constructeur. */
@Entity
@Table(name = "modele")
public class Modele extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "marque_id", nullable = false)
    private Marque marque;
    @Column(nullable = false, length = 120)
    private String nom;
    public Marque getMarque() { return marque; }
    public String getNom() { return nom; }
}
