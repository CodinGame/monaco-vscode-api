import { type IEditorOverrideServices } from 'vs/editor/standalone/browser/standaloneServices'
import { SyncDescriptor } from 'vs/platform/instantiation/common/descriptors'
import { GitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService'
import { IGitHubService } from 'vs/workbench/contrib/sessions/browser/github/githubService.service'
import getCommonServiceOverride from './common'
import 'vs/sessions/contrib/github/browser/github.contribution'

export default function getServiceOverride(): IEditorOverrideServices {
  return {
    ...getCommonServiceOverride(),
    [IGitHubService.toString()]: new SyncDescriptor(GitHubService, [], true)
  }
}
