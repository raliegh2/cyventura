export const SERVICES = ['web-app','local-system','mobile-app','automation','other'];
export const TIMELINES = ['exploring','asap','one-three-months','flexible'];
export class InputError extends Error { constructor(message,field=''){super(message);this.field=field;} }
function field(value,name,min,max,optional=false){
  if(optional&&(value===undefined||value===''))return '';
  if(typeof value!=='string')throw new InputError(`Check ${name}.`,name);
  const clean=value.trim();
  if(clean.length<min||clean.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(clean))throw new InputError(`Check ${name}: use ${min}–${max} characters.`,name);
  return clean;
}
export function validateProject(value){
  if(!value||typeof value!=='object'||Array.isArray(value))throw new InputError('Check your project details.');
  if(typeof value.requestId!=='string'||!/^\b[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b$/i.test(value.requestId))throw new InputError('Reload the form and try again.');
  if(!SERVICES.includes(value.service))throw new InputError('Choose the type of software you need.','service');
  if(!TIMELINES.includes(value.timeline))throw new InputError('Choose a rough timeline.','timeline');
  if(value.privacy!==true)throw new InputError('Please agree to the privacy notice.','privacy');
  if(value.website!==''&&value.website!==undefined)throw new InputError('This request could not be accepted.');
  const email=field(value.email,'email',5,254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||/[\r\n]/.test(email))throw new InputError('Enter a valid email address.','email');
  return {requestId:value.requestId.toLowerCase(),service:value.service,projectName:field(value.projectName,'project name',3,120),description:field(value.description,'project description',30,4000),timeline:value.timeline,budget:field(value.budget,'budget',0,160,true),contactName:field(value.contactName,'your name',2,100),company:field(value.company,'company',0,120,true),email,privacy:true};
}
