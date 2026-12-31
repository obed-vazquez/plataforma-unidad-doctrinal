import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StageComponent } from '../../components/stage/stage.component';
import { ContextBarComponent, NavControlsComponent, SearchComponent, TopBarComponent } from '../../components/chrome/chrome.components';
import { PlayerDockComponent } from '../../components/chrome/player-dock.component';
import { DeleteEventComponent, EventFormComponent } from '../../components/chrome/event-form.component';
import { EditWindowComponent } from '../../components/chrome/edit-window.component';
import { ManageComponent } from '../../components/chrome/manage.component';
import { ProposalsService } from '../../services/proposals.service';
import { UrlStateService } from '../../services/url-state.service';
import { NavigationService } from '../../services/navigation.service';

@Component({
  selector: 'tl-timeline-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StageComponent, TopBarComponent, NavControlsComponent, ContextBarComponent, PlayerDockComponent, SearchComponent,
    EventFormComponent, DeleteEventComponent, EditWindowComponent, ManageComponent,
  ],
  template: `
    <tl-stage [initialNode]="initialNode" />
    <tl-player-dock />
    <tl-top-bar />
    <tl-nav-controls />
    <tl-context-bar />
    <tl-search />
    <tl-edit-window />
    <tl-event-form />
    <tl-manage />
    <tl-delete-event />
  `,
})
export class TimelinePageComponent {
  private url = inject(UrlStateService);
  private nav = inject(NavigationService);
  private proposals = inject(ProposalsService);
  readonly initialNode: string | null;

  constructor() {
    const params = inject(ActivatedRoute).snapshot.queryParams as Record<string, string | undefined>;
    const { node } = this.url.restore(params);
    this.proposals.mount();
    this.initialNode = this.proposals.startNode ?? node;
    this.url.start();
    effect(() => document.body.classList.toggle('is-review', this.nav.reviewMode()));
    effect(() => document.body.classList.toggle('is-editing-mode', this.proposals.editing()));
    // the marks of pending texts are for whoever reviews
    const asked = this.nav.reviewMode();
    effect(() => this.nav.reviewMode.set(asked || this.proposals.reviewer()));
  }
}
