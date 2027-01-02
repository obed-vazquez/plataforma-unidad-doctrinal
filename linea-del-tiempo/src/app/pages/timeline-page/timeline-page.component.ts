import { ChangeDetectionStrategy, Component, DestroyRef, NgZone, computed, effect, inject, signal, viewChild } from '@angular/core';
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
import { EditingService } from '../../services/editing.service';

/** The list of tools of the platform (compartido/menu.js). */
type MenuElement = HTMLElement & { abrir(open: boolean): void };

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
  host: { '(document:ud-lista)': 'onTools($event)' },
})
export class TimelinePageComponent {
  private url = inject(UrlStateService);
  private nav = inject(NavigationService);
  private proposals = inject(ProposalsService);
  private editing = inject(EditingService);
  private topBar = viewChild(TopBarComponent);
  private eventForm = viewChild(EventFormComponent);
  private manage = viewChild(ManageComponent);
  private tools = signal<MenuElement | null>(null);
  readonly initialNode: string | null;

  /** What the back button leaves, one thing each time, from the outermost to what is on top. */
  private readonly open = computed(() => {
    const layers: [boolean, () => void][] = [
      [this.proposals.beside(), () => this.proposals.closePanel()],
      [!!this.topBar()?.open(), () => this.topBar()!.open.set(null)],
      [this.nav.searchOpen(), () => this.nav.searchOpen.set(false)],
      // like touching outside of it, which keeps what was written
      [!!this.editing.window() || !!this.editing.writing(), () => document.dispatchEvent(new PointerEvent('pointerdown'))],
      [!!this.proposals.managing(), () => this.manage()!.close()],
      [!!this.proposals.form(), () => this.eventForm()!.leave()],
      [!!this.proposals.deleting(), () => this.proposals.deleting.set(null)],
      [!!this.tools(), () => this.tools()!.abrir(false)],
    ];
    return [...this.nav.exits(), ...layers.filter(([on]) => on).map(([, close]) => close)];
  });

  onTools(ev: Event): void {
    this.tools.set((ev as CustomEvent<{ abierta: boolean }>).detail.abierta ? (ev.target as MenuElement) : null);
  }

  constructor() {
    const { atras } = window.UnidadDoctrinal;
    const zone = inject(NgZone);
    inject(DestroyRef).onDestroy(atras.usar());
    atras.limpiar();
    effect(() => atras.hay(this.open().map((close) => () => zone.run(close))));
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
