import { mainWindow } from 'vs/base/browser/window'
import { Event } from 'vs/base/common/event'
import type { IReference } from 'vs/base/common/lifecycle'
import { ICodeEditorService } from 'vs/editor/browser/services/codeEditorService.service'
import type { IResolvedTextEditorModel } from 'vs/editor/common/services/resolverService'
import type { IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import type { IEditorOptions } from 'vs/platform/editor/common/editor'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { IInstantiationService } from 'vs/platform/instantiation/common/instantiation'
import { DEFAULT_EDITOR_PART_OPTIONS } from 'vs/workbench/browser/parts/editor/editor'
import 'vs/workbench/browser/parts/editor/editor.contribution._autosave.js'
import 'vs/workbench/contrib/files/browser/fileCommands._save.js'
import 'vs/workbench/contrib/files/browser/files.contribution._fileEditorFactory.js'
import { CodeEditorService } from 'vs/workbench/services/editor/browser/codeEditorService'
import {
  GroupOrientation,
  type IEditorPart,
  type IModalEditorPart
} from 'vs/workbench/services/editor/common/editorGroupsService'
import { IEditorGroupsService } from 'vs/workbench/services/editor/common/editorGroupsService.service'
import { TextEditorService } from 'vs/workbench/services/textfile/common/textEditorService'
import { ITextEditorService } from 'vs/workbench/services/textfile/common/textEditorService.service'
import { unsupported } from '../../tools.js'
import {
  MonacoDelegateEditorGroupsService,
  MonacoEditorService,
  type OpenEditor,
  fakeActiveGroup
} from '../tools/editor.js'
import { IEditorService } from 'vs/workbench/services/editor/common/editorService.service.js'
import { IDiffEditorCommandsService } from 'vs/workbench/browser/parts/editor/diffEditorCommandsService.service.js'
import { DiffEditorCommandsService } from 'vs/workbench/browser/parts/editor/diffEditorCommandsService.js'

class EmptyEditorPart implements IEditorPart {
  supportsSplitting = false
  onWillDispose = Event.None
  hasMaximizedGroup = () => false
  windowId = mainWindow.vscodeWindowId
  onDidFocus = Event.None
  onDidLayout = Event.None
  onDidScroll = Event.None
  get contentDimension(): never {
    return unsupported()
  }

  isReady = true
  whenReady = Promise.resolve()
  whenRestored = Promise.resolve()
  hasRestorableState = false
  centerLayout = unsupported
  isLayoutCentered = unsupported
  enforcePartOptions = unsupported
  onDidChangeActiveGroup = Event.None
  onDidAddGroup = Event.None
  onDidRemoveGroup = Event.None
  onDidMoveGroup = Event.None
  onDidActivateGroup = Event.None
  onDidChangeGroupIndex = Event.None
  onDidChangeGroupLocked = Event.None
  onDidChangeGroupMaximized = Event.None
  activeGroup = fakeActiveGroup
  get sideGroup(): never {
    return unsupported()
  }

  groups = [fakeActiveGroup]
  count = 0
  orientation = GroupOrientation.HORIZONTAL
  getGroups = () => []
  getGroup = () => undefined
  activateGroup = unsupported
  getSize = unsupported
  setSize = unsupported
  arrangeGroups = unsupported
  toggleMaximizeGroup = unsupported
  toggleExpandGroup = unsupported
  applyLayout = unsupported
  getLayout = unsupported
  setGroupOrientation = unsupported
  findGroup = () => undefined
  addGroup = unsupported
  removeGroup = unsupported
  moveGroup = unsupported
  mergeGroup = unsupported
  mergeAllGroups = unsupported
  copyGroup = unsupported
  partOptions = DEFAULT_EDITOR_PART_OPTIONS

  onDidChangeEditorPartOptions = Event.None
  createEditorDropTarget = unsupported
}

class EmptyEditorGroupsService implements IEditorGroupsService {
  activeModalEditorPart: IModalEditorPart | undefined
  createEditorPart = unsupported
  isApplyingWorkingSet = false
  onDidChangeApplyingWorkingSet = Event.None
  resolveWorkingSet = () => undefined
  supportsSplitting = false
  getScopedInstantiationService = unsupported
  registerContextKeyProvider = unsupported
  saveWorkingSet = unsupported
  getWorkingSets = unsupported
  applyWorkingSet = unsupported
  deleteWorkingSet = unsupported
  onDidCreateAuxiliaryEditorPart = Event.None

  mainPart = new EmptyEditorPart()
  activePart = this.mainPart
  parts = [this.mainPart]

  getPart = unsupported
  createAuxiliaryEditorPart = unsupported
  onDidChangeGroupMaximized = Event.None
  toggleMaximizeGroup = unsupported
  toggleExpandGroup = unsupported
  partOptions = DEFAULT_EDITOR_PART_OPTIONS

  createEditorDropTarget = unsupported
  readonly _serviceBrand = undefined
  getLayout = unsupported
  onDidChangeActiveGroup = Event.None
  onDidAddGroup = Event.None
  onDidRemoveGroup = Event.None
  onDidMoveGroup = Event.None
  onDidActivateGroup = Event.None
  onDidLayout = Event.None
  onDidScroll = Event.None
  onDidChangeGroupIndex = Event.None
  onDidChangeGroupLocked = Event.None
  get contentDimension(): never {
    return unsupported()
  }

  activeGroup = fakeActiveGroup
  get sideGroup(): never {
    return unsupported()
  }

  groups = [fakeActiveGroup]
  count = 0
  orientation = GroupOrientation.HORIZONTAL
  isReady = false
  whenReady = Promise.resolve()
  whenRestored = Promise.resolve()
  hasRestorableState = false
  getGroups = (): never[] => []
  getGroup = (): undefined => undefined
  activateGroup = unsupported
  getSize = unsupported
  setSize = unsupported
  arrangeGroups = unsupported
  applyLayout = unsupported
  centerLayout = unsupported
  isLayoutCentered = (): boolean => false
  setGroupOrientation = unsupported
  findGroup = (): undefined => undefined
  addGroup = unsupported
  removeGroup = unsupported
  moveGroup = unsupported
  mergeGroup = unsupported
  mergeAllGroups = unsupported
  copyGroup = unsupported
  onDidChangeEditorPartOptions = Event.None
  enforcePartOptions = unsupported

  createModalEditorPart = unsupported
}

class MonacoEditorGroupsService extends MonacoDelegateEditorGroupsService<EmptyEditorGroupsService> {
  constructor(
    openEditor: OpenEditor,
    @IInstantiationService instantiationService: IInstantiationService
  ) {
    super(
      instantiationService.createInstance(EmptyEditorGroupsService),
      true,
      openEditor,
      instantiationService
    )
  }
}

export default function getServiceOverride(openEditor: OpenEditor): IEditorOverrideServices {
  return {
    [ICodeEditorService.toString()]: new SyncDescriptor(CodeEditorService, undefined, true),
    [ITextEditorService.toString()]: new SyncDescriptor(TextEditorService, [], false),
    [IEditorGroupsService.toString()]: new SyncDescriptor(MonacoEditorGroupsService, [openEditor]),
    [IEditorService.toString()]: new SyncDescriptor(
      MonacoEditorService,
      [openEditor, () => false],
      true
    ),
    [IDiffEditorCommandsService.toString()]: new SyncDescriptor(DiffEditorCommandsService, [], true)
  }
}

export { MonacoEditorService }

export type { IEditorOptions, IReference, IResolvedTextEditorModel, OpenEditor }
