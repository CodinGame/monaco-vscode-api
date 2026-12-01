import { Registry } from 'vs/platform/registry/common/platform'
import {
  type IWorkbenchContributionsRegistry,
  Extensions as WorkbenchExtensions
} from 'vs/workbench/common/contributions'
import { LifecyclePhase } from 'vs/workbench/services/lifecycle/common/lifecycle'
import { ILifecycleService } from 'vs/workbench/services/lifecycle/common/lifecycle.service'
import {
  IInstantiationService,
  type ServicesAccessor
} from 'vs/platform/instantiation/common/instantiation'
import { Barrier, RunOnceScheduler, _runWhenIdle, timeout } from 'vs/base/common/async'
import { Emitter } from 'vs/base/common/event'
import { EditorExtensions, type IEditorFactoryRegistry } from 'vs/workbench/common/editor'
import { StandaloneServices } from 'vs/editor/standalone/browser/standaloneServices'
import { Disposable } from 'vs/base/common/lifecycle'
import { IWorkbenchLayoutService } from 'vs/workbench/services/layout/browser/layoutService.service'
import { setHoverDelegateFactory } from 'vs/base/browser/ui/hover/hoverDelegateFactory'
import { setBaseLayerHoverDelegate } from 'vs/base/browser/ui/hover/hoverDelegate2'
import { WorkbenchHoverDelegate } from 'vs/platform/hover/browser/hover'
import { IHoverService } from 'vs/platform/hover/browser/hover.service'
import { WorkbenchContextKeysHandler } from 'vs/workbench/browser/contextkeys'

const layoutEmitter = new Emitter<ServicesAccessor>()
export const onLayout = layoutEmitter.event

const renderWorkbenchEmitter = new Emitter<ServicesAccessor>()
export const onRenderWorkbench = renderWorkbenchEmitter.event

export const serviceInitializedBarrier = new Barrier()
export const serviceInitializedEmitter = new Emitter<void>()

interface ServiceInitializeParticipant {
  (accessor: ServicesAccessor): Promise<void>
}
const serviceInitializePreParticipants: ServiceInitializeParticipant[] = []
const serviceInitializeParticipants: ServiceInitializeParticipant[] = []
const serviceInitializePostParticipants: ServiceInitializeParticipant[] = []
export function registerServiceInitializePreParticipant(
  participant: ServiceInitializeParticipant
): void {
  serviceInitializePreParticipants.push(participant)
}
export function registerServiceInitializeParticipant(
  participant: ServiceInitializeParticipant
): void {
  serviceInitializeParticipants.push(participant)
}
export function registerServiceInitializePostParticipant(
  participant: ServiceInitializeParticipant
): void {
  serviceInitializePostParticipants.push(participant)
}

let workbenchHooksDisabled = false
// When not using the workbench service overrides, we need to initialize some parts by hands
export function disableWorkbenchHooks() {
  workbenchHooksDisabled = true
}

export async function startup(instantiationService: IInstantiationService): Promise<void> {
  await instantiationService.invokeFunction(async (accessor) => {
    await Promise.all(serviceInitializePreParticipants.map((participant) => participant(accessor)))
  })

  await instantiationService.invokeFunction(async (accessor) => {
    if (!workbenchHooksDisabled) {
      setHoverDelegateFactory((placement, enableInstantHover) =>
        instantiationService.createInstance(
          WorkbenchHoverDelegate,
          placement,
          { instantHover: enableInstantHover },
          {}
        )
      )
      setBaseLayerHoverDelegate(accessor.get(IHoverService))
    }

    if (!workbenchHooksDisabled) {
      Registry.as<IWorkbenchContributionsRegistry>(WorkbenchExtensions.Workbench).start(accessor)
      Registry.as<IEditorFactoryRegistry>(EditorExtensions.EditorFactory).start(accessor)
    }

    await Promise.all(serviceInitializeParticipants.map((participant) => participant(accessor)))
  })

  serviceInitializedBarrier.open()
  serviceInitializedEmitter.fire()

  await instantiationService.invokeFunction(async (accessor) => {
    if (!workbenchHooksDisabled) {
      onRenderWorkbench((accessor) => {
        accessor.get(IInstantiationService).createInstance(WorkbenchContextKeysHandler)
      })

      // Signal to lifecycle that services are set
      // It's done synchronously right before the layout, like in VSCode: the contributions of the `Ready` phase
      // are only instantiated after, so they can rely on the workbench layout
      accessor.get(ILifecycleService).phase = LifecyclePhase.Ready
    }

    layoutEmitter.fire(accessor)
    renderWorkbenchEmitter.fire(accessor)
  })
  await instantiationService.invokeFunction(async (accessor) => {
    await Promise.all(serviceInitializePostParticipants.map((participant) => participant(accessor)))
  })

  await instantiationService.invokeFunction(async (accessor) => {
    const lifecycleService = accessor.get(ILifecycleService)
    await Promise.race([accessor.get(IWorkbenchLayoutService).whenRestored, timeout(2000)])

    if (!workbenchHooksDisabled) {
      lifecycleService.phase = LifecyclePhase.Restored

      // Set lifecycle phase to `Eventually` after a short delay and when idle (min 2.5sec, max 5sec)
      const eventuallyPhaseScheduler = new RunOnceScheduler(() => {
        _runWhenIdle(
          window,
          () => {
            lifecycleService.phase = LifecyclePhase.Eventually
          },
          2500
        )
      }, 2500)
      eventuallyPhaseScheduler.schedule()
    }
  })
}

export let servicesInitialized = false
StandaloneServices.withServices(() => {
  servicesInitialized = true
  return Disposable.None
})

export async function waitServicesReady(): Promise<void> {
  await serviceInitializedBarrier.wait()
}

export function checkServicesReady(): void {
  if (!serviceInitializedBarrier.isOpen()) {
    throw new Error('Services are not ready yet')
  }
}

export function checkServicesNotInitialized(): void {
  if (servicesInitialized) {
    throw new Error('Services are already initialized')
  }
}
