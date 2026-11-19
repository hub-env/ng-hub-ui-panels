import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HubSidePanelContainerComponent } from '../side-panel/side-panel-container.component';
import { HubSidePanelComponent } from '../side-panel/side-panel.component';
import type { HubSidePanelMode } from '../side-panel/side-panel.types';
import { HubPanelsComponent } from '../panels/panels.component';
import { HubPanelComponent } from './panel.component';

@Component({
	imports: [HubPanelsComponent, HubPanelComponent],
	template: `
		<hub-panels type="card" class="card"><hub-panel>A</hub-panel></hub-panels>
		<hub-panel class="standalone">B</hub-panel>
		<hub-panel class="alert" appearance="alert">C</hub-panel>
		<hub-panels type="tabs" class="tabs"><hub-panel heading="T">D</hub-panel></hub-panels>
		<hub-panels type="accordion" class="accordion"><hub-panel heading="E">E</hub-panel></hub-panels>
	`
})
class PanelsHost {}

@Component({
	imports: [HubSidePanelContainerComponent, HubSidePanelComponent],
	template: `
		<hub-side-panel-container>
			<hub-side-panel ariaLabel="Assistant" [mode]="mode()" />
		</hub-side-panel-container>
	`
})
class SidePanelHost {
	readonly mode = signal<HubSidePanelMode>('side');
}

/**
 * The card view is the one panel that sits like a surface and so carries `hub-glass-surface`; the
 * rows of a strip or an accordion and the alert are parts of something else. jsdom resolves no
 * custom properties, so only the class that hands the layer's values over is asserted.
 */
describe('panels glass layer', () => {
	beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

	it('marks the card panels and nothing else', async () => {
		const fixture = TestBed.createComponent(PanelsHost);
		fixture.detectChanges();
		await fixture.whenStable();
		const el: HTMLElement = fixture.nativeElement;

		expect(el.querySelector('.card hub-panel')?.classList).toContain('hub-glass-surface');
		expect(el.querySelector('hub-panel.standalone')?.classList).toContain('hub-glass-surface');
		expect(el.querySelector('hub-panel.alert')?.classList).not.toContain('hub-glass-surface');
		expect(el.querySelector('.tabs hub-panel')?.classList).not.toContain('hub-glass-surface');
		expect(el.querySelector('.accordion hub-panel')?.classList).not.toContain('hub-glass-surface');
	});

	it('marks the side panel only while it floats over the content', async () => {
		const fixture = TestBed.createComponent(SidePanelHost);
		fixture.detectChanges();
		const panel = () => fixture.nativeElement.querySelector('hub-side-panel') as HTMLElement;

		expect(panel().classList).not.toContain('hub-glass-surface');

		fixture.componentInstance.mode.set('over');
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();

		expect(panel().classList).toContain('hub-glass-surface');
	});
});
