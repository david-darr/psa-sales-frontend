import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useResource } from '../lib/crm'
import { salesRecordPath } from '../lib/salesWorkspace'
import { useAuth } from '../hooks/useAuth'
import api from '../lib/api'
import Modal from './Modal'
import { ErrorNotice } from './WorkspaceUI'

export default function RecordDuplicates({ id }) {
  const { user }=useAuth()
  const navigate=useNavigate()
  const {data,error}=useResource(`/api/crm/schools/${id}/duplicates`)
  const [review,setReview]=useState(null)
  const [failure,setFailure]=useState('')
  const [busy,setBusy]=useState(false)
  const prepare=async(target)=>{setFailure('');setBusy(true);try{setReview(await api.post('/api/crm/schools/merge/preview',{source_id:Number(id),target_id:target}))}catch(e){setFailure([e.message,...(e.payload?.blockers || [])].join(' '))}finally{setBusy(false)}}
  const commit=async()=>{setBusy(true);try{const result=await api.post('/api/crm/schools/merge/commit',{source_id:review.source.id,target_id:review.target.id,review_token:review.review_token});navigate(salesRecordPath(result.id),{replace:true});setReview(null)}catch(e){setFailure(e.message);setReview(null)}finally{setBusy(false)}}
  if(!data?.items?.length&&!error)return null
  return <section className="workspace-panel" style={{padding:16}}><h2>Possible duplicate profiles</h2><p>Shared contacts can belong to separate locations. Check both profiles before merging.</p><ErrorNotice error={error || failure}/>{data?.items?.map(row=><div className="workspace-inline" key={row.id} style={{flexWrap:'wrap',marginBottom:12}}><Link to={salesRecordPath(row.id)}>{row.name}</Link><span>{row.reasons.join(' · ')}</span>{user.admin&&<button className="modern-btn-primary is-neutral" disabled={busy} onClick={()=>prepare(row.id)}>Review merge into this profile</button>}</div>)}{review&&<Modal title="Review profile merge" onClose={()=>setReview(null)} footer={<><button className="modern-btn-primary is-neutral" disabled={busy} onClick={()=>setReview(null)}>Cancel</button><button className="modern-btn-primary" disabled={busy} onClick={commit}>Merge profiles</button></>}><p><strong>{review.source.name}</strong> (#{review.source.id}) will merge into <strong>{review.target.name}</strong> (#{review.target.id}).</p><p>{review.warning}</p><p>Owner #{review.retained_owner}; retained stage: {review.retained_stage}.</p></Modal>}</section>
}
