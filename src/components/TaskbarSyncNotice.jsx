import {useResource} from '../lib/crm'
import {ErrorNotice} from './WorkspaceUI'
export default function TaskbarSyncNotice(){
 const {data,error,reload}=useResource('/api/integrations/taskbar/status')
 if(!error&&!data?.pending_assignments?.length&&!data?.recent_errors?.length)return null
 return <section className="workspace-panel" style={{padding:16,overflowWrap:'anywhere'}}><h2>Taskbar sync needs attention</h2><ErrorNotice error={error}/><p>Tasks below are retained, not discarded. Invite the missing employee with their Taskbar email. Sync will retry after the account exists; do not recreate the task.</p>{data?.pending_assignments?.map(row=><p key={row.taskbar_task_id}><strong>{row.title}</strong> · {row.assignee_email || 'No assigned email'} · {row.reason}</p>)}{data?.recent_errors?.map(row=><p key={row.sales_task_id}>Task #{row.sales_task_id}: {row.error}</p>)}<button className="modern-btn-primary is-neutral" onClick={reload}>Refresh sync status</button></section>
}
