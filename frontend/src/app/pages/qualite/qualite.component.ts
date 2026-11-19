import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeaderComponent } from '../../layout/site-header/site-header.component';

@Component({
  selector: 'app-qualite',
  imports: [RouterLink, SiteHeaderComponent],
  templateUrl: './qualite.component.html',
  styleUrl: './qualite.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QualiteComponent {}
