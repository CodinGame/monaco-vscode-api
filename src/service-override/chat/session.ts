import type { IDefaultAccount } from 'vs/base/common/defaultAccount'
import { type IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { AgentsWindowRemoteAgentHostService } from 'vs/platform/agentHost/browser/remoteAgentHostServiceImpl'
import { IRemoteAgentHostService } from 'vs/platform/agentHost/common/remoteAgentHostService.service'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { IAgentHostCustomizationService } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostCustomizationService.service'
import { IAICustomizationWorkspaceService } from 'vs/workbench/contrib/chat/common/aiCustomizationWorkspaceService.service'
import { ICustomizationHarnessService } from 'vs/workbench/contrib/chat/common/customizationHarnessService.service'
import { IPromptsService } from 'vs/workbench/contrib/chat/common/promptSyntax/service/promptsService.service'
import { IInlineChatSessionService } from 'vs/workbench/contrib/inlineChat/browser/inlineChatSessionService.service'
import {
  ChatEntitlement,
  type IChatEntitlementContextState
} from 'vs/workbench/services/chat/common/chatEntitlementService'
export type { ITelemetryData, TelemetryLevel } from 'vs/platform/telemetry/common/telemetry'
import { SessionsAICustomizationWorkspaceService } from 'vs/sessions/contrib/chat/browser/aiCustomizationWorkspaceService'
import { SessionsCustomizationHarnessService } from 'vs/sessions/contrib/chat/browser/customizationHarnessService'
import { NullInlineChatSessionService } from 'vs/sessions/contrib/chat/browser/nullInlineChatSessionService'
import { AgenticPromptsService } from 'vs/sessions/contrib/chat/browser/promptsService'
import { AICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount'
import { IAICustomizationMcpServerCountService } from 'vs/workbench/contrib/sessions/browser/customizationMcpServerCount.service'
import { AgentHostCustomizationService } from 'vs/workbench/contrib/sessions/browser/agentHostCustomizationService'
import { SessionsAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/sessions/providers/agentHost/browser/agentHostPolicyContinuationPresenter'
import { IAgentHostPolicyContinuationPresenter } from 'vs/workbench/contrib/chat/browser/agentSessions/agentHost/agentHostPolicyContinuation.service'
import { AgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions'
import { IAgentsWindowExtensionSuggestionsService } from 'vs/workbench/contrib/sessions/browser/agentsWindowExtensionSuggestions.service'
import getCommonServiceOverride, { type ChatServiceOverrideOptions } from './common.js'
import { IChatResponseFileChangesService } from 'vs/workbench/contrib/chat/browser/chatResponseFileChangesService.service.js'
import { SessionsChatResponseFileChangesService } from 'vs/sessions/contrib/chat/browser/sessionTurnChanges.js'
import { IChangesViewService } from 'vs/workbench/contrib/sessions/common/changesViewService.service.js'
import { ChangesViewService } from 'vs/workbench/contrib/sessionChanges/browser/changesViewService'
import { NullWSLRemoteAgentHostService } from 'vs/platform/agentHost/browser/nullWslRemoteAgentHostService'
import { IWSLRemoteAgentHostService } from 'vs/platform/agentHost/common/wslRemoteAgentHost.service.js'
export * from './common.js'

import 'vs/sessions/contrib/chat/browser/chat.contribution'
import 'vs/sessions/contrib/chat/browser/customizationsDebugLog.contribution'
import 'vs/sessions/contrib/chat/browser/openSessionLinkOpener.contribution'
import 'vs/sessions/contrib/chat/browser/requestOriginProvider.contribution'
import 'vs/sessions/contrib/chat/browser/sharedChatInputComposer.contribution'
import 'vs/sessions/contrib/extensions/browser/extensions.contribution'
import 'vs/sessions/contrib/chat/browser/sideChatProvider.contribution'
import 'vs/sessions/contrib/providers/agentHost/browser/agentHostSettings.contribution'
import 'vs/sessions/contrib/providers/agentHost/browser/agentSessionSettings.contribution'
import 'vs/sessions/contrib/providers/agentHost/browser/mobile/mobileChatPhoneInputPresenter.contribution'
import 'vs/sessions/contrib/providers/agentHost/browser/openSubagentChat.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/hostFilter.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/remoteAgentHostTerminal.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/tunnelAgentHost.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/webSocketAgentHost.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/webTunnelAgentHostService.contribution'
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/wslAgentHost.contribution'

// should ALWAYS be after webSocketAgentHost.contribution
import 'vs/sessions/contrib/providers/remoteAgentHost/browser/remoteAgentHost.contribution'

import skillAssets from 'vs/sessions/skills/**/SKILL.md'
import { FileAccess } from 'vs/base/common/network'
import { registerCustomProvider, RegisteredFileSystemProvider, RegisteredUriFile } from '../files'
import { URI } from 'vs/base/common/uri'

FileAccess.registerAppResourcePathUrl('vs/sessions/skills', 'skills:/vs/sessions/skills')
const skillFileSystemProvider = new RegisteredFileSystemProvider(true)
for (const [assetPath, assetUrl] of Object.entries(skillAssets)) {
  skillFileSystemProvider.registerFile(
    new RegisteredUriFile(URI.from({ scheme: 'skills', path: assetPath }), assetUrl)
  )
}
registerCustomProvider('skills', skillFileSystemProvider)

export default function getServiceOverride({
  defaultAccount
}: ChatServiceOverrideOptions = {}): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride({ defaultAccount }),
    [IInlineChatSessionService.toString()]: new SyncDescriptor(
      NullInlineChatSessionService,
      [],
      true
    ),
    [IPromptsService.toString()]: new SyncDescriptor(AgenticPromptsService, [], true),
    [IAICustomizationWorkspaceService.toString()]: new SyncDescriptor(
      SessionsAICustomizationWorkspaceService,
      [],
      true
    ),
    [ICustomizationHarnessService.toString()]: new SyncDescriptor(
      SessionsCustomizationHarnessService,
      [],
      true
    ),
    [IRemoteAgentHostService.toString()]: new SyncDescriptor(
      AgentsWindowRemoteAgentHostService,
      [],
      true
    ),
    [IAgentHostCustomizationService.toString()]: new SyncDescriptor(
      AgentHostCustomizationService,
      [],
      true
    ),
    [IAICustomizationMcpServerCountService.toString()]: new SyncDescriptor(
      AICustomizationMcpServerCountService,
      [],
      true
    ),
    [IChatResponseFileChangesService.toString()]: new SyncDescriptor(
      SessionsChatResponseFileChangesService,
      [],
      true
    ),
    [IChangesViewService.toString()]: new SyncDescriptor(ChangesViewService, [], true),
    [IWSLRemoteAgentHostService.toString()]: new SyncDescriptor(
      NullWSLRemoteAgentHostService,
      [],
      true
    ),
    [IAgentHostPolicyContinuationPresenter.toString()]: new SyncDescriptor(
      SessionsAgentHostPolicyContinuationPresenter,
      [],
      true
    ),
    [IAgentsWindowExtensionSuggestionsService.toString()]: new SyncDescriptor(
      AgentsWindowExtensionSuggestionsService,
      [],
      true
    )
  }
}

export { ChatEntitlement, type IChatEntitlementContextState, type IDefaultAccount }
