import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, Validators, NonNullableFormBuilder } from '@angular/forms';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, SiteHeaderComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContactComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  protected readonly envoiPret = signal(false);

  protected readonly formulaire = this.formBuilder.group({
    nom: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    telephone: ['', [Validators.maxLength(40)]],
    entreprise: ['', [Validators.maxLength(160)]],
    sujet: ['', [Validators.required, Validators.maxLength(180)]],
    message: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(3000)]],
    siteWeb: ['']
  });

  protected envoyer(): void {
    this.envoiPret.set(false);
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.envoiPret.set(true);
  }

  protected estInvalide(champ: keyof typeof this.formulaire.controls): boolean {
    const controle = this.formulaire.controls[champ];
    return controle.invalid && (controle.touched || controle.dirty);
  }
}
