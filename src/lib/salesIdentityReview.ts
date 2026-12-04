import {API_BASE_URL} from './auth';
export type ReviewContact={id:string;name:string;createdAtUtc:string|null;emails:{id:string;value:string;primary:boolean}[];phones:{id:string;value:string;primary:boolean}[];related?:boolean};
export type SalesIdentityReview={clientId:string;client:{id:string;name:string|null;email:string|null;phone:string|null;contactId:string|null};contacts:ReviewContact[];relatedCount:number;searchTruncated:boolean};
export type SalesIdentityPlan={clientId:string;action:'assignment'|'merge';kind?:string;value?:string;target:ReviewContact;owners:ReviewContact[];reviewToken:string;mergeInput?:{email:string;phone:string;requestId:string;otherContactId:string}};
const base=(process.env.NEXT_PUBLIC_JPI_CRM_READ_API_BASE_URL||API_BASE_URL).replace(/\/+$/,'')+'/justproveit/admin/crm/sales/identity-review';
export async function salesIdentityReviewRequest<T=SalesIdentityReview>(token:string,clientId:string,body?:Record<string,unknown>,search=''):Promise<T>{
 const q=new URLSearchParams({clientId,...(search?{search}:{})}),response=await fetch(base+(body?'':'?'+q),{method:body?'POST':'GET',headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify({...body,clientId})}:{}),cache:'no-store'});
 const result=await response.json();if(!response.ok)throw Error(result.error?.message||'Nu am putut verifica asocierile.');if(result.clientId!==clientId)throw Error('Asocierea nu a putut fi verificată. Reîncărcați.');return result;
}
