import type { IDefaultAccount } from 'vs/base/common/defaultAccount'
import { type IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { EditorWindowRemoteAgentHostService } from 'vs/platform/agentHost/browser/remoteAgentHostServiceImpl'
import { IRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { NullAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService'
import { IAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService.service'
import { AICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/browser/aiCustomization/aiCustomizationWorkspaceService'
import { CustomizationHarnessService } from 'vs/workbench/contrib/chat/browser/aiCustomization/customizationHarnessService'
import { IAICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/common/aiCustomizationWorkspaceService.service'
import { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service'
import { IPromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsService.service'
import { PromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsServiceImpl'
import { InlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver'
import { IInlineChatSessionResolver } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionResolver.service'
import { IInlineChatSessionService } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionService.service'
import { InlineChatSessionServiceImpl } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionServiceImpl'
import {
  ChatEntitlement,
  type IChatEntitlementContextState
} from 'vs/workbench/services/chat/common/chatEntitlementService'
import { EditorAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuationEditor'
import { IAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
import { ISessionsHostLayoutService } from 'vs/workbench/services/sessions/browser/sessionsHostLayoutService.service'
import { EditorWindowSessionsHostLayout } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsHostLayout'
import { ISessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/sessionsProvidersService.service'
import { EditorWindowSessionsProvidersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsProvidersService'
import { ICustomViewService } from 'vs/workbench/contrib/sessions/browser/customView.service'
import {
  EditorWindowAgentFeedbackService,
  EditorWindowAquariumService,
  EditorWindowAutomationService,
  EditorWindowCodeReviewService,
  EditorWindowCustomViewService,
  EditorWindowPinnedCanvasService,
  EditorWindowSideChatPlacementService
} from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowNullServices'
import { IAutomationService } from 'vs/workbench/contrib/chat/common/automations/automationService.service'
import { IPinnedCanvasService } from 'vs/workbench/contrib/sessions/browser/pinnedCanvases.service'
import { ISideChatPlacementService } from 'vs/workbench/contrib/sessions/browser/sideChatPlacement.service'
import { IAgentFeedbackService } from 'vs/workbench/contrib/sessions/browser/agentFeedback.service'
import { IAquariumService } from 'vs/workbench/contrib/sessions/browser/aquarium.service'
import { ICodeReviewService } from 'vs/workbench/contrib/sessions/browser/codeReviewService.service'
import { ISessionHost } from 'vs/workbench/services/sessions/browser/sessionHost.service'
import { IChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/chatWindow.service'
import { NullChatWindowService } from 'vs/workbench/contrib/chatWindow/browser/nullChatWindowService'
import { IEditorWindowShownChatService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost.service'
import {
  EditorWindowMainSessionHost,
  EditorWindowShownChatService
} from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowMainSessionHost'
import { ISessionsService } from 'vs/workbench/contrib/sessions/browser/sessionsService.service'
import { EditorWindowSessionsService } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowSessionsService'
import { ISessionsNavigationService } from 'vs/workbench/contrib/sessions/browser/sessionsNavigationService.service'
import { EditorWindowSessionsNavigationHost } from 'vs/workbench/contrib/sessions/browser/agentsView/editorWindowSessionsNavigationHost'
import { IEditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter.service'
import { EditorWindowSessionsPresenterService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsPresenter'
import { IEditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime.service'
import { EditorWindowSessionsRuntime } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessionsRuntime'
import { IEditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution.service'
import { EditorWindowChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartContribution'
import { IAgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame.service'
import { AgentsChatPartFrame } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPartFrame'
import { IAgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart.service'
import { AgentsChatPartService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsChatPart'
import { IEditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders.service'
import { EditorWindowComposerFoldersService } from 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowComposerFolders'
import { IAgentsViewProvidersService } from 'vs/workbench/contrib/sessions/browser/agentsView/agentsViewProviders.service'
import { AgentsViewProvidersService } from 'vs/workbench/contrib/sessions/providers/agentsView/browser/agentsViewProviders.contribution'
import { IAgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver.service'
import { AgentHostWorktreeChatResolverService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeChatResolver'
import { IAgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService.service'
import { AgentHostWorktreeLocations } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktreeLocationsService'
import getCommonServiceOverride, { type ChatServiceOverrideOptions } from './common.js'
export * from './common.js'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHost.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostSettings.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentSessionSettings.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/openSessionLinkOpener.contribution'
import 'vs/workbench/contrib/chat/browser/chat.contribution'
import 'vs/workbench/contrib/chat/browser/chat.view.contribution'
import 'vs/workbench/contrib/chat/browser/onboarding/chatInputSpotlightTour'
import 'vs/workbench/contrib/inlineChat/browser/inlineChat.contribution'
import 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostWorktree.contribution'
import 'vs/workbench/contrib/chat/browser/onboarding/agentPickerSpotlight.contribution'
import 'vs/workbench/contrib/sessionChanges/browser/sessionChanges.contribution'
import 'vs/workbench/contrib/sessions/browser/agentsView/agentHostWorktreeChatResolver.contribution'
import 'vs/workbench/contrib/sessions/browser/agentsView/agentHostWorktreeComposerFolders'
import 'vs/workbench/contrib/sessions/browser/chatView/chatViewOpenInChatPart.contribution'
import 'vs/workbench/contrib/sessions/browser/chatView/chatViewSessionsList.contribution'
import 'vs/workbench/contrib/sessions/browser/editorWindow/editorWindowSessions.contribution'
import 'vs/workbench/contrib/sessions/browser/sessionInputBanners/sessionWorktreeCleanup.contribution'

export default function getServiceOverride({
  defaultAccount
}: ChatServiceOverrideOptions = {}): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride({ defaultAccount }),
    [IInlineChatSessionService.toString()]: new SyncDescriptor(
      InlineChatSessionServiceImpl,
      [],
      true
    ),
    [IPromptsService.toString()]: new SyncDescriptor(PromptsService, [], true),
    [IAICustomizationWorkspaceService.toString()]: new SyncDescriptor(
      AICustomizationWorkspaceService,
      [],
      true
    ),

    [ICustomizationHarnessService.toString()]: new SyncDescriptor(
      CustomizationHarnessService,
      [],
      true
    ),
    [IRemoteAgentHostService.toString()]: new SyncDescriptor(
      EditorWindowRemoteAgentHostService,
      [],
      true
    ),
    [IAgentHostCustomizationService.toString()]: new SyncDescriptor(
      NullAgentHostCustomizationService,
      [],
      true
    ),
    [IInlineChatSessionResolver.toString()]: new SyncDescriptor(
      InlineChatSessionResolver,
      [],
      true
    ),
    [IAgentHostPolicyContinuationPresenter.toString()]: new SyncDescriptor(
      EditorAgentHostPolicyContinuationPresenter,
      [],
      true
    ),
    [ISessionsHostLayoutService.toString()]: new SyncDescriptor(
      EditorWindowSessionsHostLayout,
      [],
      true
    ),
    [ISessionsProvidersService.toString()]: new SyncDescriptor(
      EditorWindowSessionsProvidersService,
      [],
      true
    ),
    [ICustomViewService.toString()]: new SyncDescriptor(EditorWindowCustomViewService, [], true),
    [IAutomationService.toString()]: new SyncDescriptor(EditorWindowAutomationService, [], true),
    [IPinnedCanvasService.toString()]: new SyncDescriptor(
      EditorWindowPinnedCanvasService,
      [],
      true
    ),
    [ISideChatPlacementService.toString()]: new SyncDescriptor(
      EditorWindowSideChatPlacementService,
      [],
      true
    ),
    [IAgentFeedbackService.toString()]: new SyncDescriptor(
      EditorWindowAgentFeedbackService,
      [],
      true
    ),
    [IAquariumService.toString()]: new SyncDescriptor(EditorWindowAquariumService, [], true),
    [ICodeReviewService.toString()]: new SyncDescriptor(EditorWindowCodeReviewService, [], true),
    [IChatWindowService.toString()]: new SyncDescriptor(NullChatWindowService, [], true),
    [IEditorWindowShownChatService.toString()]: new SyncDescriptor(
      EditorWindowShownChatService,
      [],
      true
    ),
    [ISessionHost.toString()]: new SyncDescriptor(EditorWindowMainSessionHost, [], false),
    [ISessionsService.toString()]: new SyncDescriptor(EditorWindowSessionsService, [], true),
    [ISessionsNavigationService.toString()]: new SyncDescriptor(
      EditorWindowSessionsNavigationHost,
      [],
      true
    ),
    [IEditorWindowSessionsPresenterService.toString()]: new SyncDescriptor(
      EditorWindowSessionsPresenterService,
      [],
      true
    ),
    [IEditorWindowSessionsRuntime.toString()]: new SyncDescriptor(
      EditorWindowSessionsRuntime,
      [],
      true
    ),
    [IEditorWindowChatPartService.toString()]: new SyncDescriptor(
      EditorWindowChatPartService,
      [],
      true
    ),
    [IAgentsChatPartFrame.toString()]: new SyncDescriptor(AgentsChatPartFrame, [], true),
    [IAgentsChatPartService.toString()]: new SyncDescriptor(AgentsChatPartService, [], true),
    [IEditorWindowComposerFoldersService.toString()]: new SyncDescriptor(
      EditorWindowComposerFoldersService,
      [],
      true
    ),
    [IAgentHostWorktreeChatResolverService.toString()]: new SyncDescriptor(
      AgentHostWorktreeChatResolverService,
      [],
      true
    ),
    [IAgentHostWorktreeLocations.toString()]: new SyncDescriptor(
      AgentHostWorktreeLocations,
      [],
      true
    ),
    [IAgentsViewProvidersService.toString()]: new SyncDescriptor(
      AgentsViewProvidersService,
      [],
      true
    )
  }
}

export { ChatEntitlement, type IChatEntitlementContextState, type IDefaultAccount }
