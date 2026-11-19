import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-qui-sommes-nous',
  imports: [RouterLink, SiteHeaderComponent],
  templateUrl: './qui-sommes-nous.component.html',
  styleUrl: './qui-sommes-nous.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuiSommesNousComponent {}
